/* Festival Path (was Festival Planning Comparison; agreed Dec 22 with Arsh Dhillon). A no gives a move, not a wait. Holding ends on one date, unless the goal is Big Premiere. Facts: the Claude Doc "Festival Research: Shorts" and The Grove's festival library.
   The film and its own dates are the sample's. lc = the 2028 cycle isn't posted, so the last cycle's date stands in, marked.
   need: 'intl' = lost only after a screening ABROAD; 'ny' = lost only after one in New York. off = can't be online before it screens. o = order of answers. */
const TODAY='2026-12-22',FF0={lock:'2027-01-22',rt:24,online:'2028-04-01'};
const FS={
 qz:{n:'Quinzaine',o:1,an:'Around April 2027',dl:[['2027-02-28','€35'],['2027-03-05','€42']],sc:'2027-05-11',se:'2027-05-22',need:'intl',abroad:1,off:1,cap:29,major:1},
 tr:{n:'Tribeca',osc:1,o:2,an:'By Mid-April 2027',dl:[['2027-02-03','$80']],sc:'2027-06-03',se:'2027-06-12',need:'ny',ny:1,cap:39.98,major:1,note:'Get the student discount code first. Ask if a temporary mix is fine.'},
 ps:{n:'Palm Springs ShortFest',osc:1,o:3,an:'May 14, 2027',dl:[['2027-02-07','']],sc:'2027-06-22',se:'2027-06-28',cap:40},
 lo:{n:'Locarno',osc:1,o:4,dl:[['2027-02-18','CHF 40'],['2027-04-08','CHF 60'],['2027-04-22','CHF 80']],mon:'2027-08',need:'intl',abroad:1,cap:59,major:1},
 te:{n:'Telluride',o:5,dl:[['2027-07-01','$35']],mon:'2027-09',off:1,cap:59.98,major:1},
 sl:{n:'St. Louis',o:6,an:'Sep 1, 2027',dl:[['2027-03-15','$35'],['2027-05-10','$45'],['2027-07-12','$65'],['2027-08-02','$80']],sc:'2027-11-04',se:'2027-11-14',cap:39.98,osc:1},
 sf:{n:'Santa Fe',o:7,an:'Sep 9, 2027',dl:[['2027-03-04','$35'],['2027-05-06','$45'],['2027-06-03','$50'],['2027-07-01','$75']],sc:'2027-10-13',se:'2027-10-18',cap:39.98,osc:1,nr:1},
 su:{n:'Sundance',osc:1,o:8,an:'December 2027',lc:1,dl:[['2027-07-13','$55'],['2027-08-03','$75'],['2027-08-31','$95']],mon:'2028-01',cap:49.98,major:1},
 sx:{n:'SXSW',osc:1,o:9,an:'Early 2028',lc:1,dl:[['2027-09-15','$70'],['2027-10-01','$90']],mon:'2028-03',off:1,cap:39.98,major:1},
 t8:{n:'Tribeca 2028',osc:1,o:10,an:'Around April 2028',lc:1,dl:[['2028-02-03','$80']],mon:'2028-06',need:'ny',ny:1,cap:39.98,major:1},
 p8:{n:'Palm Springs 2028',osc:1,o:11,an:'Around May 2028',lc:1,dl:[['2028-02-07','']],mon:'2028-06',cap:40}};
