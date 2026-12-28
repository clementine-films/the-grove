/* The Grove · Physical Production · Wrap (agreed with Arsh Dec 8, 6:20–6:40 PM and 6:27 PM).
   Close the shoot: everything out is back, everyone paid, every paper signed and filed. Wrap READS the other tools and
   holds only what has no home elsewhere. Pages: Close-Out · Union (only with a SAG-AFTRA agreement) · Wrap Book.
   Close-Out  one list built from the live tools; a row opens its home tool and leaves the list once it's done there.
              The close date and any wrap deadline are hers to type (nothing preset). Every bought item ends as Kept,
              Returned or Sold (no Assets tab); a refund or a sale posts a credit to Expenses. Loss & damage and
              incidents get settled / closed here (they have no other home).
   Union      the closing packet for the production's agreement, the performers, and two prints for copying from:
              a cast list (name, role, days worked) and a time record (the DPRs' times). The Grove never asks for or
              holds SSNs or federal ID numbers, so the union's own forms that ask for them stay outside.
   Records:   wrap   (area wrap)  {close, dl:[{id,n,d,done}], end:{needId:'kept'|'ret'|'sold'}, ld:{lossKey:1}, inc:{incId:1},
                                   un:{done:{itemKey:at}, extra:[{id,n}]}}
              sens wrapm (k money) {end:{needId:{amt,ex}}, ld:{lossKey:{amt,acct,ex}}}   ex = the Expenses line it posted */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const p2=n=>String(n).padStart(2,'0');
  const D0=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  const I=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
  const today=()=>I(new Date());
  const diff=(x,y)=>Math.round((D0(y)-D0(x))/864e5);
  const md=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{month:'short',day:'numeric'}):''};
  const wmd=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):''};
  const money=n=>(+n||0).toLocaleString('en-US',{style:'currency',currency:'USD'});
  const num=v=>{const s=String(v??'').replace(/[$,\s]/g,'');if(s===''||isNaN(+s))return null;return Math.round(+s*100)/100};
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const plural=(n,w,p)=>`${n} ${n===1?w:(p||w+'s')}`;
  const clk=m=>m==null||m===''||isNaN(m)?'':(typeof clock==='function'?clock(m):String(m));
  const ON=()=>typeof PROD!=='undefined'&&!!PROD&&!!window.GroveBoard&&GroveBoard.tool()==='wrap';

  const canEdit=()=>{const h=H();return !!h&&h.canEdit(['wrap'])};
  const seeMoney=()=>{const h=H();return !!h&&h.sensCan('money','v')};
  // amounts post to Expenses, so they're typed by people who can edit Budget & Books
  const editBooks=()=>{const h=H();return !!h&&h.canEdit(['budget'])&&h.sensCan('money','e')&&!!window.GroveBBX};

  // ---------- records
  function rec(h){h=h||H();const r=h&&h.get('wrap');return Object.assign({close:'',dl:[],end:{},ld:{},inc:{},un:{done:{},extra:[]}},r&&r.d?clone(r.d):{})}
  function put(o){const h=H();if(!h||!canEdit())return false;return h.put('wrap',{t:'wrap',ar:'wrap',w:['wrap'],d:o})}
  let soonT=0;const soon=()=>{clearTimeout(soonT);soonT=setTimeout(()=>render(),0)};
  function mut(fn){if(!canEdit()){toast('You can view Wrap, not change it');return}const o=rec();if(fn(o)===false)return;put(o);soon()}
  function mny(){const h=H();return Object.assign({end:{},ld:{}},clone((seeMoney()&&h&&h.sens('wrapm'))||{}))}
  function putM(o){const h=H();if(h&&h.sensCan('money','e'))h.sensPut('wrapm','money',o)}

  // ---------- the production
  const days=()=>typeof DAYS==='undefined'?[]:Object.keys(DAYS).map(Number).sort((x,y)=>x-y);
  const isoOf=d=>((typeof DAYS!=='undefined'&&DAYS[d])||{}).iso||'';
  const lastDay=()=>{const k=days();return k.length?isoOf(k[k.length-1]):''};
  const settings=()=>((H()&&H().doc)||{}).settings||{};
  const AG={MICRO:'SAG-AFTRA Micro-Budget Agreement',STUDENT:'SAG-AFTRA Student Film Agreement',SPA:'SAG-AFTRA Short Project Agreement',UPA:'SAG-AFTRA Ultra Low Budget Agreement',MPA:'SAG-AFTRA Moderate Low Budget Agreement',LBA:'SAG-AFTRA Low Budget Agreement'};
  function agreement(){const s=settings();if(s.agreement)return s.agreement;try{const b=H().sens('bb');if(b&&b.setup&&b.setup.ag)return b.setup.ag}catch(x){}return ''}
  const unionOn=()=>!!agreement();
  const title=()=>(typeof PROD!=='undefined'&&PROD&&PROD.title)||((H()&&H().doc)||{}).title||'Untitled';

  // ---------- what's still open, tool by tool (each one on its own: a tool that can't answer just shows nothing)
  const safe=(f,d)=>{try{return f()}catch(x){console.warn('wrap',x);return d}};
  function facts(){const h=H(),t=today();const F={};
    F.sig=h.canSee('clear')&&window.GroveClear?safe(()=>GroveClear.wrapFacts().concat(GroveClear.agrs().filter(x=>x.st<3&&!x.gone).map(x=>({...x,ag:x.form}))),[]):[];
    const N=h.canSee('needs')&&window.GroveNeeds?safe(()=>GroveNeeds.wrapFacts(),null):null;
    F.out=N?N.out:[];F.school=N?N.school:null;F.bought=N?N.bought:[];F.kept=N?N.kept:[];
    F.money=[];if(seeMoney()&&h.canSee('budget')&&window.GroveBBCost){
      const b=safe(()=>GroveBB.BB(),null);if(b&&b.setup&&b.setup.done){F.money=safe(()=>GroveBBCost.wrapOpen(),[]).map(i=>({k:i.k,l:i.l,t:i.t,amt:i.amt,due:i.due||'',n:i.n||'',d:i.d||''}));
        const x=safe(()=>GroveBBX.X(),null);if(x)F.money=F.money.concat(safe(()=>GroveBBX.checks(x),[]).filter(c=>c.kind==='rc').map(c=>({k:'rc:'+c.r.id,l:[c.r.ven,c.r.desc].filter(Boolean).join(' · ')||'Expense',t:'RECEIPT MISSING',amt:c.r.amt,exp:true})))}}
    F.dpr=[];if(h.canSee('dpr')&&window.GroveDPR)for(const d of days()){const iso=isoOf(d);const r=h.get('dpr~'+d);const ap=!!(r&&r.d&&r.d.appr);const so=!!(GroveDPR.signedOff&&GroveDPR.signedOff(d));
      if(so)continue;if(ap)F.dpr.push({d,iso,st:'Not signed'});else if(r&&r.d)F.dpr.push({d,iso,st:'Not approved'});else if(iso&&iso<t)F.dpr.push({d,iso,st:'No DPR'})}
    F.os=h.canSee('onset')&&window.GroveOnset?safe(()=>GroveOnset.wrapFacts(),[]):[];
    return F}
  function counts(F,R){R=R||rec();const n={};
    n.dl=R.dl.filter(x=>!x.done).length;
    n.sig=F.sig.reduce((s,r)=>s+(r.count||1),0);
    n.out=F.out.length+(F.school?1:0);
    n.money=F.money.length;
    n.bought=F.bought.filter(b=>!R.end[b.id]).length;
    n.dpr=F.dpr.length;
    n.os=F.os.reduce((s,x)=>s+x.miss.length,0);
    n.ld=F.os.reduce((s,x)=>s+x.loss.filter(l=>!R.ld[l.k]).length,0);
    n.inc=F.os.reduce((s,x)=>s+x.inc.filter(i=>!R.inc[i.id]).length,0);
    n.close=R.close&&R.close<today()&&Object.values(n).some(v=>v>0)?1:0; // rec 134: a close-out date that has passed is open too
    n.all=Object.values(n).reduce((s,v)=>s+v,0);n.ppl=F.sig.filter(r=>!r.ag).reduce((s,r)=>s+(r.count||1),0);n.agr=F.sig.filter(r=>r.ag).length;return n}

  const badge=GroveCache.once(()=>counts(facts()).all);

  // ---------- helpers for the page
  const open=new Map();
  let firstOpen=null;
  const grp=(key,title,cnt,body,right,dflt)=>{if(dflt&&key!=='dl'&&!firstOpen)firstOpen=key;const op=open.has(key)?open.get(key):dflt===2||!!dflt&&(key==='dl'||firstOpen===key);return `<details class="wr-g" data-g="${e(key)}" ${op?'open':''} ontoggle="GroveWrap.tog('${e(key)}',this.open)"><summary><span class="car">▸</span><b>${e(title)}</b><span class="wrc">${cnt}</span><span class="r">${right||''}</span></summary>${body}</details>`};
  const tbl=(w,heads,rows)=>`<div class="wr-ox"><table class="wr-t" style="min-width:${w.reduce((s,x)=>s+(x||180),0)}px"><colgroup>${w.map(x=>x?`<col style="width:${x}px">`:'<col>').join('')}</colgroup><thead><tr>${heads.map(h=>`<th${h[0]==='$'?' class="n"':''}>${h.replace(/^\$/,'')}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const tag=(t,k)=>`<span class="wr-tg ${k||''}">${e(t)}</span>`;
  const go=(js,l)=>`<button class="wr-a" onclick="${e(js)}">${e(l||'Open')}</button>`;
  const late=s=>s&&s<today();
  const dayLbl=(d,iso)=>`Day ${d}${iso?' · '+md(iso):''}`;

  // ---------- Close-Out
  function closeHTML(){const h=H(),R=rec(),F=facts(),n=counts(F,R),ed=canEdit(),mon=seeMoney(),eb=editBooks(),t=today();const M=mon?mny():{end:{},ld:{}};
    const left=R.close?diff(t,R.close):null;firstOpen=null;
    let o=`<div class="wr-top"><h1>Close-Out</h1><div class="sp"><button class="wr-btn" onclick="GroveWrap.printClose()">Print</button></div></div>`;
    o+=`<div class="wr-sum"><span><b>${n.all}</b>open</span><label class="wr-cb">Close by <input type="date" class="wr-fld" data-k="close" aria-label="Close by" value="${e(R.close)}" ${ed?'':'disabled'} onchange="GroveWrap.set('close',this.value)"></label>${left!=null?`<span class="${left<0?'bad':''}"><b>${Math.abs(left)}</b>${left<0?(Math.abs(left)===1?'day late':'days late'):(left===1?'day left':'days left')}</span>`:''}${lastDay()?`<span class="r">Last shoot day <b class="sm">${e(wmd(lastDay()))}</b></span>`:''}</div>`;
    // rec 109: the section with the soonest date comes first (one with something past its date opens first), then the ones with no date
    const SX=[];const sec=(key,d,fn)=>SX.push({key,d:d||'',fn,i:SX.length});const soon1=L=>L.filter(Boolean).sort()[0]||'';let g='';
    // deadlines she types (her own; the close date sits above)
    {const L=R.dl.slice().sort((x,y)=>(x.done-y.done)||((x.d||'9')<(y.d||'9')?-1:1));const nx=L.find(x=>!x.done&&x.d);
      const row=x=>`<tr class="${x.done?'dn':''}"><td><input type="checkbox" class="wr-ck" aria-label="Done" ${x.done?'checked':''} ${ed?'':'disabled'} onchange="GroveWrap.dl(${a(x.id)},'done',this.checked)"></td><td><input class="wr-in b" data-k="dl:${e(x.id)}:n" aria-label="Deadline" value="${e(x.n)}" ${ed?'':'disabled'} onchange="GroveWrap.dl(${a(x.id)},'n',this.value)"></td><td><input type="date" class="wr-fld" aria-label="Date" value="${e(x.d||'')}" ${ed?'':'disabled'} onchange="GroveWrap.dl(${a(x.id)},'d',this.value)"></td><td>${!x.done&&late(x.d)?tag('LATE'):''}</td><td class="act">${ed?`<button class="wr-x" aria-label="Delete" onclick="GroveWrap.dlDel(${a(x.id)},this)">✕</button>`:''}</td></tr>`;
      const add=ed?`<tr><td></td><td colspan="4"><input class="wr-add" aria-label="Add a deadline" placeholder="Add a deadline…" onkeydown="if(event.key==='Enter'&&this.value.trim())GroveWrap.dlAdd(this.value)"></td></tr>`:'';
      if(L.length||ed)sec('dl',soon1(L.filter(x=>!x.done).map(x=>x.d)),()=>grp('dl','Deadlines',L.length?(n.dl?`${n.dl} open${nx?' · next '+md(nx.d):''}`:'all done'):'',tbl([44,null,170,80,40],['','Deadline','Date','',''],L.map(row).join('')+add),'',n.dl>0||!L.length))}
    if(F.sig.length){const order=['Cast','Featured Extras','Background','Locations','Crew Deal Memos'];const L=F.sig.slice().sort((x,y)=>order.indexOf(x.g)-order.indexOf(y.g)||(x.n===y.n?0:x.n<y.n?-1:1)||(x.ag?1:0)-(y.ag?1:0));
      sec('sig','',()=>grp('sig','Signatures',[n.ppl?`${n.ppl} To Sign`:'',n.agr?plural(n.agr,'Agreement'):''].filter(Boolean).join(' · '),tbl([null,250,170,110,80],['Name','For','As','Status',''],L.map(r=>`<tr><td><b>${e(r.n)}</b></td><td>${r.ag?e(r.ag):['Cast','Featured Extras','Background'].includes(r.g)?e(r.g)+' · Media Release':e(r.g)}</td><td>${r.g==='Locations'?'':e(r.as)}</td><td>${tag(r.st===2?'SENT':'NOT SENT',r.st===2?'y':'')}</td><td class="act">${go(r.id?`GroveShell.tool('clear','Releases');GroveClear.rpick('${r.id}')`:`GroveShell.tool('clear','Releases')`)}</td></tr>`).join('')),'',true))}
    if(F.out.length||F.school){const S={rent:'Rented',bar:'Buy and return',borrow:'Borrowed'};
      const rows=F.out.slice().sort((x,y)=>(x.ret||'9')<(y.ret||'9')?-1:1).map(r=>`<tr><td><b>${e(r.n)}</b>${r.q>1?` × ${r.q}`:''}</td><td>${e(S[r.src]||'')}</td><td>${e(r.from)}</td><td class="${r.late?'bad':''}">${e(md(r.ret))}${r.late?tag('LATE'):''}</td><td>${e(r.who)}</td><td class="act">${go(`GroveShell.tool('needs','Returns');GroveNeeds.pick('${r.id}')`)}</td></tr>`).join('')
        +(F.school?`<tr><td><b>School gear</b></td><td>School</td><td>NYU Production Center</td><td class="${F.school.late?'bad':''}">${e(md(F.school.back))}${F.school.late?tag('LATE'):''}</td><td>${e(F.school.who)}</td><td class="act">${go(`GroveShell.tool('needs','Returns')`)}</td></tr>`:'');
      sec('out',soon1(F.out.map(r=>r.ret).concat(F.school?[F.school.back]:[])),()=>grp('out','Returns still out',n.out,tbl([null,130,190,120,150,80],['Item','','From','Return by','Who returns',''],rows),'',true))}
    if(F.money.length)sec('money',soon1(F.money.map(r=>D0(r.due)?r.due:'')),()=>grp('money','Money still out',n.money,tbl([null,150,110,120,80],['','','Due','$Amount',''],F.money.slice().sort((x,y)=>(D0(x.due)?x.due:'9')<(D0(y.due)?y.due:'9')?-1:1).map(r=>`<tr><td><b>${e(r.l)}</b></td><td>${tag(r.t,/REFUNDABLE|REIMB/.test(r.t)?'g':'')}</td><td class="${D0(r.due)&&late(r.due)?'bad':''}">${D0(r.due)?e(md(r.due))+(late(r.due)?tag('LATE'):''):''}</td><td class="n">${money(r.amt)}</td><td class="act">${go(r.exp?`GroveShell.tool('budget');GroveBB.tab('Expenses')`:`GroveShell.tool('budget');GroveBB.tab('Cost Report');GroveBBCost.pg('Wrap')`)}</td></tr>`).join('')),'',true));
    if(F.bought.length||F.kept.length){const W=mon?[null,140,100,250,130]:[null,140,250];
      const seg=b=>{const v=R.end[b.id]||'';return `<div class="wr-seg" role="group" aria-label="${e(b.n)} ends as">${[['kept','Kept'],['ret','Returned'],['sold','Sold']].map(([k,l])=>`<button class="${v===k?'on':''}" ${ed?'':'disabled'} aria-pressed="${v===k}" onclick="GroveWrap.end('${b.id}','${k}')">${l}</button>`).join('')}</div>`};
      const amt=b=>{const v=R.end[b.id];if(!mon||(v!=='ret'&&v!=='sold'))return '';const m=M.end[b.id]||{};const lbl=v==='sold'?'Sale':'Refund';
        return eb?`<input class="wr-fld n" style="width:110px" data-k="amt:${e(b.id)}" aria-label="${lbl}" placeholder="${lbl}" value="${m.amt!=null?money(m.amt):''}" onchange="GroveWrap.endAmt('${b.id}',this.value)">`:(m.amt!=null?`<b>${money(m.amt)}</b>`:'')};
      const rows=F.bought.map(b=>`<tr class="${R.end[b.id]?'':'open'}"><td><b>${e(b.n)}</b>${b.q>1?` × ${b.q}`:''}</td><td>${e(b.dept)}</td>${mon?`<td class="n">${b.cost!=null?money(b.cost):''}</td>`:''}<td>${seg(b)}</td>${mon?`<td class="n">${amt(b)}</td>`:''}</tr>`).join('')
        +F.kept.map(k=>`<tr><td><b>${e(k.n)}</b> × ${k.keep}${k.keep<k.q?` <span class="wr-of">of ${k.q}</span>`:''}</td><td>${e(k.dept)}</td>${mon?'<td></td>':''}<td><b>Kept</b> ${go(`GroveShell.tool('needs','Returns');GroveNeeds.pick('${k.id}')`,'Returns')}</td>${mon?'<td></td>':''}</tr>`).join('');
      sec('bought','',()=>grp('bought','Bought items',n.bought?`${n.bought} to decide`:`${F.bought.length+F.kept.length}`,tbl(W,mon?['Item','Department','$Cost','Ends as','$Back']:['Item','Department','Ends as'],rows),'',n.bought>0))}
    if(F.dpr.length)sec('dpr','',()=>grp('dpr','DPRs',n.dpr,tbl([null,160,80],['Day','',''],F.dpr.map(r=>`<tr><td><b>${e(dayLbl(r.d,r.iso))}</b></td><td>${tag(r.st.toUpperCase())}</td><td class="act">${go(`GroveShell.tool('dpr','Daily Reports');GroveDPR.day(${r.d})`)}</td></tr>`).join('')),'',true));
    if(n.os){const rows=F.os.filter(x=>x.miss.length).map(x=>x.miss.map((m,i)=>`<tr><td>${i?'':`<b>${e(dayLbl(x.d,x.iso))}</b>`}</td><td>${e(m)}</td><td class="act">${go(`GroveOnset.open(${x.d})`)}</td></tr>`).join('')).join('');
      sec('os','',()=>grp('os','On-set paperwork',n.os,tbl([150,null,80],['Day','',''],rows),'',true))}
    const LS=F.os.flatMap(x=>x.loss.map(l=>Object.assign({d:x.d,iso:x.iso},l)));
    if(LS.length){const W=mon?[null,100,90,null,90,120,200]:[null,100,90,null,90];
      const rows=LS.map(l=>{const m=M.ld[l.k]||{};return `<tr class="${R.ld[l.k]?'dn':''}"><td><b>${e(l.item)}</b></td><td>${e(l.kind)}</td><td>Day ${l.d}</td><td>${e(l.what)}</td><td><label class="wr-ckl"><input type="checkbox" class="wr-ck" ${R.ld[l.k]?'checked':''} ${ed?'':'disabled'} onchange="GroveWrap.ldSet(${a(l.k)},this.checked)"> Settled</label></td>${mon?`<td class="n">${eb?`<input class="wr-fld n" style="width:100px" data-k="ld:${e(l.k)}" aria-label="Cost" placeholder="Cost" value="${m.amt!=null?money(m.amt):''}" onchange="GroveWrap.ldAmt(${a(l.k)},this.value)">`:(m.amt!=null?money(m.amt):'')}</td><td>${eb?`<select class="wr-fld" style="width:100%" aria-label="Account" onchange="GroveWrap.ldAcct(${a(l.k)},this.value)">${GroveBBX.acctOpts(m.acct||'')}</select>`:(window.GroveBB&&GroveBB.acctTag?GroveBB.acctTag(m.acct||''):e(m.acct||''))}</td>`:''}</tr>`}).join('');
      sec('ld','',()=>grp('ld','Loss & damage',n.ld?`${n.ld} not settled`:`${LS.length}`,tbl(W,mon?['Item','','','What happened','','$Cost','Account']:['Item','','','What happened',''],rows),'',n.ld>0))}
    const IN=F.os.flatMap(x=>x.inc.map(i=>Object.assign({d:x.d,iso:x.iso},i)));
    if(IN.length)sec('inc','',()=>grp('inc','Incidents',n.inc?`${n.inc} open`:`${IN.length}`,tbl([180,null,110,80],['','What happened','',''],IN.map(i=>`<tr class="${R.inc[i.id]?'dn':''}"><td><b>Incident ${i.i}</b> · Day ${i.d}</td><td>${e(String(i.what).slice(0,140))}</td><td><label class="wr-ckl"><input type="checkbox" class="wr-ck" ${R.inc[i.id]?'checked':''} ${ed?'':'disabled'} onchange="GroveWrap.incSet(${a(i.id)},this.checked)"> Closed</label></td><td class="act">${go(`GroveOnset.incOpen(${i.d},${JSON.stringify(i.id)})`)}</td></tr>`).join('')),'',n.inc>0));
    for(const s of SX.sort((x,y)=>(x.d||'9')<(y.d||'9')?-1:(x.d||'9')>(y.d||'9')?1:x.i-y.i))g+=s.fn();
    if(!n.all&&!g)return o+`<div class="wr-empty">Nothing open.</div>`;
    return o+`<div class="wr-gs">${g}</div>`}

  // ---------- Union
  // closing paperwork per agreement: only what a primary source says (handoff, Dec 8). Anything else she adds herself.
  function packet(){const ag=agreement(),nyu=safe(()=>GroveShell.isNYU(H()),false);
    if(ag==='MICRO')return [['ack','Every performer’s signed acknowledgment','sag'],['cast','Cast List','pcast'],['keep','Paperwork kept on file','']];
    if(ag==='STUDENT'&&nyu)return [['exg','Exhibit G · production time reports','ptime'],['con','Performer contracts','sag'],['rec','Receipt of contracts','sag'],['fcl','Final cast list','pcast'],['bud','Final budget','budget']];
    if(ag==='SPA')return [['con','Performer contracts and background paperwork, with deal memos and side letters','sag'],['exg','Exhibit G · production time reports','ptime'],['fcl','Final Cast List Information Sheet','pcast']];
    return []}
  const WHERE={pcast:['Print cast list','GroveWrap.printCast()'],ptime:['DPRs',`GroveShell.tool('dpr')`],budget:['Budget & Books',`GroveShell.tool('budget');GroveBB.tab('Print & Reports')`]};
  // performers: cast and featured extras (background too on Micro-Budget, where everyone signs)
  const bgToo=()=>agreement()==='MICRO';
  function performers(){const L=[];const P=window.GrovePeople;if(!P||typeof CAST==='undefined')return L;
    Object.keys(CAST).sort((x,y)=>(+x||0)-(+y||0)).forEach(k=>{let p=null;try{p=P.castPP(k)}catch(x){}const nm=p?P.nameOf(p):'';if(!nm)return;L.push({pid:p.id,key:'c'+k,name:nm,role:(CAST[k]||{}).ch||'',union:p.union||'',kind:GroveHire.ofCast(k)})});
    try{P.dpRoles().forEach(r=>{const p=P.dpPP(r);if(p&&p.name)L.push({pid:p.id,key:'d'+r,name:p.name,role:r,union:p.union||'',kind:GroveHire.ofRole(r)||'Featured Extra'})})}catch(x){}
    if(bgToo()&&window.GroveClear&&H().canSee('clear'))for(const r of safe(()=>GroveClear.rows(),[]))if(r.g==='Background'&&r.id&&r.n&&!r.nn&&!r.gone)L.push({pid:r.id,key:'b'+r.id,name:r.n,role:r.as&&r.as!=='Background'?r.as:'Background',union:'',kind:'Background',days:(r.days||[]).map(Number)});
    return L}
  // the days each performer worked: shoot days already past (or with a DPR filed) where the DPR lists them
  function worked(){const out={},t=today();if(!window.GroveDPR)return out;
    for(const d of days()){const iso=isoOf(d);if(!(GroveDPR.filed(d)||(iso&&iso<t)))continue;let rows=[];try{rows=GroveDPR.castTimes(d)}catch(x){continue}
      for(const r of rows)(out[r.key]=out[r.key]||[]).push({d,iso,T:r.T})}
    // background have no row of times on the DPR: the days they were booked that have been shot
    for(const p of performers())if(p.days)for(const d of p.days){const iso=isoOf(d);if(iso&&iso<t)(out[p.key]=out[p.key]||[]).push({d,iso,T:null})}
    return out}
  const runs=ks=>{const out=[];for(let i=0;i<ks.length;i++){let j=i;while(j+1<ks.length&&ks[j+1]===ks[j]+1)j++;out.push(j>i+1?`${ks[i]}–${ks[j]}`:j>i?`${ks[i]}, ${ks[j]}`:`${ks[i]}`);i=j}return out.join(', ')};
  function unionHTML(){const ag=agreement();if(!ag)return `<div class="wr-top"><h1>Union</h1></div><div class="wr-empty">No union agreement on this production.</div>`;
    const R=rec(),ed=canEdit(),PK=packet(),P=performers(),Wk=worked();firstOpen=null;
    const done=k=>R.un.done[k];
    let o=`<div class="wr-top"><h1>Union</h1><span class="wr-ag">${e(AG[ag]||ag)}</span><div class="sp"><button class="wr-btn" onclick="GroveWrap.printCast()">Print cast list</button></div></div>`;
    if(ag==='MICRO')o+=`<div class="wr-sub">Filed with SAG-AFTRA only on commercial distribution or posting to a subscription or fee-based platform.</div>`;
    const items=PK.map(([k,n,w])=>({k,n,w})).concat(R.un.extra.map(x=>({k:'x:'+x.id,n:x.n,x:true})));
    const nd=items.filter(i=>done(i.k)).length;
    const row=i=>{const wh=i.w&&WHERE[i.w];return `<tr class="${done(i.k)?'dn':''}"><td><input type="checkbox" class="wr-ck" aria-label="Done" ${done(i.k)?'checked':''} ${ed?'':'disabled'} onchange="GroveWrap.unDone(${a(i.k)},this.checked)"></td><td>${i.x&&ed?`<input class="wr-in b" data-k="un:${e(i.k)}" aria-label="Item" value="${e(i.n)}" onchange="GroveWrap.unName(${a(i.k)},this.value)">`:`<b>${e(i.n)}</b>`}</td><td>${done(i.k)?e(md(I(new Date(done(i.k))))):''}</td><td class="act">${wh?go(wh[1],wh[0]):''}${i.x&&ed?`<button class="wr-x" aria-label="Delete" onclick="GroveWrap.unDel(${a(i.k)},this)">✕</button>`:''}</td></tr>`};
    const add=ed?`<tr><td></td><td colspan="3"><input class="wr-add" aria-label="Add an item" placeholder="Add an item…" onkeydown="if(event.key==='Enter'&&this.value.trim())GroveWrap.unAdd(this.value)"></td></tr>`:'';
    let g=grp('pk','Closing packet',items.length?`${nd} of ${items.length} done`:'',tbl([44,null,110,170],['','','Done',''],items.map(row).join('')+add),'',2);
    if(P.length){const sag=pid=>window.GroveClear&&H().canSee('clear')?safe(()=>GroveClear.sagFor(pid),[]):[];
      const rows=P.map(p=>{const w=Wk[p.key]||[];const typed=w.filter(x=>x.T&&Object.values(x.T).some(v=>v&&v.typed)).length;
        return `<tr><td><b>${e(p.name)}</b></td><td>${e(p.role)}${['Principal','Supporting'].includes(p.kind)?'':tag(p.kind.toUpperCase(),'k')}</td><td>${e(p.union||'')}</td><td>${w.length?`Day${w.length>1?'s':''} ${runs(w.map(x=>x.d))}`:''}</td><td>${w.length&&!p.days?`${typed} of ${w.length} typed`:''}</td></tr>`}).join('');
      g+=grp('perf','Performers',P.length,tbl([null,190,170,120,120],['Name','Role','Union','Days worked','Times on DPRs'],rows),'',2)}
    return o+`<div class="wr-gs">${g}</div>`}

  // ---------- prints (letter pages through GrovePrint; no SSNs or ID numbers anywhere)
  const th=()=>{try{return (window.GroveSheets&&GroveSheets.lay&&GroveSheets.lay().theme)||'#bd5103'}catch(x){return '#bd5103'}};
  
  
  /* Close-Out (approved Dec 21, design/print-group3). Two different questions, two shapes: WHEN = everything with a date in one
     closed box (Late beside Due This Week); WHAT KIND OF JOB = everything else, one section each. An item prints once.
     Things going back are one line with the count; the items themselves print on Returns. */
  // mon0: for someone who may not see money (a Wrap Book recipient), what's owed and its amounts are left out
  function closeDoc(mon0){const R=rec(),F=facts();if(mon0)F.money=[];const t=today(),cp=GroveHouse.cap;
    const D=[],later=I(new Date(D0(t).getFullYear(),D0(t).getMonth(),D0(t).getDate()+7)),secs=[];const date=(d,n,x)=>{if(!D0(d))return false;D.push({d,n,x:x||''});return true};
    const dl=R.dl.filter(x=>!x.done&&!date(x.d,x.n)).map(x=>({n:x.n}));
    const nOut=F.out.length+(F.school?1:0),rl=[];if(nOut){const ds=F.out.map(r=>r.ret).concat(F.school?[F.school.back]:[]).filter(Boolean).sort();const n=`Return ${plural(nOut,'thing')} still out`;if(!date(ds[0],n,'See Returns'))rl.push({n,d:'See Returns'})}
    const back=r=>/REFUND|RETURN BY/.test(r.t)||/^pc:/.test(r.k),nm=r=>r.n||String(r.l).split(' · ')[0],de=r=>r.n?r.d:String(r.l).split(' · ').slice(1).join(' · ');
    const mon=F.money.filter(r=>r.exp||!date(r.due,nm(r),[(back(r)?'Get back ':'Pay ')+money(r.amt),de(r)].filter(Boolean).join(' · '))).map(r=>({n:/^re:/.test(r.k)?de(r)||nm(r):nm(r),d:[money(r.amt),/^re:/.test(r.k)?'Reimbursement':cp(de(r))].filter(Boolean).join(' · '),k:r.exp?2:back(r)?1:0}));
    const cols=(t1,L,G)=>{const X=G.map(([h,f])=>[h,L.filter(f)]).filter(x=>x[1].length);if(X.length)secs.push({t:t1,bands:[{h:X.map(x=>x[0]),c:X.map(x=>x[1])}]})};
    if(dl.length)secs.push({t:'Deadlines',bands:[{h:['No Date Yet'],c:[dl]}]});if(rl.length)secs.push({t:'Returns',bands:[{h:['No Date Yet'],c:[rl]}]});
    cols('Signatures',F.sig.map(r=>({n:r.n,d:[r.ag||{'Crew Deal Memos':'Deal Memo',Locations:'Location Release',Cast:'Cast Release','Featured Extras':'Featured Extra Release',Background:'Background Release'}[r.g]||(cp(r.g)===r.n?'':cp(r.g)),r.g==='Locations'?'':GroveHouse.tc(r.as)].filter(Boolean).join(' · '),st:r.st})),[['Not Sent Yet',x=>x.st!==2],['Sent, Waiting To Be Signed',x=>x.st===2]]);
    cols('Money',mon,[['To Pay',x=>x.k===0],['To Get Back',x=>x.k===1],['Receipt Missing',x=>x.k===2]]);
    const P={};const pa=(d,n,x)=>(P[d]=P[d]||[]).push({n,d:x||''});F.dpr.forEach(r=>pa(r.d,{'Not signed':'Sign the DPR','Not approved':'Sign the DPR','No DPR':'Fill out the DPR'}[r.st]||'DPR'));
    F.os.forEach(x=>x.miss.forEach(m=>{const [a1,...b1]=String(m).split(' · ');pa(x.d,a1,b1.join(' · ').replace(/^./,c=>c.toUpperCase()))}));
    const pd=Object.keys(P).map(Number).sort((x,y)=>x-y),pb=[];for(let i=0;i<pd.length;i+=2)pb.push({h:pd.slice(i,i+2).map(d=>`Shoot Day ${d}${isoOf(d)?' · '+wmd(isoOf(d)):''}`),c:pd.slice(i,i+2).map(d=>P[d]),n:2});if(pb.length)secs.push({t:'Paperwork',bands:pb});
    const bg=F.bought.filter(b=>!R.end[b.id]).map(b=>({n:b.n+(b.q>1?` × ${b.q}`:''),d:cp(b.dept||'')}));if(bg.length)secs.push({t:'Bought Items',pick:bg});
    const ls=F.os.flatMap(x=>x.loss.filter(l=>!R.ld[l.k]).map(l=>({n:l.item,d:[cp(l.kind),'Day '+x.d,l.what].filter(Boolean).join(' · '),g:0}))).concat(F.os.flatMap(x=>x.inc.filter(i=>!R.inc[i.id]).map(i=>({n:'Incident '+i.i,d:['Day '+x.d,i.what].filter(Boolean).join(' · '),g:1}))));
    cols('Loss And Damage',ls,[['To Settle',x=>!x.g],['Incidents To Close',x=>x.g===1]]);
    const ago=d=>{const n=diff(d,t);return plural(n,'Day')+' Late'};const grp1=(L,f)=>{const m=new Map();L.sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:0).forEach(x=>{const k=f(x.d);m.has(k)||m.set(k,[]);m.get(k).push({n:x.n,d:x.x})});return [...m]};
    const clk=[['Late',D.filter(x=>x.d<t),ago,1],['Due This Week',D.filter(x=>x.d>=t&&x.d<=later),d=>d===t?'Today':wmd(d)],['Due Later',D.filter(x=>x.d>later),wmd]].filter(x=>x[1].length).map(([h,L,f,l])=>({t:h,late:l,g:grp1(L,f)}));
    const L1=lastDay();return GroveHouse.closeout({close:R.close,last:L1,over:!!L1&&L1<t,clk,secs})}
  function src(kind){return ()=>{const c=th();let out='',lbl='';const w=typeof wmCfgB==='function'?wmCfgB():{};
    if(kind==='cast'){lbl='Cast List';const P=performers(),Wk=worked();
out=GroveHouse.plain({title:'Cast List',right:GroveHouse.cnt(P.length,'Performer')+(AG[agreement()]||''),none:'No One Named Yet',secs:[{cols:[['Name','minmax(0,1.2fr)'],['Role','minmax(0,1fr)'],['Union','minmax(0,1fr)'],['Days Worked','minmax(0,1.1fr)'],['First Day','70px'],['Last Day','70px']],g:[['Principal and Supporting',['Principal','Supporting']],['Day Players',['Day Player']],['Featured Extras and Background',['Featured Extra','Background']]].map(([g,K])=>[g,P.filter(p=>K.includes(p.kind))]).filter(g=>g[1].length).map(([g,Q])=>[g,Q.map(p=>{const W=Wk[p.key]||[];return [{b:p.name},GroveHouse.tc(p.role),p.union,W.length?`${W.length}, Day${W.length>1?'s':''} ${runs(W.map(x=>x.d))}`:'None Yet',W[0]?md(W[0].iso):'',W.length?md(W[W.length-1].iso):'']})])}]})}
    else{lbl='Close-Out';out=closeDoc(kind==='close0')}
    return {h:out,sel:out?[[kind,lbl]]:[],opt:{bw:!!w.bw,prep:''},file:typeof groveFile==='function'?groveFile(lbl):lbl}}}

  // ---------- money: refunds and sales post a credit to Expenses; a settled loss posts its cost
  function post(key,o){const X=GroveBBX;let id=o.ex;X.mutX(x=>{const cur=id&&x.ex.find(r=>r.id===id);if(o.amt==null){if(cur)x.ex=x.ex.filter(r=>r.id!==id);id=null;return}
      if(cur)Object.assign(cur,{amt:o.amtS,desc:o.desc,acct:o.acct||cur.acct});else{id=nid();x.ex.push({id,at:Date.now(),dt:today(),ven:o.ven||'',desc:o.desc,acct:o.acct||'',card:o.card||'',amt:o.amtS,rc:false,ret:o.amtS<0,wr:key})}},true);return id}

  // ---------- page plumbing
  const PAGES={'Close-Out':closeHTML,'Union':unionHTML,'Wrap Book':()=>window.GroveWBook?GroveWBook.html():''};
  const css=`
  .wr:not(.gcbx){max-width:1100px;margin:0 auto;display:flex;flex-direction:column;gap:16px;font-size:13.5px;color:#111}
  .wr-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.wr-top h1{font:600 32px "EB Garamond",serif;margin:0}.wr-top .sp{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .wr-ag{font:900 12.5px Lato,sans-serif;border:1.5px solid #111;padding:3px 8px}.wr-sub{font-weight:700;margin-top:-8px}
  .wr-btn{font:700 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;background:#fff;color:#111;border:1.5px solid #111;white-space:nowrap}.wr-btn.o{background:#bd5103;color:#fff;border-color:#bd5103;font-weight:900}
  .wr-sum{display:flex;gap:26px;flex-wrap:wrap;align-items:baseline;font-size:14px}.wr-sum b{font:600 22px "EB Garamond",serif;margin-right:6px}.wr-sum b.sm{font-size:17px;margin:0 0 0 4px}.wr-sum .bad{color:#b00012}.wr-sum .r{margin-left:auto}
  .wr-cb{display:inline-flex;gap:8px;align-items:center;font-weight:700}
  .wr-gs{display:flex;flex-direction:column;gap:8px}
  .wr-g{background:#fff;border:1px solid #ddd6c9}.wr-g>summary{cursor:pointer;list-style:none;padding:11px 16px;display:flex;gap:10px;align-items:baseline}.wr-g>summary::-webkit-details-marker{display:none}
  .wr-g>summary .car{display:inline-block;width:14px;font-weight:900;transition:transform .12s}.wr-g[open]>summary .car{transform:rotate(90deg)}.wr-g>summary b{font-size:14px}.wr-g>summary .wrc{font-size:12px;white-space:nowrap}.wr-g>summary .r{margin-left:auto}
  .wr-ox{overflow-x:auto}
  table.wr-t{border-collapse:collapse;width:100%;table-layout:fixed;border:0}
  .wr-t th{background:#fff;color:#111;font-size:10.5px;font-weight:900;text-align:left;padding:4px 16px 7px;text-transform:capitalize;border-bottom:1.5px solid #111;white-space:nowrap}
  .wr-t td{font-size:13.5px;padding:9px 16px;border-bottom:1px solid #ece4d6;vertical-align:middle;overflow-wrap:anywhere}.wr-t tr:last-child td{border-bottom:0}
  .wr-t .n{text-align:right;font-variant-numeric:tabular-nums}.wr-t td.act{text-align:right;white-space:nowrap}.wr-t .bad{color:#b00012;font-weight:700}
  .wr-t tr.dn td{text-decoration:none}.wr-t tr.dn td b,.wr-t tr.dn .wr-in{text-decoration:line-through}
  .wr-tg{display:inline-block;font-size:9.5px;font-weight:900;letter-spacing:.05em;padding:2px 6px;margin-left:6px;vertical-align:1px;white-space:nowrap;background:#f8d9dc;color:#8a0010}.wr-tg.y{background:#fbeec2;color:#6b4d00}.wr-tg.g{background:#d6ecd9;color:#1f5a28}.wr-tg.k{background:#111;color:#fff}
  td>.wr-tg:first-child{margin-left:0}
  .wr-a{color:#bd5103;font-weight:900;cursor:pointer;background:none;border:0;padding:0 0 0 10px;font-size:13px;font-family:inherit;white-space:nowrap}
  .wr-x{border:0;background:none;font-weight:900;cursor:pointer;color:#111;font-size:13px;padding:2px 6px}
  .wr-seg{display:inline-flex}.wr-seg button{font:700 12px Lato,sans-serif;padding:5px 10px;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer;margin-left:-1.5px}.wr-seg button:first-child{margin-left:0}.wr-seg button.on{background:#111;color:#fff;font-weight:900}.wr-seg button:disabled{cursor:default}
  .wr-t tr.open td:first-child{box-shadow:inset 4px 0 0 #bd5103}
  .wr-of{font-weight:700}
  .wr-ck{width:16px;height:16px;accent-color:#bd5103;vertical-align:middle;cursor:pointer;margin:0}.wr-ckl{display:inline-flex;gap:6px;align-items:center;font-weight:700;cursor:pointer}
  .wr-fld{font:inherit;font-size:13px;border:1.5px solid #c9c0b0;background:#fff;padding:4px 6px;color:#111;box-sizing:border-box}.wr-fld.n{text-align:right}
  .wr-in{width:100%;box-sizing:border-box;font:inherit;border:1.5px solid transparent;background:transparent;padding:4px 6px;color:#111}.wr-in.b{font-weight:700}.wr-in:hover:not(:disabled),.wr-in:focus{border-color:#c9c0b0;outline:0;background:#fff}
  .wr-add{width:100%;box-sizing:border-box;font:inherit;border:1.5px solid transparent;background:transparent;padding:6px;color:#111}.wr-add:focus{outline:0;border-color:#bd5103;background:#fff}.wr-add::placeholder{color:#111;font-style:italic;opacity:1}
  .wr-empty{background:#fff;border:1px solid #ddd6c9;padding:22px;text-align:center;font-weight:700}
  .wr-prh{display:flex;align-items:baseline;gap:12px;margin-bottom:10px}.wr-prh h1{font:600 22px "EB Garamond",serif;margin:0}.wr-prh b{font:900 11px Lato,sans-serif;text-transform:capitalize}.wr-prh span{font:700 11px Lato,sans-serif;margin-left:auto}
  .wr-pt{width:100%;border-collapse:collapse;margin-bottom:10px}.wr-pt th{background:var(--th);color:#fff;font:900 10.5px Lato,sans-serif;text-align:left;padding:5px 7px;border:1px solid var(--th)}.wr-pt td{border:1px solid #d9d2c4;padding:5px 7px;font-size:11px;vertical-align:top}
  .wr-pt td.pl{font-style:italic}.wr-pt .bx{display:inline-block;width:11px;height:11px;border:1.5px solid #111}
  .pgx.bw .wr-pt th{background:#111;border-color:#111}
  .wr-ph3{font:600 15px "EB Garamond",serif;margin:8px 0 4px}
  .wr-ptabs{display:none}
  @media(max-width:700px){.wrap.wr-on{grid-template-columns:0 1fr auto}.wrap.wr-on .side{overflow:hidden;border:0;padding:0}.wrap.wr-on .main{padding:12px 10px 40px}
    .wr-ptabs{display:flex;border-bottom:2px solid #111;margin-bottom:4px}.wr-ptabs button{flex:1;border:0;background:none;font:700 13px Lato,sans-serif;padding:9px 4px;border-bottom:4px solid transparent;margin-bottom:-2px;color:#111}.wr-ptabs button.on{border-bottom-color:#bd5103}
    .wr-top h1{font-size:26px}.wr-sum{gap:14px}.wr-sum .r{margin-left:0}
    .wr-ox table.wr-t{min-width:0!important;display:block}.wr-t colgroup,.wr-t thead{display:none}.wr-t tbody{display:block}
    .wr-t tr{display:flex;flex-wrap:wrap;gap:6px 12px;padding:10px 12px;border-bottom:1px solid #ece4d6;align-items:center}.wr-t tr:last-child{border-bottom:0}
    .wr-t td{display:block;padding:0;border:0!important}.wr-t td:empty{display:none}.wr-t td.m{flex:1 1 62%}.wr-t td.act{margin-left:auto}.wr-t tr.open{box-shadow:inset 4px 0 0 #bd5103}.wr-t tr.open td:first-child{box-shadow:none}}`;
  function addCss(){if(document.getElementById('wrCss'))return;const s=document.createElement('style');s.id='wrCss';s.textContent=css;document.head.appendChild(s)}
  const pageOn=p=>p!=='Union'||unionOn();
  function ptabs(){const P=['Close-Out','Union','Wrap Book'].filter(pageOn);return P.length>1?`<nav class="wr-ptabs">${P.map(p=>`<button class="${p===page?'on':''}" onclick="go('${p}')">${p}</button>`).join('')}</nav>`:''}
  {const _r=render;render=function(){
    // a redraw (a save coming back, a teammate's change) keeps the field being typed in
    const M0=document.getElementById('main');const f=M0&&document.activeElement&&M0.contains(document.activeElement)&&document.activeElement.dataset&&document.activeElement.dataset.k?{k:document.activeElement.dataset.k,v:document.activeElement.value,s:document.activeElement.selectionStart,t:document.activeElement.selectionEnd}:null;
    _r();{const w=document.querySelector('.wrap');if(w)w.classList.toggle('wr-on',ON())}if(!ON())return;addCss();const h0=H();
    if(h0&&h0.sensCan('money','v')&&!h0._sensOn.money){h0.sensLoad('money').then(()=>render())}
    if(!pageOn(page))page='Close-Out';const fn=PAGES[page]||closeHTML;const sy=main.scrollTop;
    main.innerHTML=`<div class="wr">${ptabs()}${fn()}</div>`;main.querySelectorAll('.wr-t tbody tr').forEach(tr=>{const c=[...tr.children].find(td=>td.querySelector('b,.wr-in,.wr-add'));if(c)c.classList.add('m')});panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';main.scrollTop=sy;
    if(f){const el=main.querySelector(`[data-k="${CSS.escape(f.k)}"]`);if(el){el.value=f.v;el.focus();try{el.setSelectionRange(f.s,f.t)}catch(x){}}}}}

  // ---------- the Production Timeline shows the close date and the deadlines (read-only there)
  if(window.GroveTL)GroveTL.provide(h=>{if(!h.canSee('wrap'))return [];const R=rec(h);const L=[];
    if(R.close)L.push({name:'Wrap close-out',d:R.close,stage:'phys',imp:'desk',src:'Wrap',go:"GroveShell.tool('wrap','Close-Out')"});
    for(const x of R.dl)if(x.d&&!x.done)L.push({name:x.n,d:x.d,stage:'phys',imp:'desk',src:'Wrap',go:"GroveShell.tool('wrap','Close-Out')"});return L});

  window.GroveWrap={pageOn,rec,addCss,
    // the Hub's tile line and badge
    sub(h){const R=rec(h);const n=R.dl.filter(x=>!x.done).length;return R.close?`Close by ${md(R.close)}`:n?plural(n,'deadline'):'Close-out · union · wrap book'},
    // rec 134: the badge is Close-Out's own open count, worked out by the same function
    due(h){const R=rec(h);if(h&&h===H())return badge();const wk=I(new Date(Date.now()+7*864e5));return R.dl.filter(x=>!x.done&&x.d&&x.d<=wk).length+(R.close&&R.close<=wk?1:0)},
    tog(k,on){open.set(k,!!on)},
    set(k,v){mut(o=>{if(k==='close'){if(v&&!D0(v))return false;o.close=v||''}})},
    dlAdd(n){mut(o=>{o.dl.push({id:nid(),n:String(n).trim(),d:'',done:false})});open.set('dl',true);setTimeout(()=>{const i=document.querySelector('.wr-add[aria-label="Add a deadline"]');if(i)i.focus()},30)},
    dl(id,k,v){mut(o=>{const x=o.dl.find(y=>y.id===id);if(!x)return false;if(k==='n'){x.n=String(v).trim()||x.n}else if(k==='d'){x.d=v&&D0(v)?v:''}else if(k==='done'){x.done=!!v}})},
    dlDel(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Delete? Click again';return}mut(o=>{o.dl=o.dl.filter(y=>y.id!==id)})},
    // a bought item ends as Kept, Returned or Sold; clicking the chosen one again clears it. Clearing or Kept takes back any credit it posted.
    end(id,k){const R=rec();const cur=R.end[id]||'';const v=cur===k?'':k;mut(o=>{if(v)o.end[id]=v;else delete o.end[id]});
      if(v==='kept'||!v){const M=mny();const m=M.end[id];if(m&&m.ex&&editBooks()){post('end:'+id,{ex:m.ex,amt:null});delete M.end[id];putM(M);soon()}}
      else{const M=mny();const m=M.end[id];if(m&&m.ex&&m.amt!=null&&editBooks()){const b=safe(()=>GroveNeeds.wrapFacts().bought.find(x=>x.id===id),null);if(b){m.ex=post('end:'+id,{ex:m.ex,amt:m.amt,amtS:-Math.abs(m.amt),desc:`${b.n} · ${v==='sold'?'sold':'returned'}`,acct:b.acct,card:b.card,ven:b.from});putM(M);soon()}}}},
    endAmt(id,v){if(!editBooks())return;const R=rec();const k=R.end[id];if(k!=='ret'&&k!=='sold')return;const b=safe(()=>GroveNeeds.wrapFacts().bought.find(x=>x.id===id),null);if(!b)return;
      const n=num(v);if(String(v).trim()!==''&&n==null){toast('Type an amount like 24.99');soon();return}
      const M=mny();const m=M.end[id]=Object.assign({},M.end[id]||{});m.amt=n;m.ex=post('end:'+id,{ex:m.ex,amt:n,amtS:n==null?0:-Math.abs(n),desc:`${b.n} · ${k==='sold'?'sold':'returned'}`,acct:b.acct,card:b.card,ven:b.from});
      if(n==null){delete M.end[id]}putM(M);soon()},
    ldSet(k,on){mut(o=>{if(on)o.ld[k]=1;else delete o.ld[k]})},
    ldAmt(k,v){if(!editBooks())return;const n=num(v);if(String(v).trim()!==''&&n==null){toast('Type an amount like 45.00');soon();return}const M=mny();const m=M.ld[k]=Object.assign({},M.ld[k]||{});
      const L=safe(()=>GroveOnset.wrapFacts().flatMap(x=>x.loss.map(l=>Object.assign({d:x.d},l))).find(l=>l.k===k),null);if(!L)return;
      m.amt=n;m.ex=post('ld:'+k,{ex:m.ex,amt:n,amtS:n==null?0:Math.abs(n),desc:`${L.item} · ${String(L.kind).toLowerCase()} (Day ${L.d})`,acct:m.acct||''});if(n==null&&!m.acct)delete M.ld[k];putM(M);soon()},
    ldAcct(k,v){if(!editBooks())return;const M=mny();const m=M.ld[k]=Object.assign({},M.ld[k]||{});m.acct=v||'';if(m.ex)GroveBBX.mutX(x=>{const r=x.ex.find(z=>z.id===m.ex);if(r)r.acct=m.acct},true);putM(M);soon()},
    incSet(id,on){mut(o=>{if(on)o.inc[id]=1;else delete o.inc[id]})},
    unDone(k,on){mut(o=>{if(on)o.un.done[k]=Date.now();else delete o.un.done[k]})},
    unAdd(n){mut(o=>{o.un.extra.push({id:nid(),n:String(n).trim()})});setTimeout(()=>{const i=document.querySelector('.wr-add[aria-label="Add an item"]');if(i)i.focus()},30)},
    unName(k,v){const id=String(k).slice(2);mut(o=>{const x=o.un.extra.find(y=>y.id===id);if(!x)return false;x.n=String(v).trim()||x.n})},
    unDel(k,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Delete? Click again';return}const id=String(k).slice(2);mut(o=>{o.un.extra=o.un.extra.filter(y=>y.id!==id);delete o.un.done[k]})},
    printClose(){GrovePrint.print(src('close'))},printCast(){GrovePrint.print(src('cast'))},
    // tests
    _facts:()=>facts(),_counts:()=>counts(facts()),_src:k=>src(k)()};
})();
