/* The Grove · Rules & Requirements › Festivals and Awards (account level) + the festival logic Festival Plan uses.
   Agreed Dec 12 (7:41–7:47 PM) and Dec 13 (1:44–1:50 AM), mock design/festival (f6 rule sheet, f7 library, f8 update card).
   Starter sheets ship in data/festival-rules-2027.json (Arsh's yearly research, the same file for every account).
   MOVED TO THE FILM (P13, fix-1 2.5, Dec 21, Arsh Dhillon): each production keeps ONE layer for its team, in its own records
   (area 'fest'): fsl~<festival id> = the layer below (+ fid), fso~<id> = a festival added in this film. It is edited inside
   the production (Festival Plan › Festivals › Rule Sheets) by producers and the director only; everyone on the film reads
   the same ticks, Yours rows, notes and history. The account page (Home › Rules & Requirements) shows The Grove's shipped
   sheets read-only. The old account layer below is kept only to seed a film ONCE: the first time a producer or director
   opens that festival in the film (or adds it as a target), their account copy becomes the film's copy.
   The old account layer, in users/{uid}/grove:
     fl_<festival id>  {kind:'fl', ck:{<row key>:{at,cy,by:'tick'|'acc'}}, own:[{id,kind,section,value,src,st,who,on,at}],
                        why:{prestige,buyers,press,prizes,perks,sel,pre,fitn,alum}, hist:[{id,d,t}], tg:{<production id>:1},
                        seen:<signature of the shipped rows on her sheet>, snap:[rows as on her sheet], ign:<signature parked>}
     fo_<id>           a festival she added herself {kind:'fo', name, city, country, category, site, sections:[{name}]} (all rows are Yours)
     fl__academy       ticks on the Academy's short-film rules (Awards page)
   FIVE FIELD STATES (agreed): ✓ Checked (her tick, or an accepted update) · Read (the festival's own page; usable for warnings
   at once) · Last year's (the row is from an earlier cycle) · Not posted / Fee hidden (with when to look) · Unconfirmed (third
   party, folded away, never used). Rules she adds are Yours (account only, never overwritten).
   Update from The Grove: when the shipped sheet changes after she has worked on it, a card shows hers beside the new one:
   Accept (counts as her check) · Deny · Ignore · Review source. Sheets she never touched simply take the new rows.
   Suggested fit: one mark per section from checkable facts only — Strong fit / Possible / Stretch / Not eligible (reason),
   or blank (—) naming the rule it waits on. Her own rating replaces it. Odds never change it. */