const GOALS=[['p','Big Premiere'],['a','Awards'],['b','Buyers and Sales'],['u','Audiences'],['h','Home City'],['s','School and Grading']];
const mk=(n,first,goal,ids)=>({n,first,goal,ids,dl:{},ans:{},sent:{}});
const PLANS=[mk('Spring 2027 First','tr','a',['qz','tr','ps','lo','te','sl','sf','su','sx']),mk('Hold for Sundance','su','p',['te','su','sx','t8','p8'])];
{const dt=x=>new Date(x+'T12:00'),mdy=x=>dt(x).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),mdS=x=>dt(x).toLocaleDateString('en-US',{month:'short',day:'numeric'}),wmd=x=>dt(x).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
 const at=k=>FS[k].sc||FS[k].mon+'-15',and=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1],nm=k=>FS[k].n;
 const scr=k=>{const f=FS[k];return f.sc?`${mdS(f.sc)}–${f.sc.slice(5,7)===f.se.slice(5,7)?+f.se.slice(8):mdS(f.se)}, ${f.sc.slice(0,4)}`:dt(at(k)).toLocaleDateString('en-US',{month:'long',year:'numeric'})};
 let film={...FF0},cur=0,wi=null,undo=[];
 const open1=(p,f,k)=>FS[k].dl.filter(d=>d[0]>=f.lock);
 const dlOf=(p,f,k)=>{const L=open1(p,f,k);return L.find(d=>d[0]===p.dl[k])||L[0]||null};
 /* does a yes from k cost the film g? a screening abroad ends an international premiere, one in New York ends New York's */
 const costs=(k,g)=>g!==k&&at(g)>at(k)&&((FS[g].need==='intl'&&FS[k].abroad)||(FS[g].need==='ny'&&FS[k].ny));
 function walk(p,f){const ids=[...p.ids].sort((a,b)=>FS[a].o-FS[b].o),got=ids.filter(k=>p.ans[k]==='in');
  const why=k=>f.rt>FS[k].cap?`The film is over its ${Math.ceil(FS[k].cap)}-minute limit`:!p.sent[k]&&!p.ans[k]&&!dlOf(p,f,k)?'It closes before the picture lock':FS[k].off&&f.online&&f.online<at(k)?'The film would already be online':(g=>g?`${nm(g)} said yes`:'')(got.find(g=>costs(g,k)));
  const R=ids.map(k=>({k,f:FS[k],st:p.ans[k]||'',shut:p.ans[k]==='in'?'':why(k),dl:dlOf(p,f,k)}));
  const live=R.filter(r=>!r.shut&&r.st!=='no');const major=got.some(k=>FS[k].major);
  /* the date holding ends: when the first festival that isn't a major answers, else after the one it's held for */
  const end=p.goal==='p'?null:live.find(x=>!x.f.major&&x.f.o>FS[p.first].o)||live.find(x=>x.k===p.first)||null;
  R.forEach((r,i)=>{const k=r.k,c=live.filter(x=>!x.st&&costs(k,x.k)).map(x=>nm(x.k)),nx=R.slice(i+1).find(x=>!x.shut&&!x.st);
   const big=p.goal==='p'&&!FS[k].major&&!major&&live.some(x=>x.f.major&&!x.st&&x.f.o>r.f.o);const early=!FS[k].major&&!major&&p.first!==k&&at(k)<at(p.first)&&live.some(x=>x.k===p.first&&!x.st);
   /* a line under a yes only when it changes something */
   r.yes=[early||big?'Turn It Down':`Screens ${scr(k)}`];if(early)r.yes.push(`The first screening is held for ${nm(p.first)}`);else if(big)r.yes.push('The premiere is held for a major');else{if(!FS[k].major&&!major&&(!end||r.f.o<=end.f.o))r.yes.push('Premiere here if no major has said yes');if(c.length)r.yes.push(`Closes ${and(c)}`)}
   if(k==='su'&&live.some(x=>x.k==='sx'&&!x.st))r.yes.push('Skip its online screenings until SXSW answers');
   /* a no says what to do. Big Premiere is the one goal that keeps holding for the next major */
   const off=live.filter(x=>x.f.off&&!x.st).pop();
   r.no=p.goal==='p'&&!major?(nx?(FS[nx.k].major?`Hold for ${nm(nx.k)}`:`Hold until ${nm(nx.k)} answers`):'Send it to every festival that fits')
    :k==='lo'&&live.some(x=>!x.st&&x.f.o>r.f.o)?'Say yes to festivals abroad too'
    :off&&off.k===k&&!live.some(x=>!x.st&&x.f.o>r.f.o)?`Release it online ${mdS(f.online)}`
    :end&&r.f.o<end.f.o&&!major?(nx&&nx.f.major?`${nm(nx.k)} can still premiere it`:`Get ready to stop holding ${(end.f.an||'').replace(/, \d{4}$/,'')}`)
    :end&&r.k===end.k&&!major?'Stop holding anyway'
    :!FS[k].major?'Add another festival that’s open':''});
  const todo=R.filter(r=>!r.shut&&!r.st&&!p.sent[r.k]&&r.dl).sort((a,b)=>a.dl[0].localeCompare(b.dl[0]));
  const wait=R.filter(r=>!r.shut&&!r.st&&p.sent[r.k]);
  const lo=live.some(x=>!x.st&&x.f.need==='intl'&&end&&x.f.o>end.f.o),sx=live.filter(x=>x.f.off&&!x.st&&end&&x.f.o>end.f.o).pop();
  const stop=end&&!major?{k:end.k,d:end.f.an||'',t:`Play every ${lo?'U.S. ':''}festival that says yes. ${sx?`Stay offline until ${nm(sx.k)} is over.`:''}`}:null;
  return {R,todo,wait,major,got,stop}}
 const nextOf=(p,w)=>{const t=w.todo[0];if(t)return {h:`Submit to ${nm(t.k)}`,d:`By ${wmd(t.dl[0])}${t.f.lc?', last cycle’s date':''}`,fee:t.dl[1]||'Fee Not Posted',note:t.f.note||'',then:w.todo.slice(1,4),k:t.k};
  const r=w.wait[0];if(r)return {h:`Wait for ${nm(r.k)}`,d:r.f.an||'Answer Date Not Posted',fee:'',note:'',then:[],k:''};return {h:'Send It to Every Festival That Fits',d:'',fee:'',note:'',then:[],k:''}};
 const other=(p,w)=>{const o=PLANS.find(x=>x!==PLANS[cur]);if(!o)return null;const lose=p.ids.filter(k=>!o.ids.includes(k)).sort((a,b)=>FS[a].o-FS[b].o),gain=o.ids.filter(k=>!p.ids.includes(k)),d=walk({...o,ans:{},sent:{}},film).todo[0];const late=at(o.first)>at(p.first);
  return {t:`If You Choose ${o.n} Instead`,a:late?`You give up ${and(lose.map(nm))}.`:`You add ${and(gain.sort((a,b)=>FS[a].o-FS[b].o).map(nm))}.`,b:d?`${late?'You can switch until':'Decide by'} ${mdy(d.dl[0])}, when ${nm(d.k)} closes${late?', if the film hasn’t screened':''}.`:''}};
 const meta=r=>r.dl?`Due ${mdy(r.dl[0])}${r.f.lc?', last cycle’s date':''} • ${r.dl[1]||'Fee not posted'}`:'';
 const chip=(k,p)=>(FS[k].major?'<em>Reach</em>':FS[k].nr?'<em class="k-nr">No Rate Published</em>':'<em class="k-rl">Realistic</em>')+(p.goal==='a'&&FS[k].osc?'<i class="k-os">Oscar-Qualifying</i>':'');
 const stopH=(w,k)=>w.stop&&w.stop.k===k?`<div class="k-stop"><b>${e(w.stop.d)}</b><i></i><div><h3>Stop Holding</h3><p>${e(w.stop.t)}</p></div></div>`:'';
 const noH=t=>t?`<p class="k-no"><b>If No</b>${e(t)}</p>`:'';
 const when=r=>r.f.an||'Answer Date Not Posted';
 D.plans=()=>{const p=PLANS[cur],w=walk(p,film),N=nextOf(p,w),X=other(p,w),L=w.R.filter(r=>!r.shut),T='Festival Path';
  return {run:T,b:[{h:hd(T,FILM,`<b>${e(p.n)}</b>First Screening Held for ${e(nm(p.first))}<br>Goal: ${GOALS.find(g=>g[0]===p.goal)[1]}`).replace('class="hd"','class="hd k-hd"')},
   {h:`<section class="k-nx"><div><small>Do This Next</small><h2>${e(N.h)}</h2>${N.note?`<p>${e(N.note)}</p>`:''}</div><div class="k-nxd"><b>${e(N.d)}</b><b class="k-fe">${e(N.fee)}</b></div>${N.then.length?`<div class="k-th"><b>Then</b>${N.then.map(t=>`<span>${e(nm(t.k))}, ${mdS(t.dl[0])}</span>`).join('')}</div>`:''}</section>`},
   {k:'ch',h:'<div class="k-ps k-psh"><span>Answers</span><span></span><span>Festival</span><span>If Yes, Accept</span></div>'},
   ...L.map((r,i)=>({k:'row',h:`<div class="k-ps${L.length>7?' k-tt':''}${r.k===p.first?' k-lead':''}${r.st==='in'?' k-got':''}${i===L.length-1?' k-end':''}"><div class="k-wn">${e(when(r))}</div><i class="k-sp"></i><div class="k-fe1"><h3>${e(nm(r.k))}</h3>${chip(r.k,p)}<small>${e(meta(r))}</small>${r.st==='in'?'':r.st==='no'?'<p class="k-no"><b>Said No</b></p>':noH(r.no)}</div><div class="k-ye"><b>${r.st==='in'?`Accepted, Screens ${scr(r.k)}`:e(r.yes[0])}</b>${(r.st==='in'?[]:r.yes.slice(1)).map(x=>`<span>${e(x)}</span>`).join('')}</div></div>`+stopH(w,r.k)})),
   ...(X?[{h:`<section class="k-ot"><h3>${e(X.t)}</h3><p>${e(X.a)}<br>${e(X.b)}</p></section>`}]:[])]}};
 /* ---- on screen: Festival Plan > Plan > Path */
 const clone=p=>JSON.parse(JSON.stringify(p));
 const save=()=>{undo.push(JSON.stringify([PLANS,cur,film]));if(undo.length>40)undo.shift()};
 const setFirst=(p,k)=>{p.first=k;p.ids=p.ids.filter(g=>p.ans[g]||at(g)>=at(k));if(!p.ids.includes(k))p.ids.push(k)};
 const KIND=[['in','You Get Into'],['no','You Don’t Get Into'],['drop','You Drop'],['lock','Picture Lock Is'],['rt','Runtime Is'],['online','It Goes Online']];
 function trial(){const p=clone(PLANS[cur]),f={...film};if(wi&&wi.v){if(wi.k==='in'||wi.k==='no')p.ans[wi.v]=wi.k;else if(wi.k==='drop')p.ids=p.ids.filter(g=>g!==wi.v);else f[wi.k]=wi.k==='rt'?+wi.v:wi.v}return {p,f}}
 window.scrHTML=()=>{const on=!!(wi&&wi.v),{p,f}=trial(),w=walk(p,f),N=nextOf(p,w),X=other(p,w),b0=on?walk(PLANS[cur],film):null;
  const sel=(s,O,v,al)=>`<select class="fin" data-s="${s}" aria-label="${al}">${O.map(([a,b])=>`<option value="${a}" ${String(a)===String(v)?'selected':''}>${b}</option>`).join('')}</select>`;
  const btn=(s,t,c,al)=>`<button type="button" data-s="${s}" class="${c||''}" ${al?`aria-label="${al}"`:''}>${t}</button>`;
  const L=w.R.filter(r=>!r.shut),S=w.R.filter(r=>r.shut),was=k=>b0&&(b0.R.find(r=>r.k===k)||{}).shut;
  const out=Object.keys(FS).filter(k=>!p.ids.includes(k)).sort((a,b)=>FS[a].o-FS[b].o);
  const row=(r,i)=>{const O=open1(p,f,r.k);return `<div class="k-ps${r.k===p.first?' k-lead':''}${r.st==='in'?' k-got':''}${i===L.length-1?' k-end':''}"><div class="k-wn">${e(when(r))}</div><i class="k-sp"></i><div class="k-fe1"><h3>${e(nm(r.k))}</h3>${chip(r.k,p)}
    <div class="k-ctl">${O.length>1&&!p.sent[r.k]?sel('dl_'+r.k,O.map(d=>[d[0],`Due ${mdS(d[0])} • ${d[1]||'Fee not posted'}`]),r.dl&&r.dl[0],'Deadline for '+nm(r.k)):`<small>${e(p.sent[r.k]?'Submitted':meta(r).replace(', last cycle’s date',''))}</small>`}${r.f.lc&&!p.sent[r.k]?'<small>Last cycle’s date</small>':''}</div>
    ${r.st?'':noH(r.no)}</div>
    <div class="k-ye"><b>${r.st==='in'?`Accepted, Screens ${scr(r.k)}`:r.st==='no'?'Said No':e(r.yes[0])}</b>${(r.st?[]:r.yes.slice(1)).map(x=>`<span>${e(x)}</span>`).join('')}</div>
    <div class="k-ans" role="group" aria-label="${e(nm(r.k))}’s answer">${on?'':btn('in_'+r.k,'In',r.st==='in'?'on':'',nm(r.k)+' said yes')+btn('no_'+r.k,'Not In',r.st==='no'?'on':'',nm(r.k)+' said no')+btn('sk_'+r.k,'Skip','q','Skip '+nm(r.k))}</div></div>`};
  const vI=!wi?'':['in','no','drop'].includes(wi.k)?`<select class="fin" data-s="wv" aria-label="Festival"><option value="">Choose a festival</option>${PLANS[cur].ids.slice().sort((a,b)=>FS[a].o-FS[b].o).filter(k=>!PLANS[cur].ans[k]).map(k=>`<option value="${k}" ${wi.v===k?'selected':''}>${nm(k)}</option>`).join('')}</select>`:wi.k==='rt'?`<input class="fin" type="number" min="1" max="60" data-s="wv" aria-label="Minutes" placeholder="Minutes" value="${wi.v||''}">`:`<input class="fin" type="date" data-s="wv" aria-label="Date" value="${wi.v||film[wi.k]}">`;
  return `<div class="scr"><div class="k-sh1"><h1>Plan</h1>${btn('undo','Undo',undo.length?'':'dis')}</div>
   <div class="sbox hd2"><label>Plan${sel('plan',PLANS.map((q,i)=>[i,q.n]),cur,'Plan')}</label>${btn('new','+ Plan')}<label>Goal${sel('goal',GOALS,p.goal,'Goal')}</label><label>First Screening${sel('first',Object.keys(FS).filter(k=>!p.ans[k]).map(k=>[k,nm(k)]).concat(p.ans[p.first]?[[p.first,nm(p.first)]]:[]),p.first,'First screening')}</label><label>Picture Lock<b class="fx">${mdy(f.lock)}</b></label><label>Planned Online Release<b class="fx">${mdy(f.online)}</b></label></div>
   <section class="k-nx"><div><small>Do This Next</small><h2>${e(N.h)}</h2>${N.note?`<p>${e(N.note)}</p>`:''}</div><div class="k-nxd"><b>${e(N.d)}</b><b class="k-fe">${e(N.fee)}</b></div>${N.k&&!on?btn('sent_'+N.k,'Mark Submitted','o','Mark '+nm(N.k)+' submitted'):''}</section>
   <div class="sbox wif${on?' on':''}"><div class="wl"><b>What If</b>${sel('wk',KIND,wi?wi.k:'in','What if')}${wi?vI:`<select class="fin" data-s="wv" aria-label="Festival"><option value="">Choose a festival</option>${PLANS[cur].ids.slice().sort((a,b)=>FS[a].o-FS[b].o).filter(k=>!PLANS[cur].ans[k]).map(k=>`<option value="${k}">${nm(k)}</option>`).join('')}</select>`}${on?btn('keep','Keep It','o')+btn('disc','Discard'):''}</div></div>
   <div class="sbox k-pth${on?' k-try':''}"><div class="k-ps k-psh"><span>Answers</span><span></span><span>Festival</span><span>If Yes, Accept</span><span></span></div>${L.map((r,i)=>row(r,i)+stopH(w,r.k)).join('')}
    ${S.length?`<div class="k-cls"><h3>Closed</h3>${S.map(r=>`<div class="${on&&!was(r.k)?'k-nw':''}"><b>${e(nm(r.k))}</b><span>${e(r.shut)}</span></div>`).join('')}</div>`:''}
    ${on?'':`<div class="k-addf"><select class="fin" data-s="add" aria-label="Add a festival"><option value="">+ Festival</option>${out.map(k=>`<option value="${k}">${nm(k)}</option>`).join('')}</select></div>`}</div>
   ${X?`<section class="sbox k-ot"><h3>${e(X.t)}</h3><p>${e(X.a)}<br>${e(X.b)}</p></section>`:''}</div>`};
 window.scrOn=ev=>{const x=ev.target.closest('[data-s]');if(!x)return '';const s=x.dataset.s,B=x.tagName==='BUTTON',p=PLANS[cur];
  if(ev.type==='click'){if(!B)return '';if(s==='undo'){if(!undo.length)return '';const [P,c,f]=JSON.parse(undo.pop());PLANS.splice(0,PLANS.length,...P);cur=c;film=f;wi=null;return s}
   if(s==='disc'){wi=null;return 'wk'}if(s==='keep'){save();const t=trial();PLANS[cur]=t.p;film=t.f;wi=null;return 'wk'}
   if(s==='new'){save();const q=clone(p);q.n=`Plan ${PLANS.length+1}`;PLANS.push(q);cur=PLANS.length-1;wi=null;return 'plan'}
   const [a,k]=s.split('_');save();if(a==='in'||a==='no'){if(p.ans[k]===a)delete p.ans[k];else p.ans[k]=a}if(a==='sk'){p.ids=p.ids.filter(g=>g!==k);delete p.ans[k];if(p.first===k){const n=p.ids.filter(g=>FS[g].major).sort((a,b)=>FS[a].o-FS[b].o)[0]||p.ids[0];if(n)p.first=n}return 'add'}if(a==='sent'){p.sent[k]=1;const n=nextOf(p,walk(p,film));return n.k?'sent_'+n.k:'undo'}return s}
  if(ev.type==='change'&&!B){const v=x.value;if(s==='plan'){cur=+v;wi=null;return s}if(s==='wk'){wi={k:v,v:''};return s}if(s==='wv'){wi={k:wi?wi.k:'in',v};return s}
   if(!v)return '';save();if(s==='goal')p.goal=v;if(s==='first')setFirst(p,v);if(s==='add')p.ids.push(v);if(s.startsWith('dl_'))p.dl[s.slice(3)]=v;return s}return ''}}
