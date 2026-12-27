/* The Grove · Call Sheets · Travel → Map (Dec 10).
   One map per shoot day (record tmap~D, area 'call'). Free tiles, no API key: Street (CARTO Voyager, OpenStreetMap data)
   and Satellite (Esri World Imagery). Addresses are found with OpenStreetMap's Nominatim and kept in the production's
   'geo' record so each address is looked up once; a dragged pin overrides it.
   Sets: numbered circles in shooting order with a short name (renamable here). Sets at one address share a pin. Crew Meet,
   Basecamp and Lunch are small symbols on a set's pin (or on a nearby place). Parking, bathroom, holding and hospital
   are symbols only; anything outside the print frame sits on its edge with an arrow.
   Movement lines between sets in order: dashed, arrow, minutes typed by hand (tap the line: walk / drive). Line tool:
   your own line between any two pins. Note tool: short labeled notes. Everything is draggable.
   One drawing function serves the screen and the printout, so the printed map is the framed map. The call sheet prints
   it on the back at a quarter page, half page or an extra sheet (auto, or chosen by hand). */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const GT=()=>window.GroveTravel;
  const canEdit=()=>{const h=H();return !!h&&h.canEdit(['call'])};
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const LF=()=>window.Leaf;
  const TILES={
    street:{u:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',s:'',max:19,attr:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',a:'© OpenStreetMap contributors'},
    sat:{u:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',s:'',max:19,attr:'Imagery © Esri, Maxar, Earthstar Geographics',a:'Imagery © Esri, Maxar, Earthstar Geographics'}};
  // print sizes, inches: map box + key. Quarter = half the page's width.
  const SIZES={q:{l:'Quarter page',w:3.75,h:2.5,f:7.2},h:{l:'Half page',w:7.7,h:3.25,f:8.4},x:{l:'Extra sheet',w:7.7,h:7.2,f:10}};
  const TYPES=[['park','Parking'],['bath','Bathroom'],['hold','Holding'],['hosp','Hospital'],['other','Other']];
  const TYPE=Object.fromEntries(TYPES);
  const ROLES=[['meet','Crew Meet'],['lunch','Lunch'],['base','Basecamp']];
  const ROLE=Object.fromEntries(ROLES);
  let tab=(()=>{try{return sessionStorage.getItem('g.tvTab')||'plan'}catch(x){return 'plan'}})();

  // ---------- records
  function blank(){return {base:'street',size:'auto',view:null,nm:{},addr:{},ll:{},places:[],roles:{},pick:'',mv:{},mm:{},lines:[],notes:[],seed:0}}
  function rec(d){const h=H();const r=h&&h.get('tmap~'+d);return Object.assign(blank(),r&&r.d?clone(r.d):{})}
  function put(d,o){const h=H();if(!h||!canEdit())return;h.put('tmap~'+d,{t:'tmap',ar:'call',w:['call'],d:o})}
  function geo(){const h=H();const r=h&&h.get('geo');return (r&&r.d&&r.d.m)||{}}
  function putGeo(k,v){const h=H();if(!h||!canEdit())return;const m=Object.assign({},geo(),{[k]:v});h.put('geo',{t:'geo',ar:'call',w:['call'],d:{m}})}
  const norm=a=>String(a||'').toLowerCase().replace(/[.,#]/g,' ').replace(/\b(avenue)\b/g,'ave').replace(/\b(street)\b/g,'st').replace(/\b(place)\b/g,'pl').replace(/\s+/g,' ').trim();
  const gk=a=>norm(a).replace(/[^a-z0-9 &]/g,'').slice(0,120).replace(/[\/.]/g,'_');

  // ---------- the day's map, from the Schedule (sets in shooting order) and this record
  function shortName(s){s=String(s||'').trim().replace(/^(INT\.?\s*\/\s*EXT\.?|EXT\.?\s*\/\s*INT\.?|I\/E\.?|INT\.?|EXT\.?)\s+/i,'').replace(/\s+[-–—]\s+(DAY|NIGHT|DAWN|DUSK|MORNING|EVENING|CONTINUOUS|LATER|SAME)\b.*$/i,'');
    if(s&&s===s.toUpperCase())s=s.toLowerCase().replace(/(^|[\s\-'(])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/'S\b/g,"'s");return s}
  // the day's visits (GroveCall.visitsOf, the one list), kept for a moment so panning and dragging don't re-run the Schedule
  let RC={d:null,at:0,rows:[]};
  function stripsOf(d){if(window._tmRows&&window._tmRows[d])return window._tmRows[d];if(RC.d===d&&Date.now()-RC.at<1200)return RC.rows;let rows=[];try{const F=GT().facts(d);rows=F.visits||[]}catch(x){rows=[]}RC={d,at:Date.now(),rows};return rows}
  function stripLoc(n,loc){n=String(n||'');const L=String(loc||'');if(L&&n.toLowerCase().startsWith(L.toLowerCase())){const r=n.slice(L.length).replace(/^\s*[-–—:,·]\s*/,'').trim();return r||n}return n}
  function model(d,R){R=R||rec(d);const G=geo();
    const rows=stripsOf(d);
    const visits=rows.length&&!rows[0].scs?GroveCall.visitsOf(rows):rows;
    const pins=[];const pinOf={};
    // 1.8 home 15: a set's address is the location's (Locations is its home); an address typed here before only fills a gap
    const addrOf=k=>{const loc=k.slice(4);const a=((LOCS||{})[loc]||{}).address||'';return a||(R.addr[k]!=null?R.addr[k]:'')};
    const sets=visits.map((v,i)=>{const pk='loc:'+(v.loc||v.set);const addr=addrOf(pk);const ak=addr?gk(addr):'';
      let pin=pins.find(p=>p.key===pk)||(ak?pins.find(p=>p.ak===ak):null);
      if(!pin){pin={key:pk,ak,addr,typed:false,nums:[],sets:[],roles:[],kind:'pin',loc:v.loc||v.set};pins.push(pin)}
      const o={n:i+1,set:v.set,loc:v.loc,scs:v.scs,name:R.nm['set:'+v.set]!=null&&String(R.nm['set:'+v.set]).trim()?R.nm['set:'+v.set]:shortName(v.set),pin:pin.key};
      pin.nums.push(o.n);pin.sets.push(o);pinOf[o.n]=pin;return o});
    for(const p of pins){p.ll=R.ll[p.key]||(p.ak&&G[p.ak]&&!G[p.ak].miss?G[p.ak]:null);p.miss=!p.ll&&!!(p.ak&&G[p.ak]&&G[p.ak].miss);
      const locs=[...new Set(p.sets.map(x=>x.loc).filter(Boolean))],names=[...new Set(p.sets.map(x=>x.name))];p.rooms=[];
      // several sets in one place (an all-interiors day): the pin carries the place's name, the rooms go in the key
      if(names.length>1&&locs.length===1){p.shared=true;const pn=R.nm['pin:'+p.key];p.name=pn!=null&&String(pn).trim()?pn:locs[0];
        p.sets.forEach(x=>{x.room=stripLoc(x.name,locs[0])});p.rooms=[...new Set(p.sets.map(x=>x.room))].filter(x=>x&&x.toLowerCase()!==String(p.name).toLowerCase())}
      else p.name=names.join(' / ')}
    const live=liveOf(d,pins,R);
    const own=(R.places||[]).filter(x=>!x.auto);
    const places=live.places.concat(own.map(x=>({src:null,...x}))).map(x=>{const ak=x.addr?gk(x.addr):'';const key='pl:'+x.id;const ll=x.home?null:R.ll[key]||x.ll||(ak&&G[ak]&&!G[ak].miss?G[ak]:null);
      return Object.assign({},x,{key,ak,ll,miss:!ll&&!!(ak&&G[ak]&&G[ak].miss),ty:x.ty||[],roles:[],kind:'pl'})});
    const at=k=>pins.find(p=>p.key===k)||places.find(p=>p.key===k)||null;
    const roles={};for(const [k] of ROLES){const t=at(k==='lunch'?(R.roles[k]||''):(live.roles[k]||''));if(t){t.roles.push(k);roles[k]=t}}
    const pick=R.pick?places.find(p=>p.id===R.pick)||null:null;
    // movement lines: set to set, in order, whenever the pin changes
    const moves=[];for(let i=1;i<sets.length;i++){const a=sets[i-1].pin,b=sets[i].pin;if(a===b)continue;const k=a+'>'+b;if(moves.some(m=>m.k===k))continue;
      const mode=R.mv[k]||'walk';const A=sets[i-1].loc||sets[i-1].set,B=sets[i].loc||sets[i].set;const lg=legOf(d,A,B,mode);
      moves.push({k,a,b,mode,min:lg.m!=null?lg.m:(R.mm[k+'|'+mode]??null),leg:lg,from:sets[i-1].n,to:sets[i].n})}
    const lines=(R.lines||[]).filter(l=>at(l.a)&&at(l.b)).map(l=>{const mode=l.mode||'walk';const A=at(l.a),B=at(l.b);const lg=legOf(d,A.loc||A.name||A.addr,B.loc||B.name||B.addr,mode);return Object.assign({},l,{mode,leg:lg,min:lg.m!=null?lg.m:(l.min??null)})});
    const notes=(R.notes||[]).filter(n=>n.ll&&String(n.t||'').trim()||n._new);
    return {d,R,sets,pins,places,roles,pick,moves,lines,notes,at}}

  // Travel's remembered minutes (its legs) for two places: the map shows them, a change here is a change there
  function legOf(d,A,B,mode){const T=GT();const md=mode==='drive'?'Car':'Walk';let at=420;try{const F=T.facts(d);const m=(F.moves||[]).find(x=>String(x.a).toLowerCase()===String(A).toLowerCase()&&String(x.b).toLowerCase()===String(B).toLowerCase());at=m?m.at:(F.crewCall||F.onset||420)}catch(x){}
    let m=null;try{m=T&&T.legGet?T.legGet(A,B,md,at):null}catch(x){}return {a:A,b:B,md,at,m}}
  // the places near the sets, from their homes: the hospital, parking and holding on each Location (People 64: a day's own
  // parking or holding is a place added on this map); the Crew Meet (Travel) and the Basecamp (Set Operations) on a pin or a place of their own
  function liveOf(d,pins,R){const out={places:[],roles:{}};const add=(ty,name,addr,src,home)=>{name=String(name||'').trim();addr=String(addr||'').trim();if(!name&&!addr)return null;
      const ex=out.places.find(p=>(name&&(p.name||'').toLowerCase()===name.toLowerCase())||(addr&&gk(p.addr)===gk(addr)));if(ex){if(ty&&!ex.ty.includes(ty))ex.ty.push(ty);return ex}
      const old=(R.places||[]).find(p=>p.auto&&((name&&(p.name||'').toLowerCase()===name.toLowerCase())||(addr&&gk(p.addr||'')===gk(addr))));
      const o={id:'au:'+gk(name||addr).replace(/ /g,'_'),ty:ty?[ty]:[],name,addr,auto:1,live:1,src,ll:home?null:old&&old.ll||null,...(home?{home:1}:{})};out.places.push(o);return o};
    const split=v=>{const s=String(v||'');const i=s.indexOf('·');return i<0?[s.trim(),s.trim()]:[s.slice(0,i).trim(),s.slice(i+1).trim()]};
    const locD=(loc,k)=>({t:'loc',p:'Shooting Locations',f:'#gpl-'+k,o:{run:['GrovePeople.pickLoc',loc]},title:'Locations'});
    for(const loc of [...new Set(pins.map(p=>p.loc).filter(Boolean))]){const o=(LOCS||{})[loc]||{};
      if(o.hosp){const [n,a]=split(o.hosp);add('hosp',n,a,locD(loc,'hosp'))}if(o.parking&&!/^street/i.test(o.parking)){const [n,a]=split(o.parking);add('park',n,a,locD(loc,'parking'))}
      if(o.holding&&/·|\d/.test(o.holding)){const [n,a]=split(o.holding);add('hold',n,a,locD(loc,'holding'))}}
    try{const F=GT().facts(d);const ops=F.ops||[];const used=new Set((F.plan.veh||[]).map(v=>v.park).filter(Boolean));const opD=op=>({t:'loc',p:'Set Operations',f:'#gpl-address',o:{run:['GrovePeople.pickOp',op.id]},title:'Set Operations'});
      const on=(rk,x,src)=>{if(!x)return;const ak=gk(x.address||'');const pin=pins.find(p=>(ak&&p.ak===ak)||p.sets.some(s=>s.loc===x.name));if(pin){out.roles[rk]=pin.key;return}const pl=add('',x.name||(rk==='meet'?'Crew Meet':'Basecamp'),x.home?'':x.address,src,!!x.home);if(pl)out.roles[rk]='pl:'+pl.id};
      on('meet',F.meet,{t:'call',p:'Travel',f:'.jb-ml',o:{tday:d},title:'Crew Meet · Travel'});const bc=ops.find(o=>o.type==='Basecamp');on('base',bc,bc?opD(bc):null)}catch(x){}
    return out}

  // which printed size fits: a quarter page only when the day fits it
  function keyRows(M){const right=rightRows(M).length;return {left:M.pins.length,right}}
  function autoSize(M){const k=keyRows(M);const n=Math.max(k.left,k.right);if(M.pins.length<=3&&n<=3)return 'q';if(n<=8)return 'h';return 'x'}
  function sizeOf(M){const s=M.R.size;return s&&s!=='auto'&&SIZES[s]?s:autoSize(M)}
  const offDay=M=>M.R.size==='off';
  function hasMap(M){return M.pins.some(p=>p.ll)||M.places.some(p=>p.ll)}

  // ---------- projection
  const TS=256;
  function wp(ll,z){const s=TS*Math.pow(2,z);const lat=Math.max(-85,Math.min(85,ll.la));const r=lat*Math.PI/180;
    return {x:(ll.lo+180)/360*s,y:(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*s}}
  function unwp(p,z){const s=TS*Math.pow(2,z);const lo=p.x/s*360-180;const n=Math.PI-2*Math.PI*p.y/s;return {la:180/Math.PI*Math.atan(.5*(Math.exp(n)-Math.exp(-n))),lo}}
  // a view {n,s,e,w} drawn into a W x H box: zoom, top-left in world px
  function fitView(v,W,Hh){const a=wp({la:v.n,lo:v.w},0),b=wp({la:v.s,lo:v.e},0);const dx=Math.max(1e-9,b.x-a.x),dy=Math.max(1e-9,b.y-a.y);
    const z=Math.log2(Math.min(W/dx,Hh/dy));const c={x:(a.x+b.x)/2*Math.pow(2,z),y:(a.y+b.y)/2*Math.pow(2,z)};return {z,tl:{x:c.x-W/2,y:c.y-Hh/2}}}
  function boundsOf(lls,pad){if(!lls.length)return null;let n=-90,s=90,w=180,ea=-180;for(const p of lls){n=Math.max(n,p.la);s=Math.min(s,p.la);w=Math.min(w,p.lo);ea=Math.max(ea,p.lo)}
    const dl=Math.max(.0016,(n-s)),dn=Math.max(.002,(ea-w));pad=pad??.22;return {n:n+dl*pad,s:s-dl*pad,w:w-dn*pad,e:ea+dn*pad}}
  const dist=(a,b)=>{const R=6371000,t=Math.PI/180;const x=(b.lo-a.lo)*t*Math.cos((a.la+b.la)/2*t),y=(b.la-a.la)*t;return Math.sqrt(x*x+y*y)*R};
  function homeView(){let la=40.7128,lo=-74.006;try{const c=((typeof P!=='undefined'&&P)||{}).cal||{};if(c.lat&&c.lng){la=+c.lat;lo=+c.lng}}catch(x){}return {n:la+.012,s:la-.012,w:lo-.02,e:lo+.02}}
  function fitAll(M){const S_=M.pins.filter(p=>p.ll).map(p=>p.ll);if(!S_.length){/* no set found yet: the area around what was, never one building (CT34) */const P_=M.places.filter(p=>p.ll).map(p=>p.ll);const b=boundsOf(P_);if(!b)return homeView();const la=(b.n+b.s)/2,lo=(b.w+b.e)/2,h=Math.max((b.n-b.s)/2,.02),w=Math.max((b.e-b.w)/2,.027);return {n:la+h,s:la-h,w:lo-w,e:lo+w}}
    const near=M.places.filter(p=>p.ll&&!p.ty.includes('hosp')&&S_.some(s=>dist(s,p.ll)<350)).map(p=>p.ll);return boundsOf(S_.concat(near),.12)}

  // ---------- symbols (black on white: they read the same in black and white)
  function glyph(t,x,y,s){s=s||16;const k=s/16;const g=inner=>`<g transform="translate(${x-s/2},${y-s/2}) scale(${k})">${inner}</g>`;
    const box=`<rect x=".75" y=".75" width="14.5" height="14.5" rx="3" fill="#fff" stroke="#111" stroke-width="1.5"/>`;
    switch(t){
      case 'park':return g(box+`<text x="8" y="12.2" text-anchor="middle" font-family="Lato,Arial,sans-serif" font-weight="900" font-size="11" fill="#111">P</text>`);
      case 'bath':return g(box+`<text x="8" y="11.3" text-anchor="middle" font-family="Lato,Arial,sans-serif" font-weight="900" font-size="7.2" fill="#111">WC</text>`);
      case 'hold':return g(box+`<path d="M5 3.5v9M5 8.5h6v4M5 8.5V6.5h5.5" fill="none" stroke="#111" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`);
      case 'hosp':return g(`<circle cx="8" cy="8" r="7.25" fill="#fff" stroke="#111" stroke-width="1.5"/><path d="M6.6 3.8h2.8v2.8h2.8v2.8H9.4v2.8H6.6V9.4H3.8V6.6h2.8z" fill="#111"/>`);
      case 'meet':return g(box+`<path d="M5 13V3.2" stroke="#111" stroke-width="1.6" stroke-linecap="round"/><path d="M5.4 3.4h6.4l-1.8 2.3 1.8 2.3H5.4z" fill="#111"/>`);
      case 'base':return g(box+`<path d="M2.8 12.6 8 3.6l5.2 9z" fill="#111"/><path d="M8 7.6 6.6 12.6h2.8z" fill="#fff"/>`);
      case 'lunch':return g(box+`<path d="M5.2 3.2v4.2M4 3.2v3.2a1.2 1.2 0 0 0 2.4 0V3.2M5.2 7.4v5.6M10.8 12.8V3.2c-1.5.6-2.1 2.3-2.1 4.2h2.1" fill="none" stroke="#111" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`);
      case 'pick':return g(box+`<path d="M4 6h8l-.8 7H4.8z" fill="#111"/><path d="M6 6V4.8a2 2 0 0 1 4 0V6" fill="none" stroke="#111" stroke-width="1.3"/>`);
      default:return g(`<circle cx="8" cy="8" r="5" fill="#111" stroke="#fff" stroke-width="1.5"/>`)}}
  // the set pin: a black circle (a pill for several numbers) with white numbers
  function pinW(nums,f){const t=nums.join('·');return Math.max(2*f.r,t.length*f.r*.62+f.r*.9)}
  function pinSVG(nums,x,y,f,attrs){const t=nums.join('·');const w=pinW(nums,f);const h=2*f.r;
    return `<g ${attrs||''}><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="${f.r}" fill="#111" stroke="#fff" stroke-width="${f.sw}"/><text x="${x}" y="${y+f.r*.38}" text-anchor="middle" font-family="Lato,Arial,sans-serif" font-weight="900" font-size="${f.r*1.05}" fill="#fff">${e(t)}</text></g>`}

  // ---------- one drawing for the screen and the printout
  // proj(ll) -> {x,y} in the box's coordinates; box = the framed area {x,y,w,h}; o = {ed, scr, k (size factor), sel, tool, a}
  function overlay(M,proj,box,o){o=o||{};const k=o.k||1;const f={r:10.5*k,sw:2*k,fs:11.2*k,sym:15*k};let out='';const ed=!!o.ed;
    const inset=f.sym*.75+3;
    const P=new Map();const place=(it)=>{if(!it||!it.ll)return null;if(P.has(it.key))return P.get(it.key);const p=proj(it.ll);
      const inB=p.x>=box.x&&p.x<=box.x+box.w&&p.y>=box.y&&p.y<=box.y+box.h;let q=p,off=false,ang=0;
      if(!inB){off=true;const cx=box.x+box.w/2,cy=box.y+box.h/2;const dx=p.x-cx,dy=p.y-cy;const sx=(box.w/2-inset)/Math.abs(dx||1e-9),sy=(box.h/2-inset)/Math.abs(dy||1e-9);const s=Math.min(sx,sy);q={x:cx+dx*s,y:cy+dy*s};ang=Math.atan2(dy,dx)}
      const r={x:q.x,y:q.y,off,ang,raw:p};P.set(it.key,r);return r};
    const all=M.pins.concat(M.places);all.forEach(place);
    const halo=(sw)=>`stroke="#fff" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke"`;
    // lines first (under the pins)
    const edge=(a,b,ra)=>{const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;return {x1:a.x+dx/L*ra,y1:a.y+dy/L*ra,x2:b.x-dx/L*ra,y2:b.y-dy/L*ra,L,ux:dx/L,uy:dy/L}};
    const lineSVG=(a,b,mode,min,dash,attrs,chipAttrs,kind)=>{const pa=P.get(a),pb=P.get(b);if(!pa||!pb)return '';const g=edge(pa,pb,f.r+4*k);if(g.L<f.r*2.6)return '';
      const mx=g.x1+(g.x2-g.x1)*.5,my=g.y1+(g.y2-g.y1)*.5;const ax=g.x1+(g.x2-g.x1)*.78,ay=g.y1+(g.y2-g.y1)*.78;const A=6*k;
      const tri=`M${ax+g.ux*A} ${ay+g.uy*A}L${ax-g.ux*A+(-g.uy)*A*.8} ${ay-g.uy*A+g.ux*A*.8}L${ax-g.ux*A-(-g.uy)*A*.8} ${ay-g.uy*A-g.ux*A*.8}Z`;
      let s=`<g ${attrs}><line x1="${g.x1}" y1="${g.y1}" x2="${g.x2}" y2="${g.y2}" stroke="#fff" stroke-width="${4.6*k}" stroke-linecap="round"/><line x1="${g.x1}" y1="${g.y1}" x2="${g.x2}" y2="${g.y2}" stroke="#111" stroke-width="${2*k}" stroke-dasharray="${dash}" stroke-linecap="round"/><path d="${tri}" fill="#111" stroke="#fff" stroke-width="${1.2*k}"/>${ed?`<line x1="${g.x1}" y1="${g.y1}" x2="${g.x2}" y2="${g.y2}" stroke="transparent" stroke-width="16" style="cursor:pointer"/>`:''}</g>`;
      const word=mode==='drive'?'drive':mode==='subway'?'subway':'walk';
      const txt=min!=null&&min!==''?`${min} min ${word}`:(ed?`? min ${word}`:'');
      if(txt){const fs=9.6*k;const w=txt.length*fs*.56+10*k,h=fs+7*k;const miss=min==null||min==='';
        s+=`<g ${chipAttrs} ${ed?'style="cursor:pointer"':''}><rect x="${mx-w/2}" y="${my-h/2}" width="${w}" height="${h}" rx="${h/2}" fill="#fff" stroke="${miss?'#bd5103':'#111'}" stroke-width="${1.2*k}"/><text x="${mx}" y="${my+fs*.36}" text-anchor="middle" font-family="Lato,Arial,sans-serif" font-weight="700" font-size="${fs}" fill="${miss?'#bd5103':'#111'}">${e(txt)}</text></g>`}
      return s};
    for(const m of M.moves)out+=lineSVG(m.a,m.b,m.mode,m.min,`${7*k} ${5*k}`,`data-mv="${e(m.k)}"`,`data-mvm="${e(m.k)}"`);
    for(const l of M.lines)out+=lineSVG(l.a,l.b,l.mode,l.min,`${.5*k} ${4.2*k}`,`data-ln="${e(l.id)}"`,`data-lnm="${e(l.id)}"`);
    if(o.a){const pa=P.get(o.a);if(pa)out+=`<circle cx="${pa.x}" cy="${pa.y}" r="${f.r+6}" fill="none" stroke="#bd5103" stroke-width="2.5" stroke-dasharray="4 3"/>`}
    // places: symbols only
    const taken=[];
    for(const p of M.places){const q=P.get(p.key);if(!q)continue;const syms=[...p.ty.filter(t=>t!=='other'),...p.roles,...(M.pick&&M.pick.id===p.id?['pick']:[])];const list=syms.length?syms:['other'];
      const w=list.length*(f.sym+2*k)-2*k;let x0=q.x-w/2+f.sym/2;let g='';
      if(q.off){const r=f.sym*.5+5*k;const ax=q.x+Math.cos(q.ang)*r,ay=q.y+Math.sin(q.ang)*r;const A=5*k,c=Math.cos(q.ang),s_=Math.sin(q.ang);
        g+=`<path d="M${ax+c*A} ${ay+s_*A}L${ax-c*A-s_*A*.9} ${ay-s_*A+c*A*.9}L${ax-c*A+s_*A*.9} ${ay-s_*A-c*A*.9}Z" fill="#111" stroke="#fff" stroke-width="${1*k}"/>`}
      list.forEach((t,i)=>{g+=glyph(t,x0+i*(f.sym+2*k),q.y,f.sym)});
      if(p.ty.includes('other')&&!syms.length&&p.name){g+=`<text x="${q.x+w/2+4*k}" y="${q.y+f.fs*.35}" font-family="Lato,Arial,sans-serif" font-weight="700" font-size="${f.fs*.9}" fill="#111" ${halo(3*k)}>${e(p.name)}</text>`}
      const sel=o.sel===p.key?`<rect x="${q.x-w/2-4}" y="${q.y-f.sym/2-4}" width="${w+8}" height="${f.sym+8}" fill="none" stroke="#bd5103" stroke-width="2"/>`:'';
      out+=`<g data-pl="${e(p.id)}" ${ed?'style="cursor:grab"':''}>${sel}${g}</g>`;taken.push({x:q.x-w/2,y:q.y-f.sym/2,w,h:f.sym})}
    // set pins, their role symbols, and the name label
    const labels=[];
    for(const p of M.pins){const q=P.get(p.key);if(!q)continue;const pw=pinW(p.nums,f);let g='';
      if(q.off){const r=Math.max(pw/2,f.r)+5*k;const ax=q.x+Math.cos(q.ang)*r,ay=q.y+Math.sin(q.ang)*r;const A=5*k,c=Math.cos(q.ang),s_=Math.sin(q.ang);
        g+=`<path d="M${ax+c*A} ${ay+s_*A}L${ax-c*A-s_*A*.9} ${ay-s_*A+c*A*.9}L${ax-c*A+s_*A*.9} ${ay-s_*A-c*A*.9}Z" fill="#111" stroke="#fff" stroke-width="${1*k}"/>`}
      g+=pinSVG(p.nums,q.x,q.y,f);
      const rs=p.roles;const rsz=f.sym*.82;rs.forEach((t,i)=>{g+=glyph(t,q.x+pw/2+rsz/2+1*k+i*(rsz+1.5*k),q.y-f.r*.62,rsz)});
      const sel=o.sel===p.key?`<rect x="${q.x-pw/2-4}" y="${q.y-f.r-4}" width="${pw+8+(rs.length?rs.length*(rsz+1.5*k)+2:0)}" height="${2*f.r+8}" fill="none" stroke="#bd5103" stroke-width="2"/>`:'';
      out+=`<g data-pin="${e(p.key)}" ${ed?'style="cursor:grab"':''}>${sel}${g}</g>`;
      const rw=rs.length?rs.length*(rsz+1.5*k)+2*k:0;taken.push({x:q.x-pw/2,y:q.y-f.r,w:pw+rw,h:2*f.r});labels.push({p,q,pw,rw})}
    // labels: right of the pin, else left, above, below: whichever covers least
    const ov=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
    for(const L of labels){const t=L.p.name||'';if(!t)continue;const w=t.length*f.fs*.57,h=f.fs*1.15;const q=L.q;
      const c=[{x:q.x+L.pw/2+L.rw+4*k,y:q.y-h/2,a:'start'},{x:q.x-L.pw/2-4*k-w,y:q.y-h/2,a:'end'},{x:q.x-w/2,y:q.y-f.r-3*k-h,a:'middle'},{x:q.x-w/2,y:q.y+f.r+3*k,a:'middle'}];
      let best=c[0],bs=1e18;for(const r of c){let s=0;for(const t2 of taken)s+=ov({x:r.x,y:r.y,w,h},t2);if(r.x<box.x||r.x+w>box.x+box.w)s+=w*h*.6;if(r.y<box.y||r.y+h>box.y+box.h)s+=w*h*.6;if(s<bs-.5){bs=s;best=r}}
      const tx=best.a==='start'?best.x:best.a==='end'?best.x+w:best.x+w/2;
      out+=`<text x="${tx}" y="${best.y+h*.78}" text-anchor="${best.a}" font-family="Lato,Arial,sans-serif" font-weight="900" font-size="${f.fs}" fill="#111" ${halo(3.4*k)} data-pin="${e(L.p.key)}">${e(t)}</text>`;
      taken.push({x:best.x,y:best.y,w,h})}
    // notes
    for(const n of M.notes){const q=proj(n.ll);const t=String(n.t||'');const fs=9.4*k;const lines=t.split('\n').slice(0,3);const w=Math.max(...lines.map(x=>x.length),2)*fs*.55+10*k,h=lines.length*fs*1.2+6*k;
      out+=`<g data-note="${e(n.id)}" ${ed?'style="cursor:grab"':''}><rect x="${q.x}" y="${q.y-h}" width="${w}" height="${h}" fill="#fff" stroke="#111" stroke-width="${1*k}"/><path d="M${q.x} ${q.y-6*k}L${q.x} ${q.y+5*k}L${q.x+7*k} ${q.y}Z" fill="#111"/>${lines.map((x,i)=>`<text x="${q.x+5*k}" y="${q.y-h+3*k+fs*(i+.95)*1.2-fs*.2}" font-family="Lato,Arial,sans-serif" font-weight="700" font-size="${fs}" fill="#111">${e(x)}</text>`).join('')}${o.sel==='nt:'+n.id?`<rect x="${q.x-3}" y="${q.y-h-3}" width="${w+6}" height="${h+6}" fill="none" stroke="#bd5103" stroke-width="2"/>`:''}</g>`}
    return out}

  // ---------- the key (print): two columns, no times, no legend underneath
  const na=(n,a)=>{n=String(n||'').trim();a=String(a||'').trim();if(!a)return n;if(!n)return a;if(a.toLowerCase().startsWith(n.toLowerCase()))return a;return n+', '+a};
  function rightRows(M){const R=[];const setN=t=>t&&t.kind==='pin'?`Set ${t.nums.join(' · ')} · ${t.name}`:t?na(t.name,t.addr):'';
    if(M.roles.meet)R.push(['meet','Crew Meet',setN(M.roles.meet)]);
    if(M.roles.lunch)R.push(['lunch','Lunch',setN(M.roles.lunch)+(M.pick?` · pick up at ${M.pick.name||M.pick.addr||'—'}`:'')]);
    else if(M.pick)R.push(['pick','Lunch pickup',na(M.pick.name,M.pick.addr)]);
    if(M.roles.base)R.push(['base','Basecamp',setN(M.roles.base)]);
    for(const [t,l] of TYPES.filter(x=>x[0]!=='other')){const L=M.places.filter(p=>p.ty.includes(t));L.forEach((p,i)=>R.push([t,i?'':(L.length>1&&t==='bath'?'Bathrooms':l),na(p.name,p.addr)]))}
    for(const p of M.places.filter(p=>p.ty.includes('other')&&p.name))R.push(['other',p.name,p.addr||'']);
    return R}
  function keyHTML(M,sz){const f=SIZES[sz].f;const sym=Math.round(f*1.5);
    const left=M.pins.map(p=>{const w=Math.max(sym,pinW(p.nums,{r:sym/2})),rs=p.roles.length;const W=w+(rs?rs*(sym*.82+1)+2:0);
      return `<tr><td style="width:${W}px;padding:1.5px 5px 1.5px 0;vertical-align:middle"><svg width="${W}" height="${sym}" viewBox="0 0 ${W} ${sym}">${pinSVG(p.nums,w/2,sym/2,{r:sym/2,sw:0})}${p.roles.map((t,i)=>glyph(t,w+2+sym*.41+i*(sym*.82+1),sym/2,sym*.82)).join('')}</svg></td><td style="padding:1.5px 0;vertical-align:middle;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b>${e(p.name)}</b>${p.rooms&&p.rooms.length?` <span>${e(p.rooms.join(' · '))}</span>${p.addr?',':''}`:''}${p.addr?` <span>${e(p.addr)}</span>`:''}</td></tr>`}).join('');
    const right=rightRows(M).map(([t,l,d])=>`<tr><td style="width:${sym}px;padding:1.5px 5px 1.5px 0;vertical-align:middle"><svg width="${sym}" height="${sym}" viewBox="0 0 ${sym} ${sym}">${glyph(t,sym/2,sym/2,sym)}</svg></td><td style="padding:1.5px 0;vertical-align:middle;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${l?`<b>${e(l)}</b> `:''}<span>${e(d)}</span></td></tr>`).join('');
    const T=x=>`<table style="border-collapse:collapse;width:100%;table-layout:fixed;font:${f}px/1.2 Lato,Arial,sans-serif;color:#111">${x}</table>`;
    return `<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:${f*1.4}px;margin-top:${f*.6}px">${T(left)}${T(right)}</div>`}

  // ---------- static map (print, shared document): tiles + the same drawing
  function tileURL(base,z,x,y,hi){const T=TILES[base];const n=Math.pow(2,z);x=((x%n)+n)%n;const s=T.s?T.s[(x+y)%T.s.length]:'';
    return T.u.replace('{s}',s).replace('{z}',z).replace('{x}',x).replace('{y}',y).replace('{r}',hi?'@2x':'')}
  function staticMap(M,W,Hh,o){o=o||{};const base=M.R.base==='sat'?'sat':'street';const v=M.R.view||fitAll(M);const {z,tl}=fitView(v,W,Hh);
    const zt=Math.max(1,Math.min(TILES[base].max,base==='sat'?Math.round(z)+1:Math.round(z)));const k=Math.pow(2,z-zt);const t0={x:tl.x/k,y:tl.y/k};
    const x0=Math.floor(t0.x/TS),y0=Math.floor(t0.y/TS),x1=Math.floor((t0.x+W/k)/TS),y1=Math.floor((t0.y+Hh/k)/TS);const urls=[];let imgs='';
    const flt=o.bw?'filter:grayscale(1) contrast(.92) brightness(1.06);':'';
    for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){const u=tileURL(base,zt,tx,ty,false);urls.push(u);const sz=TS*k;
      imgs+=`<img src="${u}" alt="" style="position:absolute;left:${(tx*TS-t0.x)*k}px;top:${(ty*TS-t0.y)*k}px;width:${sz+.6}px;height:${sz+.6}px;max-width:none;${flt}">`}
    const proj=ll=>{const p=wp(ll,z);return {x:p.x-tl.x,y:p.y-tl.y}};
    const svg=`<svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" style="position:absolute;left:0;top:0;overflow:visible">${overlay(M,proj,{x:0,y:0,w:W,h:Hh},{k:o.k||1})}</svg>`;
    const attr=`<div style="position:absolute;right:0;bottom:0;background:rgba(255,255,255,.85);font:6.5px Lato,Arial,sans-serif;color:#111;padding:1px 3px">${e(TILES[base].a)}</div>`;
    return {html:`<div class="tmx-map" style="position:relative;width:${W}px;height:${Hh}px;overflow:hidden;background:#e9e6df;border:1px solid #111;box-sizing:content-box">${imgs}${svg}${attr}</div>`,urls}}
  // the call sheet section (and the shared document): map + key, sized
  function printHTML(d,o){o=o||{};const M=model(d);if(!hasMap(M)||(offDay(M)&&!o.size))return null;const sz=o.size||sizeOf(M);const S_=SIZES[sz];const W=Math.round(S_.w*96)-2,Hh=Math.round(S_.h*96);
    const k=sz==='q'?.82:sz==='x'?1.08:.92;const m=staticMap(M,W,Hh,{bw:o.bw,k});
    return {size:sz,html:`<div class="tmx" style="width:${W+2}px">${m.html}${keyHTML(M,sz)}</div>`,urls:m.urls}}
  function prefetch(urls,ms){return new Promise(res=>{if(!urls||!urls.length)return res();let n=urls.length;const t=setTimeout(res,ms||5000);
    urls.forEach(u=>{const i=new Image();i.onload=i.onerror=()=>{if(--n<=0){clearTimeout(t);res()}};i.src=u})})}
  // the day's lunch place and where it's picked up, for the call sheet's Meal line
  const LU={rev:-1,m:{}};
  function lunch(d){const rv=window.GroveCache?GroveCache.rev:0;if(LU.rev!==rv||!rv){LU.rev=rv;LU.m={}}if(d in LU.m)return LU.m[d];const M=model(d);const t=M.roles.lunch,p=M.pick;
    return LU.m[d]=t||p?{name:t?t.name||'':'',addr:t?t.addr||'':'',pick:p?p.name||p.addr||'':''}:null}
  // 3.21: a home's address kept here by an earlier version (looked up, or copied as a place) goes
  function dropHomes(addrs){const h=H();if(!h||!canEdit()||!addrs.length)return;const K=new Set(addrs.map(gk).filter(Boolean));const G=geo();if(Object.keys(G).some(k=>K.has(k))){const m={};for(const k in G)if(!K.has(k))m[k]=G[k];h.put('geo',{t:'geo',ar:'call',w:['call'],d:{m}})}
    for(const d of Object.keys(DAYS||{})){const r=h.get('tmap~'+d);if(!r||!r.d||!(r.d.places||[]).some(p=>p.auto&&K.has(gk(p.addr||''))))continue;const o=clone(r.d);o.places=o.places.filter(p=>!(p.auto&&K.has(gk(p.addr||''))));put(d,o)}}
  function sizeFor(d){const M=model(d);return hasMap(M)&&!offDay(M)?sizeOf(M):null}

  // ---------- geocoding (OpenStreetMap Nominatim, one request a second, remembered per address)
  const Q=[];let qRun=false,down=0;const asked=new Set();
  // CT25: a lookup that couldn't be made is never kept as Not Found; it's tried again when the Map is next drawn, a minute later at the soonest.
  // An address that really wasn't found is asked for again a day later. One kept before Dec 27 (no v) may have been either, so it's asked for once more
  const stale=g=>!!g.miss&&(!g.v||Date.now()-(g.at||0)>864e5);
  function cleanAddr(a){return String(a||'').replace(/\([^)]*\)/g,' ').replace(/^\s*(empty lot|lot|corner|parking lot)?\s*(across (the street )?from|corner of|next to|behind|in front of|near|off|outside)\s+/i,'').replace(/\s*&\s*/g,' and ').replace(/\s+/g,' ').trim()}
  function need(M){if(!canEdit()||Date.now()<down)return;const G=geo();for(const it of M.pins.concat(M.places)){if(!it.addr||it.ll||(it.kind!=='pin'&&!it.auto))continue;const k=gk(it.addr);if(!k||(G[k]&&!stale(G[k]))||asked.has(k))continue;asked.add(k);Q.push({k,a:it.addr})}run()}
  async function run(){if(qRun)return;qRun=true;try{while(Q.length){const j=Q.shift();let v=homeView();
        try{if(day!=null){const M=model(day);const L=M.pins.concat(M.places).filter(x=>x.ll).map(x=>x.ll);if(L.length)v=boundsOf(L,0)}}catch(x){}
        const c={la:(v.n+v.s)/2,lo:(v.w+v.e)/2};const span=Math.max(.06,Math.abs(v.n-v.s)*3,Math.abs(v.e-v.w)*3);
        const vb=`${c.lo-span},${c.la+span},${c.lo+span},${c.la-span}`;const q=encodeURIComponent(cleanAddr(j.a));let hit=null,bad=false;
        for(const b of ['&bounded=1','']){try{const r=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=us&viewbox=${vb}${b}&q=${q}`,{headers:{'Accept-Language':'en'}});
            if(!r.ok)throw 0;const L=await r.json();if(!Array.isArray(L))throw 0;if(L[0]){hit={la:+L[0].lat,lo:+L[0].lon};break}}catch(x){bad=true;break}await new Promise(r=>setTimeout(r,1100))}
        if(bad){down=Date.now()+6e4;asked.delete(j.k);for(const q of Q)asked.delete(q.k);Q.length=0;break}
        putGeo(j.k,hit?Object.assign(hit,{at:Date.now()}):{miss:1,v:2,at:Date.now()});await new Promise(r=>setTimeout(r,1100))}}finally{qRun=false}}

  // ---------- typed addresses: up to 5 matches, nothing placed until one is picked
  let hits=null;
  async function find(k,t){if(!t){hits=null;side();return}hits={k,t,L:null};side();let v=homeView();
    try{const M=model(day);const L=M.pins.concat(M.places).filter(x=>x.ll&&x.key!==k).map(x=>x.ll);if(L.length)v=boundsOf(L,0)}catch(x){}
    const c={la:(v.n+v.s)/2,lo:(v.w+v.e)/2};const sp=Math.max(.06,Math.abs(v.n-v.s)*3,Math.abs(v.e-v.w)*3);
    let L=[],bad=false;try{const r=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=us&viewbox=${c.lo-sp},${c.la+sp},${c.lo+sp},${c.la-sp}&q=${encodeURIComponent(cleanAddr(t))}`,{headers:{'Accept-Language':'en'}});if(!r.ok)throw 0;L=await r.json()}catch(x){L=[];bad=true}
    if(!hits||hits.k!==k||hits.t!==t)return;hits.bad=bad;hits.L=(L||[]).map(o=>({la:+o.lat,lo:+o.lon,n:String(o.display_name||'').split(',').slice(0,4).join(',')}));side()}
  function pickHit(i){if(!hits||!hits.L)return;const o=hits.L[i];if(!o)return;const k=hits.k;hits=null;const ll={la:o.la,lo:o.lo};
    if(k.startsWith('pl:')&&!k.startsWith('pl:au:')){const id=k.slice(3);mut(R=>{const p=R.places.find(x=>x.id===id);if(p)p.ll=ll})}else mut(R=>{R.ll[k]=ll});
    if(map){const b=frameRect();const q=map.latLngToContainerPoint([ll.la,ll.lo]);if(q.x<b.x||q.x>b.x+b.w||q.y<b.y||q.y>b.y+b.h)map.panTo([ll.la,ll.lo])}}
  const hitsHTML=k=>{if(!hits||hits.k!==k)return '';if(!hits.L)return `<div class="tm-hits"><div class="tm-hm">Searching…</div></div>`;
    return `<div class="tm-hits">${hits.L.map((o,i)=>`<button onclick="GroveTMap.hit(${i})">${e(o.n)}</button>`).join('')||`<div class="tm-hm">${hits.bad?'The search didn’t load.':'No matches. Place it on the map instead.'}</div>`}<a onclick="GroveTMap.hitsOff()">None of these</a></div>`};

  // ---------- first open of a day: nearby places from Locations and Travel's set operations
  function seed(d){return;/* 1.8 home 15: the places read live (liveOf); nothing is copied */const R=rec(d);if(R.seed)return;const M=model(d,R);if(!M.sets.length)return;
    const add=(ty,name,addr)=>{name=String(name||'').trim();addr=String(addr||'').trim();if(!name&&!addr)return null;
      const ex=R.places.find(p=>(name&&(p.name||'').toLowerCase()===name.toLowerCase())||(addr&&gk(p.addr)===gk(addr)));if(ex){if(!ex.ty.includes(ty))ex.ty.push(ty);return ex}
      const o={id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),ty:[ty],name,addr,auto:1};R.places.push(o);return o};
    const split=v=>{const s=String(v||'');const i=s.indexOf('·');return i<0?[s.trim(),s.trim()]:[s.slice(0,i).trim(),s.slice(i+1).trim()]};
    for(const loc of [...new Set(M.sets.map(s=>s.loc).filter(Boolean))]){const o=(LOCS||{})[loc]||{};
      if(o.hosp){const [n,a]=split(o.hosp);add('hosp',n,a)}if(o.parking&&!/^street/i.test(o.parking)){const [n,a]=split(o.parking);add('park',n,a)}}
    try{const F=GT().facts(d);const ops=F.ops||[];const used=new Set((F.plan.veh||[]).map(v=>v.park).filter(Boolean));
      for(const op of ops){if(op.type==='Crew Parking'&&(used.has(op.id)||!used.size))add('park',op.name,op.address);if(op.type==='Holding')add('hold',op.name,op.address)}
      const mt=F.meet;if(mt){const ak=gk(mt.address||'');const pin=M.pins.find(p=>(ak&&p.ak===ak)||(p.sets.some(s=>s.loc===mt.name)));
        if(pin)R.roles.meet=pin.key;else if(mt.address||mt.name){const pl=add('other',mt.name||'Crew Meet',mt.address);if(pl){pl.ty=pl.ty.filter(t=>t!=='other');R.roles.meet='pl:'+pl.id}}}
      const bc=ops.find(o=>o.type==='Basecamp');if(bc){const ak=gk(bc.address||'');const pin=M.pins.find(p=>ak&&p.ak===ak);if(pin)R.roles.base=pin.key}}catch(x){}
    R.seed=1;put(d,R)}

  // =====================================================================
  // ---------- the Map tab
  let day=null,host=null,map=null,tl=null,svgEl=null,frameEl=null,prog=false,tool=null,lineA=null,sel=null,pending=null,drag=null,pop=null;
  const ed=()=>canEdit();
  function setTab(t){tab=t;try{sessionStorage.setItem('g.tvTab',t)}catch(x){}render()}
  function frameRect(){const W=host.clientWidth,Hh=host.clientHeight;const M=model(day);const s=SIZES[sizeOf(M)];const A=s.w/s.h;const pad=Math.max(14,Math.min(34,W*.04));
    let w=W-2*pad,h=w/A;if(h>Hh-2*pad){h=Hh-2*pad;w=h*A}return {x:(W-w)/2,y:(Hh-h)/2,w,h}}
  function frameView(){const b=frameRect();const a=map.containerPointToLatLng([b.x,b.y]),c=map.containerPointToLatLng([b.x+b.w,b.y+b.h]);return {n:a.lat,w:a.lng,s:c.lat,e:c.lng}}
  function showView(v){if(!map||!v)return;const b=frameRect();const W=host.clientWidth,Hh=host.clientHeight;const z=fitView(v,b.w,b.h).z;
    const c=unwp({x:(wp({la:v.n,lo:v.w},z).x+wp({la:v.s,lo:v.e},z).x)/2,y:(wp({la:v.n,lo:v.w},z).y+wp({la:v.s,lo:v.e},z).y)/2},z);
    prog=true;map.setView([c.la,c.lo],z,{animate:false});const dy=(b.y+b.h/2)-Hh/2,dx=(b.x+b.w/2)-W/2;if(dx||dy)map.panBy([-dx,-dy],{animate:false});setTimeout(()=>prog=false,60)}
  function ensureHost(){if(host)return host;const Lf=LF();host=document.createElement('div');host.className='tm-host';
    host.innerHTML=`<div class="tm-leaf"></div><svg class="tm-svg"></svg><div class="tm-attr"></div>`;
    if(!Lf){host.querySelector('.tm-leaf').innerHTML='<div class="tm-nomap">The map couldn’t load. Check your connection and refresh.</div>';return host}
    const el=host.querySelector('.tm-leaf');map=Lf.map(el,{zoomSnap:0,zoomDelta:.5,wheelPxPerZoomLevel:90,attributionControl:false,zoomControl:true,maxZoom:20,minZoom:3});
    map.setView([40.7128,-74.006],13);svgEl=host.querySelector('.tm-svg');
    // when the box changes size (phone turned, panels), keep the same framed area
    let rw=0,rh=0;new ResizeObserver(()=>{if(!host.isConnected)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h||(w===rw&&h===rh))return;const first=!rw;rw=w;rh=h;map.invalidateSize({animate:false});
      if(!first&&day!=null){const R=rec(day);showView(R.view||fitAll(model(day)))}draw()}).observe(host);
    let lastUser=0;const mark=()=>{lastUser=Date.now()};['pointerdown','wheel','touchstart','keydown','dblclick'].forEach(t=>el.addEventListener(t,mark,{passive:true,capture:true}));
    map.on('move zoom resize',draw);map.on('moveend',()=>{if(prog||!ed()||!day||Date.now()-lastUser>2500)return;clearTimeout(ensureHost.t);ensureHost.t=setTimeout(()=>{const R=rec(day);const v=frameView();
      if(R.view&&['n','s','e','w'].every(k=>Math.abs(R.view[k]-v[k])<1e-7))return;R.view=v;put(day,R)},450)});
    map.on('click',ev=>{if(!ed())return;const ll={la:ev.latlng.lat,lo:ev.latlng.lng};
      if(tool==='note'){const id='n'+Date.now().toString(36);mut(R=>{R.notes.push({id,ll,t:''})});tool=null;toolbar();setTimeout(()=>noteEdit(id),40);return}
      if(tool&&tool.startsWith('put:')){const key=tool.slice(4);tool=null;placeAt(key,ll);return}
      if(sel||pop){sel=null;closePop();draw();side()}});
    // pointer interaction on the drawing
    svgEl.addEventListener('pointerdown',ev=>{const g=ev.target.closest('[data-pin],[data-pl],[data-note],[data-mv],[data-mvm],[data-ln],[data-lnm]');if(!g)return;ev.stopPropagation();
      const dk=g.dataset.pin?g.dataset.pin:g.dataset.pl?'pl:'+g.dataset.pl:g.dataset.note?'nt:'+g.dataset.note:null;
      drag={g,dk,x:ev.clientX,y:ev.clientY,on:false,id:ev.pointerId};
      if(dk&&ed()&&!tool)map.dragging.disable()},true);
    document.addEventListener('pointermove',ev=>{if(!drag||!drag.dk||!ed()||tool)return;if(!drag.on&&Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)<5)return;drag.on=true;
      const r=host.getBoundingClientRect();const ll=map.containerPointToLatLng([ev.clientX-r.left,ev.clientY-r.top]);drag.ll={la:ll.lat,lo:ll.lng};draw()});
    document.addEventListener('pointerup',ev=>{if(!drag)return;const d0=drag;drag=null;map.dragging.enable();
      if(d0.on&&d0.ll){moveTo(d0.dk,d0.ll);return}tap(d0.g,ev)});
    document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&(tool||lineA)){tool=null;lineA=null;toolbar();draw()}});
    return host}
  const resolveDrag=M=>{if(!drag||!drag.on||!drag.ll)return M;const k=drag.dk;if(k.startsWith('nt:')){const n=M.notes.find(x=>x.id===k.slice(3));if(n)n.ll=drag.ll}
    else{const it=M.pins.find(p=>p.key===k)||M.places.find(p=>p.key===k);if(it)it.ll=drag.ll}return M};
  function draw(){if(!host||!map||!svgEl||!day)return;const W=host.clientWidth,Hh=host.clientHeight;const M=resolveDrag(model(day));
    if(!M.R.view&&!mount.placed&&!drag&&M.pins.some(p=>p.ll)){mount.placed=true;showView(fitAll(M));return}const b=frameRect();
    const proj=ll=>{const p=map.latLngToContainerPoint([ll.la,ll.lo]);return {x:p.x,y:p.y}};
    const veil=`<path d="M0 0H${W}V${Hh}H0Z M${b.x} ${b.y}V${b.y+b.h}H${b.x+b.w}V${b.y}Z" fill="rgba(255,255,255,.55)" fill-rule="evenodd" pointer-events="none"/><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="none" stroke="#111" stroke-width="1.5" stroke-dasharray="6 4" pointer-events="none"/>`;
    svgEl.setAttribute('viewBox',`0 0 ${W} ${Hh}`);svgEl.setAttribute('width',W);svgEl.setAttribute('height',Hh);
    // a pin, place or note that has the keyboard keeps it through the redraw (K39)
    const ae=document.activeElement;const fk=ae&&svgEl.contains(ae)?pinKey(ae):null;
    svgEl.innerHTML=veil+overlay(M,proj,b,{ed:ed(),sel,a:lineA});
    svgEl.querySelectorAll('g[data-pin],g[data-pl],g[data-note]').forEach(g=>{g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',(g.dataset.note?'Note':g.dataset.pl?'Place':'Pin')+' · Return selects, arrows nudge')});
    if(fk){const g=[...svgEl.querySelectorAll('g[data-pin],g[data-pl],g[data-note]')].find(x=>pinKey(x)===fk);if(g)g.focus({preventScroll:true})}
    const at=host.querySelector('.tm-attr');if(at)at.innerHTML=TILES[M.R.base==='sat'?'sat':'street'].attr+' · Search © OpenStreetMap';
    host.classList.toggle('tool',!!tool)}
  function setBase(R){const base=R.base==='sat'?'sat':'street';if(tl&&tl._base===base)return;if(tl)map.removeLayer(tl);const T=TILES[base];
    tl=LF().tileLayer(T.u,{subdomains:T.s||'abc',r:'',maxZoom:20,maxNativeZoom:T.max,detectRetina:false});tl._base=base;tl.addTo(map)}
  function mount(d){const slot=document.getElementById('tmSlot');if(!slot)return;const wr=document.querySelector('.wrap');if(wr)wr.classList.add('tm-on');ensureHost();const dayChanged=day!==d;day=d;slot.replaceWith(host);
    if(!map){return}const R=rec(d);setBase(R);host.classList.toggle('bw',!!wmCfgB().bw);map.invalidateSize({animate:false});
    seed(d);const M=model(d);need(M);
    if(dayChanged||!mount.shown||mount.sz!==sizeOf(M)){mount.sz=sizeOf(M);mount.shown=true;showView(R.view||fitAll(M))}
    else if(!R.view&&!mount.placed&&M.pins.some(p=>p.ll)){showView(fitAll(M))}
    mount.placed=M.pins.some(p=>p.ll)||(dayChanged?false:mount.placed);draw();side();toolbar()}

  // keys on the map (K39, K71): Tab to a pin, Return selects it, arrows nudge it (⇧ ten times as far)
  const pinKey=g=>g.dataset.pin?g.dataset.pin:g.dataset.pl?'pl:'+g.dataset.pl:g.dataset.note?'nt:'+g.dataset.note:null;
  function pinLL(k){const M=model(day);if(k.startsWith('nt:')){const n=M.notes.find(x=>x.id===k.slice(3));return n&&n.ll}const it=M.pins.find(p=>p.key===k)||M.places.find(p=>p.key===k);return it&&it.ll}
  function keyPin(ev){const a=document.activeElement;if(!svgEl||!a||!svgEl.contains(a))return false;const g=a.closest('g[data-pin],g[data-pl],g[data-note]');if(!g)return false;
    if(ev.key==='Enter'&&!ev.metaKey&&!ev.ctrlKey){ev.stopPropagation();tap(g,ev);return true}
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[ev.key];if(!d||ev.metaKey||ev.ctrlKey||ev.altKey)return false;
    ev.stopPropagation();if(!ed()||!map)return true;const k=pinKey(g);const ll=pinLL(k);if(!ll)return true;const st=ev.shiftKey?10:2;
    const q=map.latLngToContainerPoint([ll.la,ll.lo]);const n=map.containerPointToLatLng([q.x+d[0]*st,q.y+d[1]*st]);moveTo(k,{la:n.lat,lo:n.lng});return true}
  // taps
  function tap(g,ev){const M=model(day);
    if(tool==='line'&&(g.dataset.pin||g.dataset.pl)){const k=g.dataset.pin||'pl:'+g.dataset.pl;if(!lineA){lineA=k;draw();toolbar();return}
      if(k===lineA)return;const id='l'+Date.now().toString(36);const a=lineA;lineA=null;tool=null;toolbar();mut(R=>R.lines.push({id,a,b:k,mode:'walk',min:null}));setTimeout(()=>minEdit('ln',id,ev),40);return}
    if(g.dataset.mvm){minEdit('mv',g.dataset.mvm,ev);return}
    if(g.dataset.lnm){minEdit('ln',g.dataset.lnm,ev);return}
    if(g.dataset.mv){if(!ed())return;const k=g.dataset.mv;mut(R=>{R.mv[k]=(R.mv[k]||'walk')==='drive'?'walk':'drive'});return}
    if(g.dataset.ln){if(!ed())return;const id=g.dataset.ln;mut(R=>{const l=R.lines.find(x=>x.id===id);if(l)l.mode=(l.mode||'walk')==='drive'?'walk':'drive'});return}
    if(g.dataset.note){noteEdit(g.dataset.note);return}
    const k=g.dataset.pin||(g.dataset.pl?'pl:'+g.dataset.pl:null);if(k){sel=sel===k?null:k;draw();side();const row=document.querySelector(`.tm-side [data-row="${CSS.escape(k)}"]`);if(row&&sel)row.scrollIntoView({block:'nearest'})}}
  function moveTo(k,ll){if(!ed())return;if(k.startsWith('nt:')){const id=k.slice(3);mut(R=>{const n=R.notes.find(x=>x.id===id);if(n)n.ll=ll});return}
    const M=model(day);const it=M.pins.find(p=>p.key===k)||M.places.find(p=>p.key===k);if(!it)return;const d0=day;
    if(it.kind==='pl'&&!it.live)mut(R=>{const p=R.places.find(x=>x.id===it.id);if(p)p.ll=ll});else{mut(R=>{R.ll[k]=ll});return}
    reverse(ll).then(a=>{if(!a||day!==d0)return;const R=rec(d0);if(it.kind==='pl'){const p=R.places.find(x=>x.id===it.id);if(!p||!p.ll||p.ll.la!==ll.la||p.ll.lo!==ll.lo)return;p.addr=a}
      else{if(!R.ll[k]||R.ll[k].la!==ll.la||R.ll[k].lo!==ll.lo)return;R.addr[k]=a}put(d0,R);setTimeout(()=>{draw();side()},0)})}
  async function reverse(ll){try{const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&lat=${ll.la}&lon=${ll.lo}`,{headers:{'Accept-Language':'en'}});const j=await r.json();const a=j&&j.address;if(!a)return null;
      const st=[a.house_number,a.road||a.pedestrian||a.footway].filter(Boolean).join(' ');const area=a.city_district||a.borough||a.suburb||a.city||a.town||a.village||'';const top=a.state==='New York'?'NY':(a.state||'');
      return [st||j.name||'',area,top].filter(Boolean).join(', ')||null}catch(x){return null}}
  function placeAt(k,ll){moveTo(k,ll);toolbar()}
  function mut(fn){if(!ed()||day==null)return;const R=rec(day);fn(R);put(day,R);setTimeout(()=>{draw();side()},0)}

  // small editors floating on the map
  function closePop(){if(pop){pop.remove();pop=null}}
  function popAt(ev,html){closePop();pop=document.createElement('div');pop.className='tm-pop';pop.innerHTML=html;host.appendChild(pop);const r=host.getBoundingClientRect();
    const x=Math.max(6,Math.min(r.width-pop.offsetWidth-6,(ev?ev.clientX-r.left:r.width/2)-pop.offsetWidth/2)),y=Math.max(6,Math.min(r.height-pop.offsetHeight-6,(ev?ev.clientY-r.top:r.height/2)+14));
    pop.style.left=x+'px';pop.style.top=y+'px';pop.addEventListener('pointerdown',x=>x.stopPropagation());return pop}
  function gmaps(a,b,mode){const tm=mode==='drive'?'driving':mode==='subway'?'transit':'walking';return `https://www.google.com/maps/dir/?api=1${a?'&origin='+encodeURIComponent(a):''}&destination=${encodeURIComponent(b||'')}&travelmode=${tm}`}
  const where=it=>it?(it.ll?`${it.ll.la.toFixed(6)},${it.ll.lo.toFixed(6)}`:(it.addr||'')):'';
  function minEdit(kind,id,ev){const M=model(day);const it=kind==='mv'?M.moves.find(m=>m.k===id):M.lines.find(l=>l.id===id);if(!it)return;const A=M.at(it.a),B=M.at(it.b);const e_=ed();
    const p=popAt(ev,`<div class="tm-pr"><b>${e(A?A.name||'—':'')}</b> → <b>${e(B?B.name||'—':'')}</b></div>
      <div class="tm-pr"><span class="tv-seg">${['walk','drive','subway'].map(m=>`<button data-m="${m}" class="${it.mode===m?'on':''}" ${e_?'':'disabled'}>${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</span></div>
      <div class="tm-pr"><input type="number" min="0" step="5" value="${it.min??''}" ${e_?'':'disabled'} aria-label="Minutes"> min</div>
      <div class="tm-pr"><a href="${gmaps(where(A),where(B),it.mode)}" target="_blank" rel="noopener">Open in Google Maps ↗</a></div>
      ${e_&&kind==='ln'?`<div class="tm-pr"><button class="tv-b" data-del>Delete line</button></div>`:''}`);
    const inp=p.querySelector('input');if(e_){inp.focus();inp.select()}
    const setMin=v=>{const n=v===''?null:Math.max(0,Math.round(+v));const lg=it.leg;if(lg&&lg.a&&lg.b&&GT()&&GT().legSet){GT().legSet(lg.a,lg.b,lg.md,lg.at,n);setTimeout(()=>{draw();side()},0);return}
      if(kind==='mv')mut(R=>{R.mm[id+'|'+(R.mv[id]||'walk')]=n});else mut(R=>{const l=R.lines.find(x=>x.id===id);if(l)l.min=n})};
    inp.addEventListener('change',()=>setMin(inp.value));inp.addEventListener('keydown',x=>{if(x.key==='Enter'){setMin(inp.value);closePop()}else if(x.key==='Escape')closePop()});
    p.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const m=b.dataset.m;if(inp.value!==String(it.min??''))setMin(inp.value);
      if(kind==='mv')mut(R=>{R.mv[id]=m});else mut(R=>{const l=R.lines.find(x=>x.id===id);if(l)l.mode=m});setTimeout(()=>minEdit(kind,id,ev),30)});
    const del=p.querySelector('[data-del]');if(del)del.onclick=()=>{mut(R=>{R.lines=R.lines.filter(x=>x.id!==id)});closePop()}}
  function noteEdit(id){const R=rec(day);const n=R.notes.find(x=>x.id===id);if(!n)return;sel='nt:'+id;draw();const q=map.latLngToContainerPoint([n.ll.la,n.ll.lo]);const r=host.getBoundingClientRect();
    const p=popAt({clientX:q.x+r.left+40,clientY:q.y+r.top},`<div class="tm-pr"><textarea rows="2" maxlength="80" ${ed()?'':'disabled'} placeholder="Short note">${e(n.t||'')}</textarea></div>${ed()?`<div class="tm-pr"><button class="tv-b" data-del>Delete note</button><button class="tv-b o" data-ok>Done</button></div>`:''}`);
    const ta=p.querySelector('textarea');if(ed())ta.focus();const save=()=>{const v=ta.value.trim();mut(R2=>{if(!v)R2.notes=R2.notes.filter(x=>x.id!==id);else{const m=R2.notes.find(x=>x.id===id);if(m)m.t=v}})};
    ta.addEventListener('change',save);ta.addEventListener('keydown',x=>{if(x.key==='Enter'&&!x.shiftKey){x.preventDefault();save();sel=null;closePop()}});
    const ok=p.querySelector('[data-ok]');if(ok)ok.onclick=()=>{save();sel=null;closePop();draw()};const del=p.querySelector('[data-del]');if(del)del.onclick=()=>{mut(R2=>{R2.notes=R2.notes.filter(x=>x.id!==id)});sel=null;closePop()}}

  // ---------- toolbar + side list (redrawn in place; the map itself is never rebuilt)
  function toolbar(){const el=document.getElementById('tmBar');if(!el||day==null)return;const R=rec(day);const M=model(day,R);const auto=autoSize(M);const e_=ed();const dis=e_?'':'disabled';
    el.innerHTML=`<span class="tv-seg"><button class="${R.base!=='sat'?'on':''}" onclick="GroveTMap.base('street')" ${dis}>Street</button><button class="${R.base==='sat'?'on':''}" onclick="GroveTMap.base('sat')" ${dis}>Satellite</button></span>
      ${e_?`<span class="tv-seg"><button class="${tool==='line'?'on':''}" onclick="GroveTMap.tool('line')">${tool==='line'?(lineA?'Tap the second pin':'Tap the first pin'):'Line'}</button><button class="${tool==='note'?'on':''}" onclick="GroveTMap.tool('note')">${tool==='note'?'Tap the map':'Note'}</button></span>`:''}
      <button class="tv-b" onclick="GroveTMap.fit()">Fit to sets</button>
      <label class="tm-size"><span>Prints on the call sheet</span><select ${dis} onchange="GroveTMap.size(this.value)">${['auto','q','h','x','off'].map(s=>`<option value="${s}" ${(R.size||'auto')===s?'selected':''}>${s==='auto'?'Auto · '+SIZES[auto].l:s==='off'?'Don’t print':SIZES[s].l}</option>`).join('')}</select></label>
      <span class="sp"><button class="tv-b" onclick="GroveTMap.print()">Print map</button>${GT()&&GT().canShare()?`<button class="tv-b" onclick="GroveTMap.share()">Share</button>`:''}</span>`;
    host&&host.classList.toggle('tool',!!tool)}
  function side(){const el=document.getElementById('tmSide');if(!el||day==null)return;const M=model(day);const e_=ed();const dis=e_?'':'disabled';
    const a=JSON.stringify;const q=v=>e(a(v));
    // Crew Meet and Basecamp have homes elsewhere (Travel, Set Operations): shown where they are, a click opens that home; Lunch is the map's
    const GO_=window.GroveGo;const RH={meet:{t:'call',p:'Travel',f:'.jb-ml',o:{tday:day},title:'Crew Meet · Travel'},base:{t:'loc',p:'Set Operations',f:'',title:'Set Operations'}};
    const roleBtns=it=>ROLES.map(([k,l])=>{const on=it.roles.includes(k);const ic=`<svg width="15" height="15" viewBox="0 0 16 16">${glyph(k,8,8,16)}</svg>`;
      if(k!=='lunch')return on&&GO_?`<span class="tm-role on">${ic}${GO_.fact(l,RH[k])}</span>`:'';
      return `<button class="tm-role ${on?'on':''}" ${dis} title="${l}" aria-pressed="${on}" onclick="GroveTMap.role('${k}',${q(it.key)})">${ic}${l}</button>`}).join('');
    const locF=(loc,k,txt,ph)=>GO_?`<span class="tm-ad tm-fact">${GO_.fact(e(txt||ph),{t:'loc',p:'Shooting Locations',f:'#gpl-'+k,o:{run:['GrovePeople.pickLoc',loc]},title:'Locations'})}</span>`:`<span class="tm-ad">${e(txt)}</span>`;
    const prevAddr=n=>{const s=M.sets[n-2];if(!s)return '';const p=M.pins.find(x=>x.key===s.pin);return where(p)};
    let h=`<div class="tm-h">SET LOCATIONS</div>`;
    if(!M.sets.length)h+=`<div class="tm-empty">No scenes on Day ${day} have a location yet. Give them one on the Schedule.</div>`;
    for(const p of M.pins){const n0=p.nums[0];
      h+=`<div class="tm-row ${sel===p.key?'on':''}" data-row="${e(p.key)}"><div class="tm-r1"><svg width="${Math.max(22,pinW(p.nums,{r:11}))}" height="22" class="tm-pick" onclick="GroveTMap.pick(${q(p.key)})">${pinSVG(p.nums,Math.max(22,pinW(p.nums,{r:11}))/2,11,{r:11,sw:0})}</svg>
        <div class="tm-names">${p.shared?`<input class="tm-nm" ${dis} value="${e(p.name)}" aria-label="Name on the map" onchange="GroveTMap.pname(${q(p.key)},this.value)">${p.sets.map(s=>`<label class="tm-rm"><b>${s.n}</b><input ${dis} value="${e(s.room)}" aria-label="Room for set ${s.n}" onchange="GroveTMap.name(${q(s.set)},this.value)"></label>`).join('')}`:p.sets.map(s=>`<input class="tm-nm" ${dis} value="${e(s.name)}" aria-label="Name on the map for set ${s.n}" onchange="GroveTMap.name(${q(s.set)},this.value)">`).join('')}</div></div>
        <div class="tm-r2">${locF(p.loc,'address',p.addr,'Add the address in Locations')}${!p.ll?(e_?`<button class="tv-b tm-put ${tool==='put:'+p.key?'on':''}" onclick="GroveTMap.put(${q(p.key)})">${tool==='put:'+p.key?'Tap the map':p.addr?(p.miss?'Not found · place it':'Finding…'):'Place on map'}</button>`:''):''}</div>
        ${hitsHTML(p.key)}<div class="tm-r3">${roleBtns(p)}<a class="tm-go" href="${gmaps(prevAddr(n0),where(p),'walk')}" target="_blank" rel="noopener">Open in Google Maps ↗</a></div>
        ${p.roles.includes('lunch')?`<div class="tm-r2"><label class="tm-pk">Pick up at <select ${dis} onchange="GroveTMap.pickup(this.value)"><option value="">—</option>${M.places.map(x=>`<option value="${x.id}" ${M.pick&&M.pick.id===x.id?'selected':''}>${e(x.name||x.addr||'Unnamed')}</option>`).join('')}</select></label></div>`:''}</div>`}
    h+=`<div class="tm-h" style="margin-top:14px">NEARBY ${e_?`<a onclick="GroveTMap.addPlace()">+ Place</a>`:''}</div>`;
    if(!M.places.length)h+=`<div class="tm-empty">Parking, bathrooms, holding, the hospital${e_?'. <a onclick="GroveTMap.addPlace()">+ Place</a>':'.'}</div>`;
    const near=it=>{const S_=M.pins.filter(p=>p.ll);if(!it.ll||!S_.length)return where(S_[0]||M.pins[0]);let b=S_[0],bd=1e18;for(const p of S_){const d_=dist(p.ll,it.ll);if(d_<bd){bd=d_;b=p}}return where(b)};
    for(const p of M.places){const syms=[...p.ty.filter(t=>t!=='other'),...p.roles,...(M.pick&&M.pick.id===p.id?['pick']:[])];
      h+=`<div class="tm-row ${sel===p.key?'on':''}" data-row="${e(p.key)}"><div class="tm-r1"><span class="tm-pick" onclick="GroveTMap.pick(${q(p.key)})">${(syms.length?syms:['other']).map(t=>`<svg width="20" height="20" viewBox="0 0 16 16">${glyph(t,8,8,16)}</svg>`).join('')}</span>
        <div class="tm-names">${p.live&&p.src&&GO_?`<b class="tm-nm tm-fact">${GO_.fact(e(p.name||p.addr||'Unnamed'),p.src)}</b>`:`<input class="tm-nm" ${dis} value="${e(p.name||'')}" placeholder="Name" aria-label="Name" onchange="GroveTMap.pset('${p.id}','name',this.value)">`}</div>${e_&&!p.live?`<button class="tm-x" aria-label="Remove place" onclick="GroveTMap.pdel('${p.id}',this)">×</button>`:''}</div>
        <div class="tm-r2">${p.home?'':p.live&&p.src&&GO_?`<span class="tm-ad tm-fact">${GO_.fact(e(p.addr||'Add the address'),p.src)}</span>`:`<input class="tm-ad" ${dis} value="${e(p.addr||'')}" placeholder="Address" aria-label="Address" onchange="GroveTMap.pset('${p.id}','addr',this.value)">`}${!p.ll&&e_&&!p.home?`<button class="tv-b tm-put ${tool==='put:'+p.key?'on':''}" onclick="GroveTMap.put(${q(p.key)})">${tool==='put:'+p.key?'Tap the map':p.addr&&p.auto?(p.miss?'Not found · place it':'Finding…'):'Place on map'}</button>`:''}</div>
        ${hitsHTML(p.key)}<div class="tm-r3">${p.live?'':TYPES.map(([t,l])=>`<button class="tm-role ${p.ty.includes(t)?'on':''}" ${dis} aria-pressed="${p.ty.includes(t)}" onclick="GroveTMap.ptype('${p.id}','${t}')">${t!=='other'?`<svg width="15" height="15" viewBox="0 0 16 16">${glyph(t,8,8,16)}</svg>`:''}${l}</button>`).join('')}${ROLES.filter(r=>r[0]!=='lunch').map(([k,l])=>{const on=p.roles.includes(k);return on&&GO_?`<span class="tm-role on"><svg width="15" height="15" viewBox="0 0 16 16">${glyph(k,8,8,16)}</svg>${GO_.fact(l,RH[k])}</span>`:''}).join('')}
          ${p.home?'':`<a class="tm-go" href="${gmaps(near(p),where(p),p.ty.includes('hosp')?'drive':'walk')}" target="_blank" rel="noopener">Open in Google Maps ↗</a>`}</div></div>`}
    el.innerHTML=h}
  function pageHTML(d){day=d;return `<div class="tm-bar" id="tmBar"></div><div class="tm-wrap"><div class="tm-col"><div id="tmSlot"></div></div><aside class="tm-side" id="tmSide"></aside></div>`}

  // ---------- print + share
  async function printMap(){const r=printHTML(day,{bw:!!wmCfgB().bw,size:'x'});if(!r){toast('Place a set on the map first');return}await prefetch(r.urls,6000);
    const t=(PROD&&PROD.title)||'';GrovePrint.print(()=>({h:`<section class="prpage portrait"><div class="prhd" style="display:flex;align-items:baseline;gap:12px;margin-bottom:8px"><h1 style="font:600 22px 'EB Garamond',serif;margin:0">${e(t)}</h1><b style="font:900 11px Lato,sans-serif;letter-spacing:.08em">MAP · DAY ${day}${DAYS[day]&&DAYS[day].date?' · '+e(DAYS[day].date).toUpperCase():''}</b></div>${r.html}</section>`,sel:[['map','Map']],opt:{bw:!!wmCfgB().bw,prep:''},file:groveFile('Map',[day],'')}))}
  function docHTML(h,d){const r=printHTML(d,{size:'x'});return r?`<div style="overflow-x:auto">${r.html}</div>`:''}

  // ---------- styles
  const css=`
  .tm-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 10px}.tm-bar .sp{margin-left:auto;display:flex;gap:6px}
  .tm-size{display:inline-flex;align-items:center;gap:6px;font:900 10.5px Lato,sans-serif;letter-spacing:.06em}.tm-size span{text-transform:capitalize}.tm-size select{font:700 12.5px Lato,sans-serif;padding:5px 6px;border:1.5px solid #111;background:#fff;color:#111}
  .tm-wrap{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:14px;align-items:start}
  .tm-col{min-width:0}.tm-host{position:relative;z-index:0;isolation:isolate;height:min(68vh,640px);min-height:360px;border:1.5px solid #111;background:#e9e6df;overflow:hidden;touch-action:none}
  .tm-leaf{position:absolute!important;left:0;top:0;width:100%;height:100%}.tm-host.bw .leaflet-tile-pane{filter:grayscale(1) contrast(.92) brightness(1.06)}
  .tm-svg{position:absolute;left:0;top:0;z-index:450;pointer-events:none;overflow:visible}.tm-svg [data-pin],.tm-svg [data-pl],.tm-svg [data-note],.tm-svg [data-mv],.tm-svg [data-mvm],.tm-svg [data-ln],.tm-svg [data-lnm]{pointer-events:auto}
  .tm-host.tool .leaflet-container{cursor:crosshair}
  .tm-attr{position:absolute;right:0;bottom:0;z-index:460;background:rgba(255,255,255,.85);font:10px Lato,sans-serif;color:#111;padding:1px 5px}.tm-attr a{color:#111}
  .tm-nomap{padding:40px;text-align:center;font:700 13px Lato,sans-serif;color:#111}
  .tm-pop{position:absolute;z-index:700;background:#fff;border:2px solid #111;padding:8px 10px;box-shadow:0 4px 14px rgba(0,0,0,.25);font:700 12.5px Lato,sans-serif;color:#111;min-width:200px}
  .tm-pop .tm-pr{display:flex;gap:6px;align-items:center;margin:4px 0}.tm-pop input{width:70px;font:inherit;border:1.5px solid #c9c0b0;padding:3px 5px}.tm-pop textarea{width:220px;font:inherit;border:1.5px solid #c9c0b0;padding:4px 6px;resize:vertical}.tm-pop a{color:#bd5103}
  .tm-side{background:#fff;border:1px solid #d9d2c4;padding:12px 12px 14px;max-height:min(68vh,640px);overflow:auto}
  .tm-h{font:900 10.5px Lato,sans-serif;letter-spacing:.08em;color:#111;display:flex;align-items:center;margin-bottom:6px}.tm-h a{margin-left:auto;letter-spacing:0;font-size:12px;color:#bd5103;cursor:pointer}
  .tm-empty{font:12.5px Lato,sans-serif;color:#111;padding:4px 0 8px}.tm-empty a{color:#bd5103;cursor:pointer}
  .tm-row{border-top:1px solid #e6dfd2;padding:8px 0}.tm-row.on{background:#fdf3ea;box-shadow:inset 3px 0 0 #bd5103;padding-left:6px}
  .tm-r1{display:flex;align-items:flex-start;gap:8px}.tm-r2{display:flex;gap:6px;align-items:center;margin-top:5px}.tm-r3{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;align-items:center}
  .tm-pick{cursor:pointer;flex:none;display:inline-flex;gap:2px}.tm-names{flex:1;display:flex;flex-direction:column;gap:3px;min-width:0}
  .tm-nm{font:900 13px Lato,sans-serif;color:#111;border:1px solid transparent;padding:2px 4px;width:100%;box-sizing:border-box;background:transparent}.tm-nm:hover:not(:disabled),.tm-nm:focus{border-color:#c9c0b0;background:#fff}
  .tm-rm{display:flex;align-items:center;gap:6px;font:12px Lato,sans-serif;color:#111}.tm-rm b{width:16px;text-align:right}.tm-rm input{flex:1;min-width:0;font:12.5px Lato,sans-serif;color:#111;border:1px solid transparent;padding:2px 4px;background:transparent}.tm-rm input:hover:not(:disabled),.tm-rm input:focus{border-color:#c9c0b0;background:#fff}
  .tm-ad{flex:1;min-width:0;font:12.5px Lato,sans-serif;color:#111;border:1px solid #d9d2c4;padding:4px 6px;background:#fff}
  .tm-role{font:700 11px Lato,sans-serif;color:#111;background:#fff;border:1px solid #c9c0b0;padding:2px 7px 2px 4px;display:inline-flex;align-items:center;gap:4px;cursor:pointer}.tm-role.on{background:#111;color:#fff;border-color:#111}.tm-role.on svg rect,.tm-role.on svg circle{stroke:#fff}
  .tm-role:disabled{cursor:default}.tm-go{font:700 11.5px Lato,sans-serif;color:#bd5103;margin-left:auto;white-space:nowrap}
  .tm-put{padding:4px 9px;font-size:11.5px;white-space:nowrap}.tm-put.on{background:#111;color:#fff}
  .tm-hits{border:1.5px solid #111;background:#fff;margin-top:4px;display:flex;flex-direction:column}.tm-hits button{border:0;border-bottom:1px solid #e6dfd2;background:#fff;text-align:left;font:12.5px Lato,sans-serif;color:#111;padding:6px 8px;cursor:pointer}.tm-hits button:hover{background:#fdf3ea}.tm-hits a{font:700 11.5px Lato,sans-serif;color:#bd5103;padding:5px 8px;cursor:pointer}.tm-hm{font:12.5px Lato,sans-serif;color:#111;padding:6px 8px}
  .tm-x{border:0;background:none;font:700 18px Lato,sans-serif;color:#111;cursor:pointer;line-height:1;padding:0 2px}
  @media (max-width:700px){.wrap.tm-on{grid-template-columns:0 1fr auto}.wrap.tm-on .side{overflow:hidden;border:0;padding:0}.wrap.tm-on .main{padding:12px 10px 40px}.tv-top h1{font-size:24px}}
  @media (max-width:900px){.tm-wrap{grid-template-columns:1fr}.tm-host{height:58vh;min-height:300px}.tm-side{max-height:none}.tm-bar .sp{margin-left:0}}`;
  function addCss(){if(document.getElementById('tmCss'))return;
    {const x=document.createElement('style');x.textContent='.tm-fact{display:block;padding:5px 0;font-size:13px;color:#111;border:0!important;background:none!important}.tm-fact .ggo{text-align:left}span.tm-role.on{cursor:default}';document.head.appendChild(x)}const s=document.createElement('style');s.id='tmCss';s.textContent=css;document.head.appendChild(s)}

  // on a phone the map gets the whole width (the side list folds away while the map is open)
  {const _r=render;render=function(){_r();const w=document.querySelector('.wrap');if(w)w.classList.toggle('tm-on',typeof PROD!=='undefined'&&!!PROD&&window.GroveBoard&&GroveBoard.tool()==='call'&&page==='Travel')}}
  if(window.GroveGo&&GroveGo.view)GroveGo.view('call','tmap',()=>({tab}),o=>{({tab=tab}=o)});
  window.GroveTMap={keyPin,
    // K70: ⌘+ ⌘− zoom the map, Space held lets a drag move it even over a pin
    zoomBy(d){if(!map)return false;d>0?map.zoomIn(.5):map.zoomOut(.5);return true},on:()=>!!map&&!!host&&document.contains(host)&&host.getClientRects().length>0,host:()=>host,
    tab:()=>tab,setTab,pageHTML(d){addCss();return pageHTML(d)},mount,model,lunch,dropHomes,printHTML,prefetch,sizeFor,docHTML,SIZES,
    base(b){mut(R=>{R.base=b});const R=rec(day);setBase(R);toolbar()},
    tool(t){tool=tool===t?null:t;lineA=null;closePop();toolbar();draw()},
    fit(){const M=model(day);showView(fitAll(M));if(ed()){setTimeout(()=>{const R=rec(day);R.view=frameView();put(day,R)},120)}},
    size(s){mut(R=>{R.size=s});setTimeout(()=>{const R=rec(day);showView(R.view||fitAll(model(day)));mount.sz=sizeOf(model(day));toolbar()},20)},
    pick(k){sel=sel===k?null:k;const M=model(day);const it=M.pins.find(p=>p.key===k)||M.places.find(p=>p.key===k);if(sel&&it&&it.ll&&map){const b=frameRect();const q=map.latLngToContainerPoint([it.ll.la,it.ll.lo]);if(q.x<b.x||q.x>b.x+b.w||q.y<b.y||q.y>b.y+b.h)map.panTo([it.ll.la,it.ll.lo])}draw();side()},
    name(set,v){mut(R=>{const t=String(v||'').trim();if(t&&t!==shortName(set))R.nm['set:'+set]=t;else delete R.nm['set:'+set]})},
    pname(k,v){mut(R=>{const t=String(v||'').trim();if(t)R.nm['pin:'+k]=t;else delete R.nm['pin:'+k]})},
    addr(k,v){const t=String(v||'').trim();mut(R=>{R.addr[k]=t});find(k,t)},
    role(r,k){mut(R=>{R.roles[r]=R.roles[r]===k?'':k})},
    pickup(id){mut(R=>{R.pick=id})},
    put(k){tool=tool==='put:'+k?null:'put:'+k;side();toolbar();draw()},
    addPlace(k){const id='p'+Date.now().toString(36);mut(R=>{R.places.push({id,ty:[TYPE[k]?k:'park'],name:'',addr:''})});setTimeout(()=>{const i=document.querySelector(`.tm-side [data-row="pl:${id}"] .tm-nm`);if(i)i.focus()},60)},
    pset(id,k,v){const t=String(v||'').trim();mut(R=>{const p=R.places.find(x=>x.id===id);if(!p)return;p[k]=t;if(k==='addr')delete p.auto});if(k==='addr')find('pl:'+id,t)},
    hit(i){pickHit(i)},hitsOff(){hits=null;side()},
    ptype(id,t){mut(R=>{const p=R.places.find(x=>x.id===id);if(!p)return;p.ty=p.ty||[];p.ty=p.ty.includes(t)?p.ty.filter(x=>x!==t):p.ty.concat(t)})},
    pdel(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Remove?';btn.style.fontSize='11.5px';return}mut(R=>{R.places=R.places.filter(x=>x.id!==id);for(const r in R.roles)if(R.roles[r]==='pl:'+id)R.roles[r]='';if(R.pick===id)R.pick='';R.lines=R.lines.filter(l=>l.a!=='pl:'+id&&l.b!=='pl:'+id)})},
    print:printMap,
    share(){if(window.GroveTeam&&GroveTeam.shareDoc)GroveTeam.shareDoc(null,'tm|'+day)},
    _st:()=>({day,tool,lineA,sel,map:!!map}),_overlay:overlay,_fitView:fitView};
})();