(function(){
  'use strict';
  const DATA_URL='data/festival-rules-2027.json';
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const T=s=>String(s??'').replace(/\s+/g,' ').trim();
  const p2=n=>String(n).padStart(2,'0');
  const isoD=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
  const today=()=>isoD(new Date());
  const D0=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  const md=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'}):''};
  const mdS=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{month:'short',day:'numeric'}):''};
  const col=()=>window.CFAccount&&CFAccount.collection&&CFAccount.collection('grove');
  const toast2=t=>{if(typeof toast==='function')toast(t)};
  const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')+new URL(u).pathname.replace(/\/$/,'')}catch(x){return u||''}};
  const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)};

  let DATA=null,loading=null,AOV={},AOWN={},loaded=false,PV=null;
  // ---------- whose layer: the open production's (shared, in its records); none on the account page
  const enc=k=>encodeURIComponent(String(k)).replace(/\./g,'%2E');
  let FORCE=null;
  const FH=()=>FORCE===false?null:FORCE||(window.GroveBoard&&GroveBoard.handle&&GroveBoard.handle())||null;
  const FC=new Map();
  function layerOf(h){if(!h)return {ov:{},own:{}};let L=FC.get(h);if(L)return L;
    if(!h._flOn&&h.on){h._flOn=1;h.on(ids=>{if(ids.some(i=>/^fs[lo]~/.test(i)))FC.delete(h)})}
    L={ov:{},own:{}};for(const r of h.all('fsl')){const d=clone(r.d||{});const fid=d.fid;delete d.fid;if(fid)L.ov[fid]=d}
    for(const r of h.all('fso')){const d=clone(r.d||{});const id=d.id;delete d.id;if(id)L.own[id]=d}FC.set(h,L);return L}
  const LY=()=>layerOf(FH());
  // producers (owners) and the director, with edit on the Festival Plan (the agreed gate)
  function ed(){const h=FH();if(!h)return false;if(h.isOwner&&h.isOwner())return true;const lv=h.level?h.level('fest'):'n';const m=h.member&&h.member();return ['e','o'].includes(lv)&&!!m&&/director/i.test(m.r||'')}
  // a festival's sheet first opened (or targeted) in a film by a producer or director: their account copy seeds it, once
  function seed(fid){const h=FH();if(!h||!ed()||!fid)return false;const L=LY();let did=false;
    if(!L.ov[fid]&&AOV[fid]){const o=clone(AOV[fid]);delete o.kind;o.tg={};L.ov[fid]=o;putOv(fid);did=true}
    if(String(fid).startsWith('my-')&&!L.own[fid]&&AOWN[fid]){const o=clone(AOWN[fid]);delete o.kind;L.own[fid]=o;putOwn(fid);did=true}
    return did}
  function putOv(fid){const h=FH();const o=LY().ov[fid];if(!h||!o||!ed())return;h.put('fsl~'+enc(fid),{t:'fsl',ar:'fest',w:['fest'],d:Object.assign(clone(o),{fid})})}
  function putOwn(id){const h=FH();const o=LY().own[id];if(!h||!o||!ed())return;h.put('fso~'+enc(id),{t:'fso',ar:'fest',w:['fest'],d:Object.assign(clone(o),{id})})}
  const CATS=[['elite','Elite'],['renowned','Renowned'],['shorts','Shorts festivals'],['second tier','Second tier'],['special focus','Special focus'],['student','Student'],['regional','Regional'],['not rated','Not Rated']];
  const catName=k=>(CATS.find(c=>c[0]===k)||[k,k||'—'])[1];
  const KINDS=['deadline','fee','runtime','completion','premiere','online','prior festivals','one entry','new cut','student','screener format','exhibition format','subtitles','credit cap','qualifies for','other'];
  const DATED=new Set(['deadline','fee','completion','dates']);
  const cycle=()=>(DATA&&+DATA.cycle)||new Date().getFullYear();
  // the cycle the sheets describe stays current until the calendar passes it (dated fields roll on Jan 1 after it)
  const rolled=()=>new Date().getFullYear()>cycle();
  const nextCall=()=>`When the ${rolled()?new Date().getFullYear():cycle()} call opens`;

  // ---------- loading
  async function load(){if(loaded&&DATA)return true;if(loading)return loading;
    loading=(async()=>{try{if(!DATA){const r=await fetch(DATA_URL);DATA=await r.json()}}catch(x){DATA=DATA||{festivals:[],cycle:new Date().getFullYear()}}
      const c=col();if(c){try{const q=await c.where('kind','in',['fl','fo']).get();AOV={};AOWN={};q.docs.forEach(d=>{const o=d.data();if(o.kind==='fl')AOV[d.id.slice(3)]=o;else AOWN[d.id.slice(3)]=o})}catch(x){}}
      loaded=true;loading=null;return true})();return loading}
  const ready=()=>loaded&&!!DATA;
  const timers={};
  // every change goes to the film's shared record; nothing is written on the account page
  const saveOv=fid=>putOv(fid),saveOwn=id=>putOwn(id);
  const ov=fid=>{const L=LY();return L.ov[fid]||(L.ov[fid]={ck:{},own:[],why:{},hist:[],tg:{}})};
  const shipped=fid=>DATA&&(DATA.festivals||[]).find(f=>f.id===fid)||null;
  const rowKey=r=>hash([r.kind,r.section||'',r.value].join('|'));
  const sigOf=rows=>hash(rows.map(r=>[r.kind,r.section||'',r.value].join('|')).join('¦'));
  // she engaged with a sheet: from now on it keeps her copy, and changes reach her as an update card
  function engage(fid){const s=shipped(fid);const o=ov(fid);if(!s||o.snap)return o;o.snap=clone(s.rows||[]);o.seen=sigOf(s.rows||[]);return o}

  // ---------- one merged sheet
  function rowState(r,o){if(r.yours)return 'yours';const k=o&&o.ck&&o.ck[r.key];const dated=DATED.has(r.kind)&&rolled();
    if(k&&!(dated&&(k.cy||0)<=cycle()))return 'ok';return (r.snapshot==='reference'||dated)?'ref':'read'}
  function sheet(fid){if(!DATA)return null;const s=shipped(fid);const L=LY();const mine=L.own[fid]||(FH()&&ed()&&AOWN[fid]&&!s?AOWN[fid]:null);if(!s&&!mine)return null;const o=L.ov[fid]||{ck:{},own:[],why:{},hist:[],tg:{}};
    const base=s?(o.snap||s.rows||[]):[];
    const rows=base.map(r=>Object.assign(clone(r),{key:rowKey(r)}));
    (o.own||[]).forEach(r=>rows.push(Object.assign({},r,{key:'y'+r.id,yours:true,section:r.section||'All'})));
    rows.forEach(r=>r.state=rowState(r,o));
    const has=k=>rows.some(r=>r.kind===k);
    const gaps=((s&&s.gaps)||[]).filter(g=>!has(g.kind==='fee'?'fee':g.kind)||(g.kind==='fee'&&!rows.some(r=>r.kind==='fee'||(r.kind==='deadline'&&/[$€£]|CHF|CAD|free|no fee/i.test(r.value)))));
    const unconf=((s&&s.notes)||[]).filter(n=>/^unconfirmed/i.test(n)).map(n=>n.replace(/^unconfirmed[:\s—-]*/i,''));
    let upd=null;if(s&&o.snap&&o.seen&&o.seen!==sigOf(s.rows||[])&&o.ign!==sigOf(s.rows||[]))upd=diff(o,s);
    const meta=s?clone(Object.assign({},s,{rows:undefined})):Object.assign({id:fid,status:'active',sections:[],oscar:null,dates:{},why:{},sameCity:[]},clone(mine),{mine:true});
    if(!meta.sections||!meta.sections.length){const S=[...new Set(rows.map(r=>r.section).filter(x=>x&&x!=='All'))];meta.sections=S.map(n=>({name:n}))}
    if((o.own||[]).some(r=>r.chg==='prize'))meta.oscar=Object.assign({},meta.oscar,{qualifies:false});
    return Object.assign(meta,{rows,gaps,unconf,ov:o,upd,ign:!!(s&&o.ign&&o.ign===sigOf(s.rows||[])),targeted:Object.keys(o.tg||{}).length>0})}
  function all(){if(!DATA)return [];return (DATA.festivals||[]).map(f=>f.id).concat([...new Set(Object.keys(LY().own).concat(FH()&&ed()?Object.keys(AOWN):[]))]).map(sheet).filter(Boolean)}
  const nameOf=fid=>{const s=shipped(fid)||LY().own[fid]||AOWN[fid];return s?s.name:''};
  // names long enough to break a line, or two festivals that would read the same
  const NICK={'Palm Springs ShortFest':'Palm Springs','SXSW Film & TV Festival':'SXSW','Quinzaine des Cinéastes':'Quinzaine','International Film Festival Rotterdam':'Rotterdam','Busan International Short Film Festival':'Busan Short','Internationale Kurzfilmtage Winterthur':'Winterthur','National Film Festival for Talented Youth (NFFTY)':'NFFTY','Athens International Film + Video Festival':'Athens','Sehsüchte International Student Film Festival':'Sehsüchte','Palm Springs International Film Festival':'Palm Springs International','San Jose International Short Film Festival':'San Jose Short','Short Shorts Film Festival & Asia':'Short Shorts'};
  const short=n=>NICK[n]||String(n||'').replace(/ (International )?(Short )?Film Festival$| Festival$| International Film Festival$/,'').replace(/^The /,'');

  // ---------- update card: hers vs The Grove's, by kind + section
  function diff(o,s){const mine=o.snap||[],now=s.rows||[];const k=r=>r.kind+'|'+(r.section||'');const keys=[];[...mine,...now].forEach(r=>{if(!keys.includes(k(r)))keys.push(k(r))});
    const L=keys.map(key=>{const m=mine.filter(r=>k(r)===key).map(r=>r.value).join(' · '),n=now.filter(r=>k(r)===key).map(r=>r.value).join(' · ');const [kind,section]=key.split('|');
      return {kind,section,mine:m,now:n,tag:m===n?'Same':!m?'New':!n?'Gone':'Changed'}});
    (o.own||[]).forEach(r=>L.push({kind:r.kind,section:r.section||'All',mine:`Yours: “${r.value}”${r.who?` · confirmed with ${r.who}`:''}${r.on?`, ${mdS(r.on)}`:''}`,now:'',tag:'Kept'}));
    return {rows:L,src:host(s.site||''),at:s.researched===true?(DATA.built||''):(s.researched||DATA.built||'')}}
  function accept(fid){const s=shipped(fid);if(!s)return;const o=ov(fid);const at=today();o.snap=clone(s.rows||[]);o.seen=sigOf(s.rows||[]);delete o.ign;
    (s.rows||[]).forEach(r=>{o.ck[rowKey(r)]={at,cy:cycle(),by:'acc'}});saveOv(fid)}
  function deny(fid){const s=shipped(fid);if(!s)return;const o=ov(fid);o.seen=sigOf(s.rows||[]);delete o.ign;saveOv(fid)}
  function ignore(fid){const s=shipped(fid);if(!s)return;const o=ov(fid);o.ign=sigOf(s.rows||[]);saveOv(fid)}

  // ---------- parsing the rule text (only Read, Checked, Last year's and Yours rows are ever used)
  const USED=r=>['ok','read','ref','yours'].includes(r.state);
  const inSec=(r,sec)=>!sec||!r.section||/^all/i.test(r.section)||T(r.section).toLowerCase()===T(sec).toLowerCase()||T(sec).toLowerCase().includes(T(r.section).toLowerCase())||T(r.section).toLowerCase().includes(T(sec).toLowerCase());
  const rowsOf=(S,kind,sec)=>{const L0=S.rows.filter(r=>r.kind===kind&&USED(r)),chg=L0.filter(r=>r.chg);if(chg.length)return chg.slice(-1).concat(L0.filter(r=>!r.chg));const L=L0;const x=L.filter(r=>sec&&!/^all/i.test(r.section||'')&&inSec(r,sec));if(x.length)return x;const y=L.filter(r=>inSec(r,sec));return y.length?y:L};
  const MON={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,sept:8,oct:9,nov:10,dec:11,january:0,february:1,march:2,april:3,june:5,july:6,august:7,september:8,october:9,november:10,december:11};
  // deadlines: [{label, d (iso), fee, ref}] — the year follows the nearest stated one; later steps never go backwards
  function deadlines(S,sec){const out=[];const RX=/(?:\b([A-Za-z][A-Za-z-]*(?:\s+[A-Za-z-]+)?)\s+)?\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})\b(?:,\s*(20\d\d))?/gi;
    for(const r of rowsOf(S,'deadline',sec)){const pre=(/(20\d\d)\s*(edition|cycle|:)/i.exec(r.value)||[])[1];const toks=[];
      for(const p of r.value.split(/\s*[·;]\s*|\s+\/\s+|,\s+(?=[a-z])/)){const M=[...p.matchAll(RX)];M.forEach((m,i)=>{const before=p.slice(Math.max(0,m.index-14),m.index+(m[1]||'').length+1);
        if(/notification|opens|opened|call\b|from\b/i.test(before)||/notification|opens|opened/i.test(m[1]||''))return;const seg=p.slice(m.index,i+1<M.length?M[i+1].index:p.length);
        const fee=/(\$|€|£|CHF\s?|CAD\s?)\s?(\d+(?:\.\d\d)?)/.exec(seg);
        toks.push({label:T((m[1]||'').replace(/\b(by|through|until|and|deadline|deadlines|edition|cycle|films|music videos|entry form|form|closed|last call|call)\b/gi,'')),mo:MON[m[2].toLowerCase()],da:+m[3],y:m[4]?+m[4]:null,fee:fee?(/^C/.test(fee[1])?fee[1].trim()+' ':fee[1].trim())+fee[2]:/\bfree\b|no fee/i.test(seg)?'Free':''})})}
      let lastY=null;for(let i=toks.length-1;i>=0;i--){if(toks[i].y)lastY=toks[i].y;else if(lastY)toks[i].y=lastY}
      let prev=null;for(const t of toks){if(!t.y)t.y=prev?prev.y:(+pre||cycle());let d=new Date(t.y,t.mo,t.da);if(prev&&d<prev.dd){d=new Date(t.y+1,t.mo,t.da)}t.dd=d;prev=t;
        out.push({label:t.label.replace(/^./,c=>c.toUpperCase()),d:isoD(d),fee:t.fee,ref:r.state==='ref',row:r.key})}}
    const seen=new Set();return out.filter(x=>{const k=x.d;if(seen.has(k))return false;seen.add(k);return true}).sort((x,y)=>x.d.localeCompare(y.d))}
  function notification(S,sec){for(const r of rowsOf(S,'deadline',sec).concat(rowsOf(S,'other',sec))){const m=/notification\s+(?:about\s+)?(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})(?:,\s*(20\d\d))?/i.exec(r.value);
      if(m){const y=+m[3]||cycle();return {d:isoD(new Date(y,MON[m[1].toLowerCase()],+m[2])),ref:r.state==='ref',about:/notification\s+about/i.test(m[0])}}
      // only a part of the month is known: "notification in early July 2026"
      const q=/notification\s+in\s+(?:(early|mid|late)[\s-]+)?(January|February|March|April|May|June|July|August|September|October|November|December)(?:\s+(20\d\d))?/i.exec(r.value);
      if(q){const p=(q[1]||'').toLowerCase();return {d:isoD(new Date(+q[3]||cycle(),MON[q[2].toLowerCase()],p==='early'?1:p==='late'?25:15)),ref:r.state==='ref',lab:(p?p[0].toUpperCase()+p.slice(1)+(p==='mid'?'-':' '):'')+q[2]}}}return null}
  // when a festival's call opens, as its deadline row says it
  function opens(S,sec){for(const r of rowsOf(S,'deadline',sec)){const m=/\bopen(?:s|ed)\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})\b(?:,\s*(20\d\d))?/i.exec(r.value);if(m)return {mo:MON[m[1].toLowerCase()],da:+m[2],y:+m[3]||0}}return null}
  // a fee that depends on the film's length or on its section, or that rises on a date (Telluride, Quinzaine)
  function feeFor(S,sec,rt,d){const own=S.rows.filter(r=>r.kind==='fee'&&USED(r)&&sec&&!/^all/i.test(r.section||'')&&T(r.section).toLowerCase()===T(sec).toLowerCase())[0];const C='(\\$|€|£|CHF\\s?|CAD\\s?)(\\d+)';
    if(own){const m=new RegExp(C).exec(own.value);if(m)return m[1]+m[2]}
    const r=rowsOf(S,'fee',sec)[0];if(!r)return '';const min=rt?rt/60:0;
    const A=new RegExp('(\\d+) minutes or less '+C).exec(r.value);if(A&&min){if(min<=+A[1])return A[2]+A[3];for(const m of r.value.matchAll(new RegExp('(\\d+) to (\\d+) minutes '+C,'g')))if(min<+m[2]+1)return m[3]+m[4]}
    const u=/(\d+)% more from (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d+)/i.exec(r.value),b=new RegExp(C+' short').exec(r.value);
    if(u&&b&&d){const x=D0(d);if(x&&(x.getMonth()>MON[u[2].toLowerCase()]||x.getMonth()===MON[u[2].toLowerCase()]&&x.getDate()>=+u[3]))return b[1]+Math.round(+b[2]*(1+ +u[1]/100)*100)/100}return ''}
  // the regional premiere a rule names, even when it asks for none ("California premieres are recognized")
  function regionOf(S,sec){for(const r of rowsOf(S,'premiere',sec))for(const [re,o] of REG)if(new RegExp(re.source+'[^.;]*premiere','i').test(r.value))return o;return null}
  // runtime caps in seconds: {cap (the section's own), max (the most any category allows), under (strict), none (no cap)}
  function runtime(S,sec){const L=rowsOf(S,'runtime',sec);if(!L.length)return null;const r=L[0];const v=r.value;if(/no maximum|any length|no limit\b/i.test(v)&&!/\d/.test(v.replace(/no limit.*/i,'')))return {none:true,row:r};
    const nums=[...v.matchAll(/(\d+)(?::(\d\d))?\s*(?:–\s*\d+\s*)?(?:minutes?|min\b|’)/gi)].map(m=>+m[1]*60+(+m[2]||0));const n2=[...v.matchAll(/\b(\d+)\s*(?:minutes?|min)\b/gi)].map(m=>+m[1]*60);
    const all=nums.concat(n2).filter(Boolean);if(!all.length)return null;const first=all[0];const under=/^\s*(under|less than)\b/i.test(v);return {cap:first,max:Math.max(...all),under,row:r}}
  // premiere: level the festival asks for (hard) or prefers (soft)
  const LV=[['world','World'],['international','International'],['european','European'],['north american','North American'],['u\\.?s\\.?|american','U.S.']];
  const REG=[[/new york state/i,{st:'NY',n:'New York State'}],[/\b(new york|ny|nyc)\b/i,{city:['New York','Brooklyn'],n:'New York'}],[/los angeles|\bla\b|l\.a\./i,{city:['Los Angeles'],n:'Los Angeles'}],[/new mexico/i,{st:'NM',n:'New Mexico'}],[/oklahoma/i,{st:'OK',n:'Oklahoma'}],[/st\.? louis/i,{city:['St. Louis'],n:'St. Louis'}],[/bay area/i,{city:['San Francisco','San Jose','Oakland','Berkeley','Mill Valley','San Rafael','Palo Alto'],n:'Bay Area'}],[/calgary/i,{city:['Calgary'],n:'Calgary'}],[/qu[eé]bec/i,{city:['Montreal','Montréal','Saguenay','Quebec','Québec'],n:'Quebec'}],[/chicago/i,{city:['Chicago'],n:'Chicago'}],[/philadelphia/i,{city:['Philadelphia'],n:'Philadelphia'}],[/montreal/i,{city:['Montreal'],n:'Montreal'}],[/western washington|pacific northwest/i,{st:'WA',n:'Western Washington'}],
    [/florida/i,{st:'FL',n:'Florida'}],[/tennessee/i,{st:'TN',n:'Tennessee'}],[/california/i,{st:'CA',n:'California'}],[/texas/i,{st:'TX',n:'Texas'}],[/indiana/i,{st:'IN',n:'Indiana'}],[/\buk\b|british/i,{co:['UK'],n:'UK'}],[/irish|ireland|cork/i,{co:['Ireland'],n:'Irish'}],[/swiss/i,{co:['Switzerland'],n:'Swiss'}],[/spanish/i,{co:['Spain'],n:'Spanish'}],[/german/i,{co:['Germany'],n:'German'}],[/canadian/i,{co:['Canada'],n:'Canadian'}],[/dutch/i,{co:['Netherlands'],n:'Dutch'}],[/portuguese/i,{co:['Portugal'],n:'Portuguese'}],[/japan/i,{co:['Japan'],n:'Japan'}],[/korean/i,{co:['South Korea'],n:'Korean'}],[/australian/i,{co:['Australia'],n:'Australian'}],[/estonian/i,{co:['Estonia'],n:'Estonian'}]];
  function premiere(S,sec){const L=rowsOf(S,'premiere',sec);if(!L.length)return null;const r=L[0];const v=r.value;
    if(/no premiere|not required|none required|premiere not required|no .*premiere restrictions|no premiere rule/i.test(v))return {none:true,row:r};
    const soft=/prefer|priorit|emphasi|weighed|typically|preference|interested in/i.test(v)&&!/required|must/i.test(v);
    let lvl=null;const low=v.toLowerCase();
    const ors=/(world|international|european|north american)\s+or\s+(international|european|north american|u\.?s\.?)/i.exec(v);
    if(ors){lvl=ors[2].replace(/u\.?s\.?/i,'U.S.');lvl=lvl.charAt(0).toUpperCase()+lvl.slice(1)}
    else for(const [k,n] of LV)if(new RegExp('\\b('+k+')\\s+premiere','i').test(v)){lvl=n;break}
    if(!lvl&&/never shown publicly in any form|world premiere/i.test(low))lvl='World';
    let reg=null;if(!lvl||/at least an? |must be an? |required|only/i.test(v)){for(const [re,o] of REG)if(re.test(v.replace(/premieres?(status)?/gi,''))&&new RegExp(re.source+'[^.;]*premiere','i').test(v)){reg=o;lvl=lvl||o.n;break}}
    if(/must not (have )?screen(ed)? at any (german|.*) festival/i.test(v)){reg={co:['Germany']};lvl='German'}
    if(/not shown in nyc in the 30 days/i.test(v)){reg={city:['New York','Brooklyn'],days:30};lvl='New York'}
    if(!lvl)return {unk:true,row:r};return {lvl,reg,soft,row:r}}
  function online(S,sec){const L=rowsOf(S,'online',sec);if(!L.length)return null;const r=L[0];const v=r.value;
    if(/(eligible|accepts films already online|may be available online|may stay online|no distribution restrictions|is fine|online films are eligible)/i.test(v)&&!/ineligible|not eligible/i.test(v))return {ok:true,row:r};
    if(/(not available|never shown|not publicly|not uploaded|ineligible|disqualif|not eligible|should not be online|excluded|aren’t (widely distributed )?online)/i.test(v))return {no:true,soft:/should|prefer|strongly/i.test(v),row:r};return {unk:true,row:r}}
  function completion(S,sec,fest0){const L=rowsOf(S,'completion',sec);if(!L.length)return null;const r=L[0];const v=r.value;
    let m=/(?:after|on or after|on\/after|or later)\s+(?:(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)[a-z]*\.?\s*(\d{1,2})?,?\s*)?(20\d\d)/i.exec(v)||/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2}),?\s+(20\d\d)\s+or later/i.exec(v);
    if(m){const d=new Date(+m[3],m[1]?MON[m[1].toLowerCase()]:0,m[2]?+m[2]:1);return {min:isoD(d),row:r}}
    m=/within (?:the )?(\d+) months/i.exec(v);if(m&&fest0){const d=D0(fest0);d.setMonth(d.getMonth()-(+m[1]));return {min:isoD(d),row:r}}
    m=/within the last (\w+) years/i.exec(v);if(m){const n={two:2,three:3,four:4}[m[1]]||+m[1]||3;const d=new Date();d.setFullYear(d.getFullYear()-n);return {min:isoD(d),row:r}}
    m=/(?:completed|production year)\s+(?:in\s+)?(20\d\d)/i.exec(v);if(m)return {min:m[1]+'-01-01',row:r};return null}
  const STUDENT_SEC=/student|cinef|étude|etude|school|university|college/i;
  const LOCAL_SEC=[[/high school|teen|grades|children|kuki|young audiences|youth/i,'young filmmakers or audiences'],[/\bnational competition/i,'films from the festival’s own country'],[/german (competition|\/)/i,'German productions'],[/canadian/i,'Canadian films'],[/australian/i,'Australian films'],[/irish/i,'Irish films'],[/austrian/i,'Austrian films'],[/indiana/i,'Indiana filmmakers'],[/colorado local/i,'Colorado filmmakers'],[/hudson valley/i,'Hudson Valley filmmakers'],[/city & state/i,'Illinois filmmakers'],[/emerging filmmakers/i,'New Jersey students in grades 6–12'],[/uk (&|and) ireland/i,'UK and Ireland films'],[/nyu students/i,'NYU students'],[/texas/i,'Texas films'],[/oklahoma/i,'Oklahoma films'],[/new mexico/i,'New Mexico films'],[/new hampshire/i,'New Hampshire films'],[/^ohio/i,'Ohio students'],[/made in hawai/i,'films made in Hawai‘i'],[/alberta/i,'Alberta films'],[/yorkshire/i,'Yorkshire films'],[/british/i,'British films'],[/portuguese|take one/i,'Portuguese films'],[/korean/i,'Korean films'],[/swiss/i,'Swiss films'],[/danish/i,'Danish films'],[/japan competition/i,'Japanese films'],[/asia international/i,'films from Asia'],[/flickerup|curtinhas|family programmes/i,'young filmmakers or audiences'],[/rpc[ée]/i,'Canadian films']];
  const COUNTRY_OK={'films from the festival’s own country':(S,F)=>F.country&&S.country&&low(F.country).includes(low(S.country)),'NYU students':(S,F)=>F.school==='NYU','UK and Ireland films':(S,F)=>/uk|united kingdom|ireland/i.test(F.country||''),'Canadian films':(S,F)=>/canada/i.test(F.country||''),'German productions':(S,F)=>/germany/i.test(F.country||''),'Australian films':(S,F)=>/australia/i.test(F.country||''),
    'British films':(S,F)=>/\buk\b|united kingdom|britain/i.test(F.country||''),'Portuguese films':(S,F)=>/portugal/i.test(F.country||''),'Korean films':(S,F)=>/korea/i.test(F.country||''),'Swiss films':(S,F)=>/switzerland/i.test(F.country||''),'Danish films':(S,F)=>/denmark/i.test(F.country||''),'Japanese films':(S,F)=>/japan/i.test(F.country||''),
    'films from Asia':(S,F)=>/japan|korea|china|taiwan|hong kong|india|thailand|vietnam|philippines|indonesia|malaysia|singapore|iran|israel|turkey|pakistan|bangladesh|nepal|sri lanka|kazakhstan/i.test(F.country||''),
    'Texas films':inSt('TX'),'Oklahoma films':inSt('OK'),'New Mexico films':inSt('NM'),'New Hampshire films':inSt('NH'),'Ohio students':inSt('OH'),'films made in Hawai‘i':inSt('HI')};
  // a home-state section fits when the film’s city is in that state
  function inSt(st){return (S,F)=>new RegExp(',\\s*'+st+'\\b').test(F.city||'')}
  function low(s){return String(s||'').toLowerCase()}

  // ---------- suggested fit (checkable facts only). F = film {rt (sec), done (iso), student, focus:[], country, lang, genre, school}
  function fit(fid,sec,F,ctx){const S=sheet(fid);if(!S)return {mark:'wait',why:['No rule sheet'],wait:'a rule sheet'};F=F||{};ctx=ctx||{};const why=[],out=k=>Object.assign({mark:k,why},k==='wait'?{wait:why[0]}:{});
    if(S.status==='dormant')return Object.assign(out('no'),{why:['Paused this cycle']});
    if(S.status==='no-shorts')return Object.assign(out('no'),{why:['Shows no shorts'+(S.goTo?` · shorts go to ${short(nameOf(S.goTo))}`:'')]});
    const sn=sec||'';
    if(STUDENT_SEC.test(sn)&&!F.student)return Object.assign(out('no'),{why:['A student section and this film isn’t marked a student film']});
    for(const [re,who] of LOCAL_SEC)if(re.test(sn)&&!(COUNTRY_OK[who]&&COUNTRY_OK[who](S,F)))return Object.assign(out('no'),{why:[`This section is for ${who}`]});
    if(/open (submission|call)[^.]*(uk|ireland)[^.]*only|uk\/ireland-only/i.test(S.rows.map(r=>r.value).join(' '))&&!/uk|ireland/i.test(F.country||''))return Object.assign(out('no'),{why:['Open call is for UK and Ireland films']});
    const rt=runtime(S,sec);
    if(rt&&!rt.none&&F.rt){if(F.rt>rt.max||(rt.under&&F.rt>=rt.max))return Object.assign(out('no'),{why:[`Runs ${mmss(F.rt)} · the cap is ${Math.round(rt.max/60)} min`]});
      if(F.rt>rt.cap)why.push(`Over the ${Math.round(rt.cap/60)}-min cap for the main category`)}
    const cp=completion(S,sec,ctx.fs);if(cp&&F.done&&F.done<cp.min)return Object.assign(out('no'),{why:[`Must be completed after ${md(cp.min)}`]});
    // what the mark needs: runtime and premiere posted (blank until then, naming what it waits on)
    const pr=premiere(S,sec);const gapK=new Set(S.gaps.filter(g=>g.state==='not-read').map(g=>g.kind));
    if(!rt){return {mark:'wait',why:['Waiting on the runtime rule'],wait:'the runtime rule'}}
    if(!pr&&gapK.has('premiere')&&['elite','shorts'].includes(S.category))return {mark:'wait',why:['Waiting on the premiere rule'],wait:'the premiere rule'};
    if(pr&&!pr.none&&!pr.soft&&ctx.spent&&ctx.spent.length)return Object.assign(out('no'),{why:[`Premiere already spent: ${ctx.spent[0]}`]});
    // strength: focus match, student, award route, city, goal
    const txt=low(S.rows.filter(USED).map(r=>r.value).join(' ')+' '+(S.category||'')+' '+S.name+' '+sn);
    const focus=(F.focus||[]).map(low).filter(Boolean);
    const fm=focus.find(f=>f.split(/\s+/).filter(w=>w.length>3).some(w=>txt.includes(w.replace(/s$/,''))));
    const goal=ctx.goal||'';
    let mark='possible';
    if(S.category==='special focus'){if(fm){mark='strong';why.push(`Focus match · ${fm}`)}else{mark='stretch';why.push('Special-focus festival · no focus tag on this film matches')}}
    else if(S.group==='genre'){if(F.genre&&txt.includes(low(F.genre)))mark='strong';else{mark='stretch';why.push('Genre festival')}}
    else if(S.category==='student'&&F.student){mark='strong';why.push('Student film in a student festival')}
    else if(S.category==='elite'){mark='possible';why.push('Elite festival')}
    else if(goal==='awards'&&S.oscar&&S.oscar.qualifies){mark='strong';why.push('Oscar-qualifying · matches the plan’s goal')}
    else if(goal==='local'&&ctx.city&&low(S.city).includes(low(ctx.city))){mark='strong';why.push('In the film’s home city')}
    else if(S.oscar&&S.oscar.qualifies)why.push('Oscar-qualifying');
    if(pr&&pr.unk)why.push('Premiere rule needs reading');
    return {mark,why}}
  const mmss=s=>s==null?'':`${Math.floor(s/60)}:${p2(Math.round(s%60))}`;
  const FIT={strong:['Strong fit','fl-fit s'],possible:['Possible','fl-fit p'],stretch:['Stretch','fl-fit t'],no:['Not eligible','fl-fit n'],wait:['—','fl-fit w']};
  const fitChip=f=>`<span class="${FIT[f.mark][1]}">${FIT[f.mark][0]}</span>`;

  // ---------- states as chips
  const ST={ok:['✓ Checked','ok'],read:['Read','rd'],ref:['Last year’s','ref'],np:['Not posted','np'],fh:['Fee hidden','np'],fp:['Fee partly posted','np'],un:['Unconfirmed','un'],yours:['Yours','yo'],dorm:['Dormant','np'],ns:['No shorts','np'],upd:['Update','up']};
  const chip=k=>`<span class="fl-s ${ST[k][1]}">${ST[k][0]}</span>`;
  const gapState=g=>g.state==='hidden-while-closed'?'fh':g.state==='partial'?'fp':'np';
  function sheetState(S){if(S.status==='dormant')return 'dorm';if(S.status==='no-shorts')return 'ns';if(S.upd)return 'upd';if(S.mine)return 'yours';
    const R=S.rows.filter(r=>!r.yours);if(R.length&&R.every(r=>r.state==='ok'))return 'ok';if(R.some(r=>r.state==='ref'))return 'ref';return 'read'}
  function sheetLine(S){if(S.status==='dormant')return (S.notes||[]).find(n=>/paus|dormant|replaced/i.test(n))||'Paused this cycle';if(S.status==='no-shorts')return `Shorts go to ${nameOf(S.goTo)||'another festival'}`;
    if(S.upd)return `${S.upd.rows.filter(r=>r.tag!=='Same'&&r.tag!=='Kept').length} changes from The Grove`;
    const ref=S.rows.filter(r=>r.state==='ref').length,np=S.gaps.length,rd=S.rows.filter(r=>r.state==='read').length;
    const L=[];if(ref)L.push(`${ref} last year’s`);if(np)L.push(`${np} not posted`);if(!ref&&!np&&rd)L.push(`${rd} rule${rd===1?'':'s'} to check`);return L.join(' · ')||'All checked'}

  // ---------- Industry people (People & Vendors) for contacts, recommended-by and attending
  function industry(){try{return window.GroveHome&&GroveHome.industry?GroveHome.industry():[]}catch(x){return []}}

  // ---------- library page (Home › Rules & Requirements › Festivals)
  let q='',flt='',allSw=false,cur=null,addOpen=false,addR=null,hl=null;
  function counts(L){const tg=L.filter(S=>allSw||S.targeted);const C={upd:L.filter(S=>S.upd).length,
      chk:tg.reduce((n,S)=>n+S.rows.filter(r=>r.state==='read').length,0),ref:L.reduce((n,S)=>n+S.rows.filter(r=>r.state==='ref').length,0),
      npF:tg.reduce((n,S)=>n+S.gaps.filter(g=>g.kind==='fee').length,0),npR:tg.reduce((n,S)=>n+S.gaps.filter(g=>g.kind!=='fee').length,0),dorm:L.filter(S=>S.status!=='active'&&!S.mine).length};return C}
  function listHTML(){const L=all();const C=counts(L);const ql=low(q);
    const card=(k,t,big,sub)=>`<button type="button" class="fl-card${flt===k?' on':''}" onclick="GroveFestLib.flt('${k}')"><span>${t}</span><b>${big}</b><em>${sub}</em></button>`;
    const nm=L.filter(S=>S.upd).slice(0,4).map(S=>short(S.name)).join(' · ');
    let rows=L.filter(S=>!ql||low([S.name,S.city,S.country,catName(S.category),...(S.sections||[]).map(x=>x.name)].join(' ')).includes(ql));
    if(flt==='upd')rows=rows.filter(S=>S.upd);if(flt==='chk')rows=rows.filter(S=>(allSw||S.targeted)&&S.rows.some(r=>r.state==='read'));if(flt==='ref')rows=rows.filter(S=>S.rows.some(r=>r.state==='ref'));
    if(flt==='np')rows=rows.filter(S=>(allSw||S.targeted)&&S.gaps.length);if(flt==='dorm')rows=rows.filter(S=>S.status!=='active'&&!S.mine);
    const order=x=>x.upd?0:x.status!=='active'&&!x.mine?3:x.targeted?1:2;rows.sort((x,y)=>order(x)-order(y)||x.name.localeCompare(y.name));
    const cc=CATS.map(([k,n])=>`${n} ${L.filter(S=>S.category===k).length}`).join(' · ');
    return `<div class="fl"><div class="fl-top"><h1>Festivals</h1><div class="fl-sp"><input type="search" class="fl-in fl-q" aria-label="Search festivals" placeholder="Search festivals, cities, sections" value="${e(q)}" oninput="GroveFestLib.q(this.value)"><button type="button" class="fl-btn o" onclick="GroveFestLib.addOpen()">+ Festival</button></div></div>
      ${addOpen?addHTML():''}
      <div class="fl-cards">${card('upd','Update from The Grove',C.upd,C.upd?e(nm):'Nothing waiting')}${card('chk','Needs your check',`${C.chk} rules`,`Read on the festival’s site, not yet ticked · ${allSw?'all festivals':'festivals you target'}`)}${card('ref','Last year’s',`${C.ref} rules`,'This year’s call not posted yet')}${card('np','Not posted',`${C.npF} fee${C.npF===1?'':'s'} · ${C.npR} rules`,`Shown as “Not posted” wherever they’re used · ${allSw?'all festivals':'festivals you target'}`)}${card('dorm','Dormant',C.dorm,L.filter(S=>S.status!=='active'&&!S.mine).map(S=>short(S.name)).join(' · ')||'None')}</div>
      <div class="fl-sw"><label><input type="checkbox" ${allSw?'checked':''} onchange="GroveFestLib.allSw(this.checked)"> All festivals</label>${flt?`<button type="button" class="fl-lk" onclick="GroveFestLib.flt('')">Show every festival</button>`:''}</div>
      <table class="fl-t fl-lib"><thead><tr><th>Festival</th><th>Category</th><th>City</th><th>Sheet</th><th></th></tr></thead><tbody>${rows.map(S=>{const st=sheetState(S);const it=S.status!=='active'&&!S.mine;
        return `<tr class="fl-r${it?' it':''}" onclick="GroveFestLib.open(${a(S.id)})"><td><b>${e(S.name)}</b>${S.targeted?'<span class="fl-tg">Targeted</span>':''}</td><td>${e(catName(S.category))}</td><td>${e(S.city||'')}</td><td>${chip(st)}</td><td>${e(sheetLine(S))}</td></tr>`}).join('')||`<tr><td colspan="5" class="fl-empty">No festivals match.</td></tr>`}</tbody></table>
      <div class="fl-foot">${cc} · ${L.length} sheets</div></div>`}
  function addHTML(){return `<div class="fl-add"><div class="fl-g4"><label class="fl-f"><span>Festival</span><input class="fl-in" id="flNewN" aria-label="New festival name"></label><label class="fl-f"><span>City</span><input class="fl-in" id="flNewC" aria-label="New festival city"></label>
      <label class="fl-f"><span>Country</span><input class="fl-in" id="flNewK" aria-label="New festival country" value="USA"></label><label class="fl-f"><span>Category</span><select class="fl-in" id="flNewG" aria-label="New festival category">${CATS.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label></div>
      <div class="fl-row"><label class="fl-f" style="flex:1"><span>Festival’s site</span><input class="fl-in" id="flNewS" aria-label="New festival site"></label><button type="button" class="fl-btn o" onclick="GroveFestLib.addFest()">Add festival</button><button type="button" class="fl-btn" onclick="GroveFestLib.addOpen()">Cancel</button></div></div>`}
  function headline(S){const tile=(lab,val,stt,src,extra)=>`<div class="fl-hl ${stt}"><span class="fl-hk">${lab}</span><b>${val}</b>${chip(stt)}${src?`<a class="fl-a" href="${e(src)}" target="_blank" rel="noopener">${e(host(src))}</a>`:`<em>${nextCall()}</em>`}${extra||''}</div>`;
    const g=k=>S.gaps.find(x=>x.kind===k);const r1=k=>S.rows.find(r=>r.kind===k&&USED(r));const T2=[];
    const dt=S.dates||{};T2.push(dt.start?tile('Festival dates',`${mdS(dt.start)}–${mdS(dt.end||dt.start)}, ${(dt.start||'').slice(0,4)}`,rolled()||(dt.end||dt.start)<today()?'ref':'read',dt.src):tile('Festival dates','—','np',''));
    const dl=deadlines(S,'');const nx=dl.find(x=>x.d>=today())||dl[dl.length-1];const dr=nx&&S.rows.find(r=>r.key===nx.row);
    T2.push(nx?tile('Next deadline',`${md(nx.d)}${nx.label?` (${e(nx.label.toLowerCase())})`:''}`,nx.d<today()?'ref':(dr?dr.state:'read'),dr?dr.src:''):tile('Next deadline','—','np',''));
    const fg=g('fee');const fee=dl.filter(x=>x.fee).map(x=>x.fee);T2.push(fee.length?tile('Fee',e(fee.join(' · ')),dr?dr.state:'read',dr&&dr.src):tile('Fee','—',fg?gapState(fg):'np',''));
    for(const [k,l] of [['runtime','Runtime cap'],['premiere','Premiere'],['online','Online']]){const r=r1(k);T2.push(r?(r.yours&&!r.src?`<div class="fl-hl yours"><span class="fl-hk">${l}</span><b>${e(r.value)}</b>${chip('yours')}<em>${r.st==='conf'?`Confirmed with ${e(r.who||'the festival')}${r.on?' · '+e(md(r.on)):''}`:'Your research'}</em></div>`:tile(l,e(r.value),r.state,r.src)):tile(l,'—','np',''))}
    const o=S.oscar;if(o)T2.push(o.qualifies?tile('Oscar',`Qualifies · ${e(o.awards||'')} (${e(o.list||'')} list)`,S.ov.ck['oscar']?'ok':'read',o.src):tile('Oscar','Not on the Academy’s list','read',o.src));
    // BAFTA is its own mark; FilmFreeway popularity is its own fact and never feeds renown
    const b=S.bafta;if(b)T2.push(tile('BAFTA',b.qualifies?`On the ${e(b.list)} qualifying list`:b.qualifies===false?`Not on the ${e(b.list)} list`:'Not confirmed','read',b.src));
    const pp=S.popularity;if(pp)T2.push(tile('FilmFreeway Popularity',`${e(pp.ff)} of its Oscar-qualifying festivals`,'read',pp.src));
    return `<div class="fl-hls${T2.length===9?' n9':''}">${T2.join('')}</div>`}
  function sheetHTML(fid){const S=sheet(fid);if(!S){cur=null;return listHTML()}const o=S.ov;const same=(S.sameCity||[]).map(nameOf).filter(Boolean).map(short);
    const fold=(k,t,cnt,body,open)=>`<details class="fl-g"${open?' open':''}><summary><span class="car">›</span><b>${t}</b><span class="cnt">${cnt}</span></summary>${body}</details>`;
    const yrs=S.rows.filter(r=>r.state==='ref'&&!r.yours).length;
    let h=`<div class="fl"><button type="button" class="fl-back" onclick="GroveFestLib.open(null)">‹ Festivals</button>
      <div class="fl-top"><h1>${e(S.name)}</h1><div class="fl-sp">${S.site?`<a class="fl-btn" href="${e(S.site)}" target="_blank" rel="noopener">Re-read source</a>`:''}${yrs?`<button type="button" class="fl-btn o" onclick="GroveFestLib.copyYear(${a(fid)})">Copy to ${cycle()+(rolled()?1:0)}</button>`:''}</div></div>
      <div class="fl-meta"><b>${e(catName(S.category))}</b><span>${e(S.city||'')}${same.length?` · same city as ${e(same.slice(0,4).join(', '))}`:''}</span>${S.sections.length?`<span>Sections: ${e(S.sections.map(x=>x.name).join(' · '))}</span>`:''}<span class="fl-or">${S.mine?'Added in this film':UI==='film'&&Object.keys(S.ov||{}).length&&S.ov.snap?`This film’s sheet · ${cycle()} cycle`:`Starter sheet from The Grove · ${cycle()} cycle`}</span></div>
      ${S.status!=='active'&&!S.mine?`<div class="fl-warn">${S.status==='dormant'?'Dormant':'No shorts'} · ${e(sheetLine(S))}. Kept out of suggestions and + Target.</div>`:''}
      ${S.upd?updHTML(S):S.ign?`<div class="fl-warn">An update from The Grove is parked. <button type="button" class="fl-lk" onclick="GroveFestLib.unpark(${a(fid)})">Show it</button></div>`:''}
      ${headline(S)}`;
    const R=S.rows.filter(r=>r.kind!=='fee'||r.yours);
    const rowH=r=>`<tr class="fl-r${r.yours?' yo':''}"><td><span class="fl-k">${e(r.kind)}</span>${r.section&&!/^all/i.test(r.section)?`<div class="fl-d">${e(r.section)}</div>`:''}</td><td>${r.yours?`<input class="fl-in" aria-label="Your rule" value="${e(r.value)}" onchange="GroveFestLib.ownSet(${a(fid)},${a(r.id)},'value',this.value)">`:e(r.value)}</td><td>${chip(r.state)}${r.yours&&o.ck[r.key]?chip('ok'):''}</td>
      <td>${r.yours?`<span class="fl-d">${r.st==='conf'?`Confirmed with ${e(r.who||'the festival')}${r.on?' · '+e(md(r.on)):''}`:r.src?`<a class="fl-a" href="${e(r.src)}" target="_blank" rel="noopener">${e(host(r.src))}</a>`:'Your research'}</span>`:`<a class="fl-a" href="${e(r.src)}" target="_blank" rel="noopener">${e(host(r.src))}</a><div class="fl-d">Read ${e(md(r.read))}</div>`}</td>
      <td class="fl-tk">${r.yours?`<button type="button" class="fl-x" aria-label="Remove your rule" onclick="GroveFestLib.ownDel(${a(fid)},${a(r.id)},this)">×</button>`:`<input type="checkbox" aria-label="Checked against the source" ${o.ck[r.key]?'checked':''} onchange="GroveFestLib.tick(${a(fid)},${a(r.key)},this.checked)">`}</td></tr>`;
    const gapH=g=>`<tr class="fl-r gp"><td><span class="fl-k">${e(g.kind)}</span></td><td>—</td><td>${chip(gapState(g))}</td><td><em>${nextCall()}</em></td><td></td></tr>`;
    const addRow=addR===fid?`<tr class="fl-r"><td><select class="fl-in" id="flRK" aria-label="Kind">${KINDS.map(k=>`<option>${k}</option>`).join('')}</select><input class="fl-in" id="flRS" aria-label="Section" placeholder="Section (All)" style="margin-top:4px"></td><td><input class="fl-in" id="flRV" aria-label="Rule" placeholder="The rule as the festival words it"></td>
        <td><select class="fl-in" id="flRT" aria-label="Source type" onchange="document.getElementById('flRW').hidden=this.value!=='conf'"><option value="site">Read on site</option><option value="conf">Confirmed with festival</option></select></td><td><input class="fl-in" id="flRU" aria-label="Source link" placeholder="Link"><span id="flRW" hidden><input class="fl-in" id="flRC" aria-label="Contact" placeholder="Contact" list="flInd"><input class="fl-in" type="date" id="flRD" aria-label="Date confirmed"></span><datalist id="flInd">${industry().map(p=>`<option>${e(p.name)}</option>`).join('')}</datalist></td>
        <td><button type="button" class="fl-btn o" onclick="GroveFestLib.ownAdd(${a(fid)})">Add</button></td></tr>`:`<tr class="fl-r"><td colspan="5"><button type="button" class="fl-lk" onclick="GroveFestLib.ruleOpen(${a(fid)})">+ Rule</button></td></tr>`;
    h+=fold('r','Rules',`${R.length} · ${R.filter(r=>r.state==='ok'||o.ck[r.key]).length} checked`,`<table class="fl-t"><thead><tr><th>Kind</th><th>Rule</th><th>State</th><th>Source</th><th aria-label="Checked">✓</th></tr></thead><tbody>${R.map(rowH).join('')}${S.gaps.filter(g=>g.kind!=='fee').map(gapH).join('')}${addRow}</tbody></table>`,true);
    if(S.unconf.length)h+=fold('u','Unconfirmed',S.unconf.length,`<div class="fl-pad">${S.unconf.map(n=>`<div class="fl-un">${e(n)}</div>`).join('')}<div class="fl-d">Never used for warnings or fit. Add it as a rule once it’s read on the festival’s own pages.</div></div>`,false);
    const W=o.why||{};const wf=(k,l)=>`<label class="fl-f"><span>${l}</span><input class="fl-in" aria-label="${e(l)}" value="${e(W[k]||'')}" onchange="GroveFestLib.why(${a(fid)},'${k}',this.value)"></label>`;
    h+=fold('w','Why go','',`<div class="fl-g3 fl-pad">${wf('prestige','Prestige')}${wf('buyers','Buyers attending')}${wf('press','Press attending')}${wf('prizes','Prizes and type')}${wf('perks','Perks')}${wf('sel','Selection numbers (from the festival)')}${wf('pre','Prescreened by')}${wf('alum','Alumni')}${wf('fitn','Fit notes')}</div>${S.payToPlay?`<div class="fl-pad"><span class="fl-s np">Pay to play</span></div>`:''}`,false);
    const C=industry().filter(p=>(p.fests||[]).some(x=>x===fid||low(x)===low(S.name))||low(p.org||'').includes(low(short(S.name))));
    h+=fold('c','Your contacts',C.length||'—',`<div class="fl-pad">${C.map(p=>`<div class="fl-ct"><b>${e(p.name)}</b><span>${e([p.ik,p.org].filter(Boolean).join(' · '))}</span>${p.champ?'<span class="fl-s ok">Champion</span>':''}${(p.waiv||[]).filter(w=>!w.f||w.f===S.name||w.f===fid).map(w=>`<span class="fl-d">Waiver ${e(w.code||'')}</span>`).join('')}</div>`).join('')||'<div class="fl-d">Add people as Industry in People &amp; Vendors and name this festival.</div>'}</div>`,false);
    h+=fold('h','History',(o.hist||[]).length||'—',`<div class="fl-pad">${(o.hist||[]).map(x=>`<div class="fl-hi"><input type="date" class="fl-in" aria-label="When" value="${e(x.d)}" onchange="GroveFestLib.hist(${a(fid)},${a(x.id)},'d',this.value)"><input class="fl-in" aria-label="What happened" value="${e(x.t)}" onchange="GroveFestLib.hist(${a(fid)},${a(x.id)},'t',this.value)"><button type="button" class="fl-x" aria-label="Remove" onclick="GroveFestLib.histDel(${a(fid)},${a(x.id)},this)">×</button></div>`).join('')}<input class="fl-in" aria-label="Add to your history" placeholder="Add: submitted, selected, attended, met…" onkeydown="if(event.key==='Enter'&&this.value.trim())GroveFestLib.histAdd(${a(fid)},this.value)"></div>`,false);
    return h+'</div>'}
  function updHTML(S){const U=S.upd;return `<div class="fl-upd"><div class="fl-uh"><b>${e(short(S.name))} · update from The Grove</b><span>Read on ${e(U.src)}${U.at?`, ${e(md(U.at))}`:''}</span></div>
      <table class="fl-t"><thead><tr><th>Kind</th><th>On this film’s sheet</th><th>The Grove now has</th><th></th></tr></thead><tbody>${U.rows.map(r=>`<tr class="fl-r"><td><span class="fl-k">${e(r.kind)}</span>${r.section&&!/^all/i.test(r.section)?`<div class="fl-d">${e(r.section)}</div>`:''}</td><td>${e(r.mine||'—')}</td><td class="${r.tag==='New'||r.tag==='Changed'?'fl-nw':''}">${e(r.now||'—')}</td><td>${r.tag==='New'||r.tag==='Changed'?`<span class="fl-s up">${r.tag}</span>`:e(r.tag)}</td></tr>`).join('')}</tbody></table>
      <div class="fl-row"><button type="button" class="fl-btn o" onclick="GroveFestLib.accept(${a(S.id)})">Accept all as checked</button><button type="button" class="fl-btn" onclick="GroveFestLib.deny(${a(S.id)})">Deny</button><button type="button" class="fl-btn" onclick="GroveFestLib.ignore(${a(S.id)})">Ignore</button>${S.site?`<a class="fl-btn" href="${e(S.site)}" target="_blank" rel="noopener">Review source</a>`:''}</div></div>`}
  // ---------- Awards page: the Academy's short-film rules as a sheet she verifies
  function awardsHTML(){const A=(DATA&&DATA.academy)||{};const o=ov('_academy');const R=String(A.rules||'').split(/(?<=[.;])\s+(?=[A-Z])/).map(T).filter(Boolean);
    const qual=all().filter(S=>S.oscar&&S.oscar.qualifies);
    return `<div class="fl"><div class="fl-top"><h1>Awards</h1></div><div class="fl-meta"><b>Academy Awards · short films</b><span>${e(A.list||'')}</span><span>Wins ${e(A.window||'')}</span><span class="fl-or">Updated ${e(md(A.updated))}</span></div>
      ${A.note?`<div class="fl-warn">${e(A.note)}</div>`:''}
      <table class="fl-t"><thead><tr><th>Rule</th><th>State</th><th>Source</th><th aria-label="Checked">✓</th></tr></thead><tbody>${R.map((t,i)=>{const k='ar'+hash(t);const ok=!!(o.ck||{})[k];return `<tr class="fl-r"><td>${e(t)}</td><td>${chip(ok?'ok':'read')}</td><td><a class="fl-a" href="${e(A.src)}" target="_blank" rel="noopener">${e(host(A.src))}</a><div class="fl-d">Read ${e(md(A.read))}</div></td><td class="fl-tk"><input type="checkbox" aria-label="Checked against the source" ${ok?'checked':''} onchange="GroveFestLib.tick('_academy',${a(k)},this.checked)"></td></tr>`}).join('')}</tbody></table>
      <details class="fl-g"><summary><span class="car">›</span><b>Qualifying festivals on the list</b><span class="cnt">${qual.length}</span></summary><table class="fl-t"><tbody>${qual.map(S=>`<tr class="fl-r" onclick="GroveFestLib.open(${a(S.id)});GroveFestLib.seg&&GroveFestLib.seg('Festivals')"><td><b>${e(S.name)}</b></td><td>${e(S.oscar.awards||'')}</td><td>${S.oscar.recheck?`<span class="fl-s ref">Re-check on the ${e(S.oscar.recheck)}</span>`:''}</td></tr>`).join('')}</tbody></table></details></div>`}

  // ---------- page plumbing (Home calls render(el, seg))
  let EL=null,SEG='Festivals';
  // the account page: The Grove's shipped sheets, read-only (no production's layer is read or written here)
  let UI='acct';
  async function render(el,seg){if(UI!=='acct'){UI='acct';cur=null;flt='';addOpen=false;addR=null}EL=el||EL;SEG=seg||SEG;if(!EL)return;addCss();if(!ready()){EL.innerHTML='<div class="fl"><div class="fl-empty">Loading festivals…</div></div>';await load();if(!EL.isConnected)return}
    const keep=document.activeElement&&EL.contains(document.activeElement)&&document.activeElement.classList.contains('fl-q')?document.activeElement.selectionStart:null;
    const run=fn=>{const F0=FORCE;FORCE=false;try{return fn()}finally{FORCE=F0}};
    EL.innerHTML=run(()=>SEG==='Awards'?awardsHTML():cur?sheetHTML(cur):listHTML());lockRO(EL);
    if(keep!=null){const i=EL.querySelector('.fl-q');if(i){i.focus();try{i.setSelectionRange(keep,keep)}catch(x){}}}}
  // inside a production (Festival Plan › Festivals): the film's own sheets; Festival Plan draws this into its page
  let FSEG='Festivals';
  function filmHTML(seg){if(UI!=='film'){UI='film';cur=null;flt='';addOpen=false;addR=null}if(seg)FSEG=seg;addCss();if(!ready())return '<div class="fl"><div class="fl-empty">Loading festivals…</div></div>';
    return FSEG==='Awards'?awardsHTML():cur?sheetHTML(cur):listHTML()}
  // what only producers and the director may change: shown, but not editable, for everyone else (and always on the account page)
  const EDFN=/GroveFestLib\.(addOpen|addFest|ruleOpen|ownAdd|ownDel|histDel|histAdd|copyYear|accept|deny|ignore|unpark)\b/;
  function lockRO(root){if(!root||(UI==='film'&&ed()))return;root.querySelectorAll('.fl input:not(.fl-q):not([type=checkbox][onchange*="allSw"]),.fl select,.fl textarea').forEach(x=>{x.disabled=true});
    root.querySelectorAll('.fl button[onclick],.fl tr[onclick]').forEach(b=>{if(EDFN.test(b.getAttribute('onclick')||''))b.remove()});
    root.querySelectorAll('.fl input[aria-label="Add to your history"],.fl input[aria-label="Add to the history"]').forEach(x=>x.remove())}
  const rr=()=>{if(UI==='film'){if(window.GroveFest&&GroveFest.redraw)GroveFest.redraw()}else render()};
  let sure=null;const conf=b=>{const k=b&&b.getAttribute('onclick');if(sure&&sure===k){sure=null;return true}sure=k;if(b){b.textContent='Sure?';b.classList.add('sure')}setTimeout(()=>{if(sure===k)sure=null},4000);return false};

  const css=`
  .fl{font:13.5px Lato,sans-serif;color:#111;display:flex;flex-direction:column;gap:14px;min-width:0}
  .fl-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.fl-top h1{font:600 34px/1.1 "EB Garamond",serif;margin:0}.fl-sp{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .fl-in{font:inherit;font-size:13px;border:1.5px solid #ddd6c9;padding:5px 7px;background:#fff;color:#111;border-radius:0;min-width:0;box-sizing:border-box;width:100%}.fl-in:focus{outline:0;border-color:#bd5103}.fl-q{width:300px}
  .fl-btn{display:inline-flex;align-items:center;border:1.5px solid #111;background:#fff;color:#111;font:900 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;text-decoration:none;white-space:nowrap}.fl-btn.o{background:#bd5103;border-color:#bd5103;color:#fff}.fl-btn:hover{filter:brightness(.95)}
  .fl-lk{border:0;background:none;font:900 12.5px Lato,sans-serif;color:#bd5103;cursor:pointer;padding:2px 0}.fl-x{border:0;background:none;font:900 16px Lato,sans-serif;color:#111;cursor:pointer;padding:0 4px}.fl-x.sure,.fl-btn.sure{color:#b00012}
  .fl-cards{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}.fl-card{display:flex;flex-direction:column;gap:3px;text-align:left;border:1.5px solid #111;background:#fff;padding:10px 12px;cursor:pointer;font:inherit;color:#111}
  .fl-card span{font-weight:900;font-size:12.5px}.fl-card b{font:600 22px "EB Garamond",serif}.fl-card em{font-style:normal;font-size:12px}.fl-card.on{box-shadow:5px 5px 0 #bd5103;border-color:#bd5103}
  .fl-sw{display:flex;gap:16px;align-items:center}.fl-sw label{display:inline-flex;gap:6px;align-items:center;font-weight:900;font-size:12.5px;cursor:pointer}.fl-sw input,.fl-tk input{accent-color:#bd5103;width:16px;height:16px;margin:0}
  .fl-t{width:100%;border-collapse:collapse;background:#fff}.fl .fl-t th,#gHome .fl .fl-t th{background:#fff;color:#111;position:static;box-shadow:none;z-index:auto;font:900 10.5px Lato,sans-serif;letter-spacing:.07em;padding:8px 10px;white-space:normal}#gHome .fl .fl-t td{padding:9px 10px;font-size:13px}.fp-lib .fl .fl-t th{background:#fff;color:#111;position:static;box-shadow:none;z-index:auto;font:900 10.5px Lato,sans-serif;letter-spacing:.07em;padding:8px 10px;white-space:normal;text-align:left}.fp-lib .fl .fl-t td{padding:9px 10px;font-size:13px;white-space:normal;vertical-align:top;overflow-wrap:anywhere;max-width:none}.fp-lib .fl .fl-t td.fl-tk{width:34px;text-align:center}#gHome .fl-t{font-size:13px}.fl-t th{font:900 10.5px Lato,sans-serif;text-transform:capitalize;text-align:left;padding:8px 10px;border-bottom:1.5px solid #111}.fl-t td{padding:9px 10px;border-top:1px solid #ece4d6;vertical-align:top;overflow-wrap:anywhere;min-width:0}
  .fl-r{cursor:default}.fl-lib .fl-r{cursor:pointer}.fl-lib .fl-r:hover{background:#fbf6ef}.fl-r.it td{font-style:italic}.fl-r.gp td{font-style:italic}.fl-r.yo{background:#fffaf2}
  .fl-tg{margin-left:8px;font:900 10px Lato,sans-serif;text-transform:capitalize;color:#bd5103}
  .fl-s{display:inline-block;font:900 10.5px Lato,sans-serif;text-transform:capitalize;padding:2px 7px;white-space:nowrap;border:1.5px solid transparent;margin-right:4px}
  .fl-s.ok{background:#12501a;color:#fff}.fl-s.rd{background:#fde7c8;color:#111;border-color:#111}.fl-s.ref{border:1.5px dashed #bd5103;color:#8a3a00;background:#fff}.fl-s.np{border:1.5px dashed #111;background:#fff}.fl-s.un{background:#eee;color:#111}.fl-s.yo{background:#111;color:#fff}.fl-s.up{background:#bd5103;color:#fff}
  .fl-fit{display:inline-block;font:900 11px Lato,sans-serif;padding:2px 8px;border:1.5px solid #111}.fl-fit.s{background:#d3ecd2;border-color:#12501a;color:#12501a}.fl-fit.p{background:#fff1bf}.fl-fit.t{background:#fff;border-style:dashed}.fl-fit.n{background:#f8d9dc;border-color:#b00012;color:#8a0010}.fl-fit.w{background:#fff;border-style:dashed;min-width:20px;text-align:center}
  .fl-foot{font-size:12.5px;font-weight:700}.fl-empty{padding:16px 4px;font-weight:700}.fl-d{font-size:12px;margin-top:2px}.fl-k{font-weight:900}.fl-a{color:#bd5103;font-weight:900;text-decoration:none;overflow-wrap:anywhere}
  .fl-back{align-self:flex-start;border:0;background:none;color:#bd5103;font:900 13px Lato,sans-serif;cursor:pointer;padding:0}
  .fl-meta{display:flex;gap:14px;flex-wrap:wrap;align-items:baseline;font-size:13px}.fl-meta b{font-weight:900}.fl-or{color:#bd5103;font-weight:900}
  .fl-warn{border-left:6px solid #bd5103;background:#fff;padding:8px 12px;font-weight:700}
  .fl-hls{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}@media (min-width:901px){.fl-hls.n9{grid-template-columns:repeat(3,minmax(0,1fr))}}.fl-hl{border:1.5px solid #111;background:#fff;padding:9px 11px;display:flex;flex-direction:column;gap:5px;align-items:flex-start;min-width:0}
  .fl-hl.ref,.fl-hl.np{border-style:dashed}.fl-hl.ref{border-color:#bd5103}.fl-hk{font:900 10.5px Lato,sans-serif;text-transform:capitalize}.fl-hl b{font:600 17px/1.2 "EB Garamond",serif}.fl-hl em{font:italic 700 12px "EB Garamond",serif;font-style:normal;font-weight:700}
  .fl-g{background:#fff;border:1px solid #ddd6c9}.fl-g>summary{display:flex;gap:10px;align-items:baseline;padding:11px 16px;cursor:pointer;list-style:none}.fl-g>summary::-webkit-details-marker{display:none}.fl-g>summary b{font-weight:900;font-size:14px}.fl-g>summary .cnt{font-size:12px;font-weight:700}
  .fl-g .car{display:inline-block;transition:transform .15s;font-weight:900}.fl-g[open]>summary .car{transform:rotate(90deg)}.fl-pad{padding:4px 16px 14px;display:flex;flex-direction:column;gap:8px}
  .fl-f{display:flex;flex-direction:column;gap:4px;min-width:0}.fl-f>span{font:900 10.5px Lato,sans-serif;text-transform:capitalize}
  .fl-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.fl-g4{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:10px}.fl-row{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap;padding:10px 0 0}
  .fl-add{border:1.5px solid #111;background:#fff;padding:12px 14px}.fl-upd{border:1.5px solid #bd5103;background:#fff;padding:12px 14px}.fl-uh{display:flex;flex-direction:column;gap:2px;margin-bottom:8px}.fl-uh b{font:600 20px "EB Garamond",serif}.fl-uh span{font-size:12.5px}.fl-nw{background:#fff7eb;font-weight:900}
  .fl-un{border-left:4px solid #999;padding:2px 10px}.fl-ct{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.fl-hi{display:grid;grid-template-columns:150px minmax(0,1fr) 30px;gap:8px}
  .fl-tk{text-align:center;width:36px}.fl-g>.fl-t,.fl-upd .fl-t{table-layout:fixed}.fl-g>.fl-t th:nth-child(1){width:140px}.fl-g>.fl-t th:nth-child(3){width:130px}.fl-g>.fl-t th:nth-child(4){width:230px}.fl-g>.fl-t th:nth-child(5){width:44px}.fl-upd .fl-t th:nth-child(1){width:140px}.fl-upd .fl-t th:nth-child(4){width:90px}
  @media (max-width:900px){.fl-cards{grid-template-columns:repeat(2,minmax(0,1fr))}.fl-hls{grid-template-columns:repeat(2,minmax(0,1fr))}.fl-g3,.fl-g4{grid-template-columns:minmax(0,1fr)}.fl-q{width:100%}}
  @media (max-width:640px){.fl-g>.fl-t,.fl-upd .fl-t{table-layout:auto}.fl-top h1{font-size:28px}.fl-hls{grid-template-columns:minmax(0,1fr)}
    .fl-t,.fl-t tbody{display:block;width:100%}.fl-t thead{display:none}.fl-t tr{display:flex;flex-wrap:wrap;gap:2px 10px;padding:8px 4px;border-top:1px solid #ece4d6}.fl-t td{border:0!important;padding:2px 4px!important;flex:1 1 140px}.fl-t td:nth-child(2){flex:1 1 100%}.fl-t td.fl-tk{flex:0 0 auto}.fl-hi{grid-template-columns:minmax(0,1fr) 30px}.fl-hi input[type=date]{grid-column:1/-1}}`;
  function addCss(){if(document.getElementById('flCss'))return;const s=document.createElement('style');s.id='flCss';s.textContent=css;document.head.appendChild(s)}

  window.GroveFestLib={
    load,ready,all,sheet,nameOf,short,catName,CATS,cycle,rolled,nextCall,engage,
    deadlines:(fid,sec)=>{const S=sheet(fid);return S?deadlines(S,sec):[]},notification:(fid,sec)=>{const S=sheet(fid);return S?notification(S,sec):null},
    runtime:(fid,sec)=>{const S=sheet(fid);return S?runtime(S,sec):null},premiere:(fid,sec)=>{const S=sheet(fid);return S?premiere(S,sec):null},
    online:(fid,sec)=>{const S=sheet(fid);return S?online(S,sec):null},completion:(fid,sec,f0)=>{const S=sheet(fid);return S?completion(S,sec,f0):null},
    opens:(fid,sec)=>{const S=sheet(fid);return S?opens(S,sec):null},feeFor:(fid,sec,rt,d)=>{const S=sheet(fid);return S?feeFor(S,sec,rt,d):''},regionOf:(fid,sec)=>{const S=sheet(fid);return S?regionOf(S,sec):null},text:(fid,kind,sec)=>{const S=sheet(fid);return S?rowsOf(S,kind,sec).map(r=>r.value).join(' '):''},STUDENT_SEC,LOCAL_SEC,
    // a festival changed a rule (Festival Path › Surprises): it goes on the film's own sheet as a Yours rule, ahead of the old one
    changeRule(fid,k){if(!ed()){toast2('Only producers and the director can change a rule');return false}const o=engage(fid);const R={world:['premiere','World premiere required'],online:['online','Not available online before the festival'],prize:['qualifies for','Its prize no longer qualifies for the Oscars']}[k];if(!R)return false;
      o.own=(o.own||[]).filter(x=>x.chg!==k).concat([{id:nid(),kind:R[0],section:'All',value:R[1],src:'',st:'site',who:'',on:today(),at:today(),chg:k}]);saveOv(fid);return true},
    fit,fitChip,FIT,chip,gapState,sheetState,mmss,host,industry,
    target(fid,prod,on){if(!fid||!prod||!ed())return;seed(fid);const o=engage(fid);o.tg=o.tg||{};if(on)o.tg[prod]=1;else delete o.tg[prod];saveOv(fid)},
    filmHTML,ed,seed,using(h,fn){const F0=FORCE;FORCE=h||null;try{return fn()}finally{FORCE=F0}},lockRO,seg(x){if(UI==='film'){FSEG=x;cur=null;rr()}},fseg:()=>FSEG,
    render,css:()=>css,addCss,
    q(v){q=v;rr()},flt(k){flt=flt===k?'':k;cur=null;rr()},allSw(v){allSw=!!v;rr()},open(id){cur=id;addR=null;if(id&&UI==='film')seed(id);rr();const m=EL&&EL.closest('main,#gHome');if(m&&m.scrollTo)window.scrollTo(0,0)},
    addOpen(){addOpen=!addOpen;rr();if(addOpen)setTimeout(()=>{const x=document.getElementById('flNewN');if(x)x.focus()},30)},
    addFest(){if(UI!=='film'||!ed())return;const v=id=>T((document.getElementById(id)||{}).value);const n=v('flNewN');if(!n){toast2('Type the festival’s name');return}
      const id='my-'+nid();LY().own[id]={name:n,city:v('flNewC'),country:v('flNewK')||'USA',category:(document.getElementById('flNewG')||{}).value||'regional',site:v('flNewS'),sections:[],status:'active'};saveOwn(id);addOpen=false;cur=id;rr()},
    tick(fid,key,on){if(UI!=='film'||!ed())return;const o=fid==='_academy'?ov('_academy'):engage(fid);o.ck=o.ck||{};if(on)o.ck[key]={at:today(),cy:cycle(),by:'tick'};else delete o.ck[key];saveOv(fid);rr()},
    ruleOpen(fid){addR=addR===fid?null:fid;rr();setTimeout(()=>{const x=document.getElementById('flRV');if(x)x.focus()},30)},
    ownAdd(fid){if(UI!=='film'||!ed())return;const g=id=>T((document.getElementById(id)||{}).value);const v=g('flRV');if(!v){toast2('Type the rule');return}const o=engage(fid);
      o.own=(o.own||[]).concat([{id:nid(),kind:g('flRK')||'other',section:g('flRS')||'All',value:v,src:g('flRU'),st:g('flRT')||'site',who:g('flRC'),on:g('flRD'),at:today()}]);saveOv(fid);addR=null;rr()},
    ownSet(fid,id,k,v){if(UI!=='film'||!ed())return;const o=ov(fid);const r=(o.own||[]).find(x=>x.id===id);if(!r)return;r[k]=T(v);if(!r.value)o.own=o.own.filter(x=>x.id!==id);saveOv(fid);rr()},
    ownDel(fid,id,b){if(UI!=='film'||!ed())return;if(!conf(b))return;const o=ov(fid);o.own=(o.own||[]).filter(x=>x.id!==id);saveOv(fid);rr()},
    why(fid,k,v){if(UI!=='film'||!ed())return;const o=engage(fid);o.why=Object.assign({},o.why,{[k]:T(v)});saveOv(fid)},
    histAdd(fid,t){if(UI!=='film'||!ed())return;const o=engage(fid);o.hist=(o.hist||[]).concat([{id:nid(),d:today(),t:T(t)}]);saveOv(fid);rr();setTimeout(()=>{const x=EL&&EL.querySelector('input[aria-label="Add to your history"]');if(x)x.focus()},30)},
    hist(fid,id,k,v){if(UI!=='film'||!ed())return;const o=ov(fid);const x=(o.hist||[]).find(z=>z.id===id);if(!x)return;x[k]=k==='d'?v:T(v);saveOv(fid)},
    histDel(fid,id,b){if(UI!=='film'||!ed())return;if(!conf(b))return;const o=ov(fid);o.hist=(o.hist||[]).filter(x=>x.id!==id);saveOv(fid);rr()},
    copyYear(fid){if(UI!=='film'||!ed())return;const S=sheet(fid);if(!S)return;const o=engage(fid);const ny=cycle()+(rolled()?1:0);
      S.rows.filter(r=>r.state==='ref'&&!r.yours).forEach(r=>{if(!(o.own||[]).some(x=>x.from===r.key))o.own=(o.own||[]).concat([{id:nid(),kind:r.kind,section:r.section||'All',value:r.value.replace(/^(reference|ref\.?)\s*\d{4}[^:]*:\s*/i,''),src:r.src,st:'site',at:today(),from:r.key}])});
      saveOv(fid);rr();toast2(`Copied as your ${ny} rules. Edit each one as the festival posts it.`)},
    accept(fid){if(!ed())return;accept(fid);rr()},deny(fid){if(!ed())return;deny(fid);rr()},ignore(fid){if(!ed())return;ignore(fid);rr()},unpark(fid){if(!ed())return;const o=ov(fid);delete o.ign;saveOv(fid);rr()},
    _ship(d){DATA=d},_ov:()=>LY().ov,_own:()=>LY().own,_aov:()=>AOV,_aown:()=>AOWN,_data:()=>DATA,_reset(){loaded=false;AOV={};AOWN={};FC.clear()}};
})();
