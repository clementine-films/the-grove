// ================= WIRING =================
const PAGEF={Budget:budgetPage,First:firstV,Incoming:incV,Analysis:analysisV,Expenses:expV,'Cost Report':costV,'Cash Flow & Financing':cashV,Setup:setupV,'Print & Reports':printV};
const MODALS={
 keys:()=>mh('Keys')+`<div class="mb"><div class="keys">${KEYS.map(([h,L])=>`<h5>${h}</h5>`+L.map(([k,t])=>`<div><span class="kbd">${k}</span><span>${t}</span></div>`).join('')).join('')}</div></div>`,
 ver:m=>mh(m.rev?'Name The New Version':'Name This Version')+`<div class="mb"><input class="in" id="vname" value="${esc(m.v)}" data-i="noop"></div><div class="mf"><button class="btn" data-a="mx" id="vx">Cancel</button><button class="btn o" data-a="vgo" id="vgo">Add</button></div>`,
 split:()=>mh('Split')+`<div class="mb">${['Schedule','Producer Hat · Scenarios','Production & Set Needs','Call Sheets','People'].map((t,i)=>`<button class="btn" data-a="splitgo" data-v="${t}" id="sp-${i}" style="width:100%">${t} Beside The Budget</button>`).join('')}</div>`,
 spent:m=>mh('Spent · '+esc(m.v))+`<div class="mb">${tbl([['Date','80px'],['Vendor','minmax(0,1fr)'],['Card','minmax(0,1fr)'],['Amount','90px',{n:1}]],S.exp.filter(e=>e.d.toLowerCase().includes(m.v.split(' ')[0].toLowerCase())||(m.v==='Orchard · site fee'&&e.acct==='3512')).map(e=>({c:[e.dt.slice(5),esc(e.v),esc(e.card),money(e.amt)]})))}</div><div class="mf"><button class="btn" data-a="toexp" id="toexp">Open In Expenses</button></div>`,
 actual:m=>mh('Actual · '+m.v+' '+esc(catName(m.v)))+`<div class="mb">${tbl([['Date','80px'],['Vendor','minmax(0,1fr)'],['Account','90px'],['Amount','90px',{n:1}]],S.exp.filter(e=>catOf(e.acct)===m.v).map(e=>({c:[e.dt.slice(5),esc(e.v),e.acct,money(e.amt)]})))}</div><div class="mf"><button class="btn" data-a="toexp" id="toexp">Open In Expenses</button></div>`,
 stmt:m=>{const L=STMT.filter(x=>x[1]===S.cards[m.c].n);return mh('Statement · '+esc(S.cards[m.c].n))+`<div class="mb">${L.length?tbl([['Date','70px'],['Statement Says','minmax(0,1fr)'],['Amount','90px',{n:1}]],L.map(x=>({c:[x[0],x[2],money(x[3])]}))):'<p>No statement lines yet.</p>'}</div>`},
 photo:()=>mh('Receipt Photo')+`<div class="mb"><div style="border:1.5px dashed #111;height:180px;display:grid;place-items:center;font-weight:700">Drop A Photo Or Take One</div></div><div class="mf"><button class="btn" data-a="mx" id="phx">Cancel</button><button class="btn o" data-a="phgo" id="phgo">Add Photo</button></div>`};
const fold=k=>S.open[k];
const PG=v=>{S.page=v;S.sel=null;S.dock=null;S.pop=null;S.add=null;S.isel=null;S.esel=null;S.del=null;M.scrollTop=0};
const A={
 page(e){PG(e.dataset.v);if(S.page==='Budget'&&S.m==='blank'&&!S.L0done)S.page='First';main()},sub(e){S.sub[e.dataset.p]=e.dataset.v;S.isel=null;S.esel=null;main()},
 toast(e){toast((e.dataset.t||'')+' opens there')},split(){S.md={k:'split'};modal()},splitgo(e){S.md=null;modal();toast(e.dataset.v+' opens beside the Budget')},keys(){S.md={k:'keys',w:1};modal()},mx(){S.md=null;modal()},
 fold(e){const k=e.dataset.k;S.open[k]=!S.open[k];main()},
 pop(e,ev){ev&&ev.stopPropagation();const k=e.dataset.k;S.pop=S.pop&&S.pop.k===k?null:{k};main()},popx(){S.pop=null;main()},
 lvl(e){const l=e.dataset.l;S.lvl=l;S.sel=null;if(S.dock==='line')S.dock=null;S.add=null;S.pop=null;S.selr=null;main()},
 row(e){const l=e.dataset.l,v=e.dataset.v;if(S.selr===v||ph()){S.lvl=l;if(l==='cat')S.cat=v;else{S.acct=v;S.cat=catOf(v)}S.selr=null;S.sel=null;S.add=null;if(S.dock==='line')S.dock=null;M.scrollTop=0}else S.selr=v;main()},
 line(e,ev){const t=ev&&ev.target;if(t&&t!==e&&t.closest('input,select,button'))return;S.sel=e.dataset.id;main()},
 dots(e){S.sel=e.dataset.id;S.dock='line';S.pt='Money';S.del=null;main()},pt(e){S.pt=e.dataset.v;main()},
 close(){S.dock=null;S.newv=0;main()},pfold(e){S.fold=S.fold||{};S.fold[e.dataset.id]=!S.fold[e.dataset.id];main()},
 items(e){const id=e.dataset.id,r=LN()[S.acct].find(x=>x.id===id);if(!(r.sub&&r.sub.length)){ed('Broken Down',()=>{r.sub=[{id:'z'+Date.now()%1e6,d:r.d,a:r.a,u:r.u,x:r.x,r:r.r}];r.a='';r.x=1;r.r='';S.open['it'+id]=1})}else{S.open['it'+id]=!S.open['it'+id];main()}},
 srow(e){ed('Item Added',()=>{LN()[S.acct].find(x=>x.id===e.dataset.id).sub.push({id:'z'+Date.now()%1e6,d:'',a:'',u:'',x:1,r:''})})},
 sdel(e){ed('Item Removed',()=>{const r=LN()[S.acct].find(x=>x.id===e.dataset.id);r.sub=r.sub.filter(z=>z.id!==e.dataset.z);if(!r.sub.length){delete r.sub;S.open['it'+r.id]=0}})},
 sout(e){ed('Broken Out',()=>{const R=LN()[S.acct],i=R.findIndex(x=>x.id===e.dataset.id),r=R[i],z=r.sub.find(q=>q.id===e.dataset.z);r.sub=r.sub.filter(q=>q!==z);if(!r.sub.length){delete r.sub;S.open['it'+r.id]=0}R.splice(i+1,0,{id:'q'+Date.now()%1e6,k:'line',d:z.d,a:z.a,u:z.u,x:z.x,r:z.r,pr:r.pr})})},
 plus(e,ev){ev&&ev.stopPropagation();const w=e.dataset.w,v=e.dataset.v;if(w==='cat'){S.pop={k:'pluscat',v,y:e.closest('.tr')?e.closest('.tr').offsetTop:0};main();return}if(w==='acct'){S.pop={k:'plusacct'};main();return}S.add={after:v,pick:[],q:'',who:null,unpaid:0};main();const q=$('addq')||$('addnew');q&&q.focus()},
 pluscatacct(){S.pop=null;S.lvl='cat';S.cat=S.cat||'2600';S.pop={k:'plusacct'};main()},
 addwho(e){S.add.who=e.dataset.v;S.add.pick=[];main()},addpaid(e){S.add.unpaid=+e.dataset.v;main()},addx(){S.add=null;main()},addgrp(){ed('Group Added',()=>{const R=LN()[S.acct],i=S.add.after?R.findIndex(x=>x.id===S.add.after)+1:R.length;R.splice(i,0,{id:'g'+Date.now()%1e6,k:'group',d:S.add.q||'New Group'});S.add=null})},
 addgo(){const a=S.add;if(!a.pick.length&&!a.q){toast('Tick something or type a name');return}ed('Added',()=>{const R=LN()[S.acct]=LN()[S.acct]||[],i=a.after?R.findIndex(x=>x.id===a.after)+1:R.length,n=Date.now()%1e6,out=[];
  if(a.who){const pid='p'+n;out.push({id:pid,k:'person',d:`${(PEOPLE.find(p=>p[0]===a.who)||[a.who,a.who])[1]} · ${a.who}`,f:a.unpaid?'':'crew-nu',tg:[]});a.pick.forEach((p,j)=>out.push({id:'l'+n+j,k:'line',pr:pid,ph:p,d:p,a:p==='Shoot'?'SD':p==='Prep'?'PREP':p==='Wrap'?'WRAP':1,u:'Days',x:1,r:a.unpaid?0:''}))}
  else{a.pick.forEach((p,j)=>out.push({id:'l'+n+j,k:'line',d:p,a:1,u:((ITEMS[S.acct]||[]).find(x=>x[0]===p)||[])[1]||'Allow',x:1,r:''}));if(a.q)out.push({id:'l'+n+'q',k:'line',d:a.q,a:1,u:'',x:1,r:''})}
  R.splice(i,0,...out);S.add=null})},
 rmacct(){ed('Account Hidden',()=>{S.lvl='cat'})},
 showcat(e){ed('Category Shown',()=>{S.addedCat[e.dataset.v]=(HIDCAT.find(h=>h[0]===e.dataset.v)||[])[1];S.pop=null})},newcat(){const n=($('newcat')||{}).value||'';if(!n.trim()){$('newcat').focus();return}ed('Category Added',()=>{S.addedCat['6500']=n.trim();S.pop=null})},
 showacct(e){ed('Account Shown',()=>{S.added[e.dataset.v]={n:HIDNAMES[e.dataset.v.slice(2)]||'Account'};S.pop=null})},newacct(){const n=($('newacct')||{}).value||'';if(!n.trim()){$('newacct').focus();return}ed('Account Added',()=>{let c=+S.cat+60;while(S.added[c])c++;S.added[String(c)]={n:n.trim()};S.pop=null})},
 lock(){ed(locked()?'Unlocked':'Locked',()=>{const v=S.vers.find(x=>x.id===S.cv);v.locked=!v.locked;v.at='Dec 20'})},cmp(){S.cmp=!S.cmp;main()},
 revise(){S.md={k:'ver',v:'Prelim v1 Rev 1',rev:1};modal();$('vname').select()},vgo(){const n=$('vname').value.trim()||'Prelim v3';ed('Version Added',()=>{const id='v'+Date.now()%1e5;S.vers.push({id,name:n});if(S.cv==='v1')S.L=cl(S.L);S.cv=id;S.md=null})},
 solve(){S.dock=S.dock==='solver'?null:'solver';main()},gf(){S.dock=S.dock==='gf'?null:'gf';main()},gt(e){S.gt=e.dataset.v;main()},
 gsum(e,ev){ev&&ev.preventDefault();const g=e.dataset.v;S.gopen[g]=!S.gopen[g];main()},hl(e){S.hl=S.hl===e.dataset.v?null:e.dataset.v;main()},
 tagc(e){ed('Tag Color',()=>{const t=e.dataset.v,i=TPAL.indexOf(S.tagc[t]||'#111');S.tagc[t]=TPAL[(i+1)%TPAL.length]})},
 ldel(){const id=S.sel;if(S.del!==id){S.del=id;main();return}ed('Line Deleted',()=>{const R=LN()[S.acct];LN()[S.acct]=R.filter(x=>x.id!==id&&x.pr!==id);S.sel=null;S.dock=null;S.del=null})},
 spent(e){S.md={k:'spent',v:e.dataset.v,w:1};modal()},actual(e){S.md={k:'actual',v:e.dataset.v,w:1};modal()},toexp(){S.md=null;PG('Expenses');S.sub.Expenses='Ledger';main()},
 ppre(e){ed('Parts',()=>{const r=LN()[S.acct].find(x=>x.id===S.sel);r.pp=PPRE[+e.dataset.i][1].map(([p,at])=>({p,at}))})},ppadd(){ed('Part Added',()=>{const r=LN()[S.acct].find(x=>x.id===S.sel);r.pp=r.pp||[];const t=r.pp.reduce((s,x)=>s+(+x.p||0),0);r.pp.push({p:Math.max(0,100-t),at:'At Delivery'})})},ppdel(e){ed('Part Removed',()=>{const r=LN()[S.acct].find(x=>x.id===S.sel);r.pp.splice(+e.dataset.i,1)})},
 // incoming
 isel(e,ev){const t=ev&&ev.target;if(t&&t!==e&&t.closest('select,button'))return;S.isel=e.dataset.id;main()},iclose(){S.isel=null;main()},
 inc(e){const x=S.inc.find(z=>z.id===e.dataset.id),v=e.dataset.v;ed(v==='a'?'Accepted':'Denied',()=>{x.done=v;S.hist.unshift({at:'Dec 20',from:x.t,what:x.what,wn:`${x.was} → ${x.now}`,v:v==='a'?'Accepted':'Denied'});if(S.isel===x.id)S.isel=null})},
 incall(){ed('All Accepted',()=>{for(const x of S.inc)if(!x.done){x.done='a';S.hist.unshift({at:'Dec 20',from:x.t,what:x.what,wn:`${x.was} → ${x.now}`,v:'Accepted'})}})},increv(e){S.isel=e.dataset.id;main()},incsrc(e){toast('Opens '+e.dataset.v)},
 // first open
 fo(e){S.fo[e.dataset.k]=e.dataset.v;main()},ftier(e){const c=e.dataset.v,t=S.tier[c]||e.dataset.d,L=['Protect','Flex','Gives First'];S.tier[c]=L[(L.indexOf(t)+1)%3];main()},
 foskip(){ed('Blank Budget',()=>{S.L0done=1;S.page='Budget';S.L={'2212':[]}})},fostart(){ed('Budget Started',()=>{S.L0done=1;S.page='Budget';S.L=cl(LINES0);S.cap=num(S.fo.cap);S.theme=S.fo.theme;S.g=Object.assign({},G0,{SD:+S.fo.sd||5})})},
 // analysis
 cs(e){S.cs=e.dataset.v;main()},mvf(e){S.mvf=e.dataset.v;S.cs='Moves';main()},mvsel(e,ev){const t=ev&&ev.target;if(t&&t!==e&&t.closest('input,select,button'))return;S.mvsel=e.dataset.id;main()},keep(e){S.keep[e.dataset.k]=1;delete S.pick[e.dataset.k];main()},unkeep(){S.keep={};main()},
 capply(){const L=MOVES0.filter(m=>S.pick[m.id]);if(!L.length)return;ed('Moves Applied',()=>{for(const m of L){S.keep[m.id]=1;delete S.pick[m.id];if(m.id==='m1')S.g.SD=4;if(m.id==='m16')S.cap=19482.52;if(m.a){const R=S.L[m.a]||[];const r=R.find(x=>x.k==='line');if(r){if(r.u==='Allow')r.r=num(S.to[m.id]||m.to);else r.r=num(S.to[m.id]||m.to)}}}})},
 scsave(e){ed('Scenario Saved',()=>{const i=e.dataset.i,r=i!=null?ROUTES[+i]:null;S.scen.push({n:r?r.n:'Picked Moves · Dec 20',d:'Dec 20',t:r?r.t:calc(LN()).total-solverSaves(),c:0,dg:{prod:-(r?r.m.reduce((s,m)=>s+m[2],0):solverSaves())},m:r?r.m.map(m=>m[0]+' · '+m[1]):MOVES0.filter(m=>S.pick[m.id]).map(m=>m.n)})})},
 ruse(e){const r=ROUTES[+e.dataset.i];S.pick={};for(const m of MOVES0)if(r.m.some(x=>m.n.includes(x[0])||x[0]===m.n))S.pick[m.id]=1;S.cs='Moves';main()},
 tierto(e){ed('Moved To '+e.dataset.t,()=>{S.tiers=S.tiers.filter(t=>t[0]!==e.dataset.v);S.tiers.push([e.dataset.v,e.dataset.t])})},
 rch(e){ed('Chance',()=>{S.risks[+e.dataset.k].c=e.dataset.v})},rdel(e){ed('Risk Removed',()=>{S.risks.splice(+e.dataset.k,1)})},radd(){ed('Risk Added',()=>{S.risks.push({n:'',a:'',c:'Med',v:''})})},rx(e){S.risk[e.dataset.k]=!S.risk[e.dataset.k];main()},
 scap(e){ed('Scenario Applied',()=>{const x=S.scen[+e.dataset.k];if(/shoot day/i.test(x.n))S.g.SD=4})},scdel(e){ed('Scenario Deleted',()=>{S.scen.splice(+e.dataset.k,1)})},
 // expenses
 expnew(){ed('New Expense',()=>{const id='e'+Date.now()%1e6;S.exp.unshift({id,dt:'2026-12-20',v:'',d:'',for:'Production',acct:'2130',card:'Producer card · Arsh Dhillon',amt:0,rc:'miss',tg:'',cardk:'Production Cards'});S.esel=id;S.sub.Expenses='Ledger'});setTimeout(()=>{const v=$('ed-v');v&&v.focus()},10)},
 esel(e,ev){const t=ev&&ev.target;if(t&&t!==e&&t.closest('input,select,button:not([data-a=esel])'))return;S.esel=e.dataset.id;S.del=null;main()},eclose(){S.esel=null;main()},
 exdup(){ed('Duplicated',()=>{const e=S.exp.find(x=>x.id===S.esel),n=Object.assign({},e,{id:'e'+Date.now()%1e6});S.exp.splice(S.exp.indexOf(e),0,n);S.esel=n.id})},exdel(){const id=S.esel;if(S.del!==id){S.del=id;main();return}ed('Expense Deleted',()=>{S.exp=S.exp.filter(x=>x.id!==id);S.esel=null;S.del=null})},
 attn(e){const i=+e.dataset.k,v=e.dataset.v;if(v==='Add Photo'){S.md={k:'photo'};modal();return}ed(v,()=>{S.attn.splice(i,1)})},photo(){S.md={k:'photo'};modal()},phgo(){ed('Receipt Added',()=>{const e=S.exp.find(x=>x.id===S.esel)||S.exp.find(x=>x.rc==='miss');if(e)e.rc='ok';S.md=null})},
 ledf(e){S.ledf=e.dataset.v;main()},cardk(e){ed('Card Kind',()=>{const c=S.cards[+e.dataset.k],L=['Production','Personal','Petty Cash'];c.k=L[(L.indexOf(c.k)+1)%3]})},cardadd(){ed('Card Added',()=>{S.cards.push({n:'New card',k:'Personal',b:'',h:'',ch:0,r:0,m:0,o:0})})},
 topup(e){ed('Topped Up',()=>{const c=S.cards[+e.dataset.k];S.tups=(S.tups||[{d:'Sat, Dec 19',c:'Petty cash · Leo',a:101.15}]);S.tups.push({d:'Sun, Dec 20',c:c.n,a:c.fl-c.o});c.o=c.fl})},tudel(e){ed('Top-Up Removed',()=>{S.tups=(S.tups||[{d:'Sat, Dec 19',c:'Petty cash · Leo',a:101.15}]);S.tups.splice(+e.dataset.k,1)})},
 stmt(e){S.md={k:'stmt',c:+e.dataset.k,w:1};modal()},
 stadd(e){ed('Added To Ledger',()=>{S.added2=S.added2||{};S.added2[e.dataset.k]=1;S.exp.unshift({id:'e'+Date.now()%1e6,dt:'2026-12-17',v:'BJS Wholesale',d:'Craft restock',for:'Catering & Crafty',acct:'3207',card:'Producer card · Arsh Dhillon',amt:96.4,rc:'miss',tg:'',cardk:'Production Cards'})})},
 vpaid(e){ed('Paid',()=>{S.vp[+e.dataset.k].paid=1})},vdel(e){ed('Payment Removed',()=>{S.vp.splice(+e.dataset.k,1)})},vadd(){ed('Payment Added',()=>{S.vp.unshift({v:'',a:'2611',due:'2026-12-21',k:'Due',t:'',amt:0,terms:1})})},
 // cost report
 crv(e){S.crv=e.dataset.v;main()},crow(e,ev){const t=ev&&ev.target;if(t&&t!==e&&t.closest('button'))return;if(S.crv==='Topsheet'){toast('Accounts or Detail opens its lines');return}S.open['cra'+e.dataset.v]=!S.open['cra'+e.dataset.v];main()},snap(){ed('Snapshot Taken',()=>{S.snaps.unshift({at:'Sun, Dec 20, 6:12 PM',l:''});S.sub['Cost Report']='Versions'})},snview(){toast('The day’s report opens as it was')},sndel(e){ed('Snapshot Deleted',()=>{S.snaps.splice(+e.dataset.k,1)})},
 dradd(e){ed(e.dataset.v==='1'?'Hold Added':'Draw Added',()=>{S.draws.push({dt:'2026-12-20',to:'3530',r:'',amt:0,hold:e.dataset.v==='1'})})},drdel(e){ed('Draw Removed',()=>{S.draws.splice(+e.dataset.k,1)})},wrapd(e){ed('Wrap',()=>{const w=S.wrap[+e.dataset.k];w.done=!w.done})},
 // cash
 cfv(e){S.cfv=e.dataset.v;main()},cfg(e){S.cfg=e.dataset.v;main()},bank(e){S.bank=e.dataset.v;main()},fin(e){S.fin=e.dataset.v;main()},hprev(){S.hot.day=Math.max(1,S.hot.day-1);main()},
 srcadd(){ed('Source Added',()=>{S.src.push({n:'',t:'Personal',rd:'Shoot',p:0,r:0,e:''})})},srcdel(e){ed('Source Removed',()=>{S.src.splice(+e.dataset.k,1)})},tieradd(){ed('Tier Added',()=>{S.tiersR=S.tiersR||[];S.tiersR.push({n:'Thank-you postcard',p:25,b:40,c:1.5,s:0.73})})},
 bkadd(){ed('Backer Added',()=>{S.backers=S.backers||[];S.backers.push({n:'',a:''})})},bkdel(e){ed('Backer Removed',()=>{S.backers.splice(+e.dataset.k,1)})},pmv(e){const i=+e.dataset.k,j=i+(+e.dataset.d);if(j<0||j>=S.pitch.length)return;ed('Moved',()=>{[S.pitch[i],S.pitch[j]]=[S.pitch[j],S.pitch[i]]})},
 // setup
 gcoll(){S.gopen2={};for(const g of GDEF)S.open['sg-'+g[0]]=0;main()},gadd(){ed('Global Added',()=>{S.cg=S.cg||[];const c='NEW'+((S.cg.length)+1);S.cg.push([c,'New global','','',GDEF[0][0]]);S.g[c]=''})},
 chon(e){ed('Charge Added',()=>{S.charges[+e.dataset.k].on=1})},choff(e){ed('Charge Removed',()=>{S.charges[+e.dataset.k].on=0})},theme(e){ed('Theme',()=>{S.theme=e.dataset.v})},
 // print
 prfmt(e){S.pr.fmt=e.dataset.v;main()},prgo(){if(!Object.values(S.pr.on).some(Boolean)){toast('Tick a report to print');return}toast(S.pr.fmt==='PDF'?'Sent to print':'Downloaded')},prdep(e){const v=e.dataset.v;if(v==='All')S.pr.deps={All:1};else{delete S.pr.deps.All;S.pr.deps[v]=!S.pr.deps[v];if(!Object.values(S.pr.deps).some(Boolean))S.pr.deps={All:1}}main()},prcol(e){S.pr.cols[e.dataset.v]=!S.pr.cols[e.dataset.v];main()},wm(e){S.pr.wm=e.dataset.v;main()},
 pkadd(e){const v=e.dataset.v||'Packet '+(S.pr.pk.length+1);ed('Packet Made',()=>{S.pr.pk.push(v)})},pkdel(e){ed('Packet Deleted',()=>{S.pr.pk.splice(+e.dataset.k,1)})}};
const C={see(e){S=fresh(e.value);H=[];$('uB').style.borderStyle='dashed';main()},page(e){A.page({dataset:{v:e.value}})},noop(){},
 ver(e){if(e.value==='+'){e.value=S.cv;S.md={k:'ver',v:'Prelim v'+(S.vers.length+1)};modal();$('vname').select();return}S.cv=e.value;S.sel=null;S.dock=S.dock==='line'?null:S.dock;main()},
 unit(e){const id=e.dataset.id;ed('Unit',()=>{setCell(id,'u',e.value)})},view(e){S.view[e.dataset.k]=e.checked;main()},
 lf(e){const f=e.dataset.f;if(f==='vn'&&e.value==='+'){S.newv=1;main();$('pnv')&&$('pnv').focus();return}ed('Changed',()=>{const r=LN()[S.acct].find(x=>x.id===S.sel);r[f]=e.value})},
 tag(e){ed(e.checked?'Tagged':'Tag Off',()=>{const r=LN()[S.acct].find(x=>x.id===S.sel);r.tg=r.tg||[];if(e.checked)r.tg.push(e.dataset.v);else r.tg=r.tg.filter(t=>t!==e.dataset.v)})},
 fold(e){if(!e.value)return;ed('Folded In',()=>{const R=LN()[S.acct],r=R.find(x=>x.id===S.sel);if(e.value==='+'){r.sub=[{id:'z'+Date.now()%1e6,d:r.d,a:r.a,u:r.u,x:r.x,r:r.r}];r.a='';r.r='';return}const y=R.find(x=>x.id===e.value);y.sub=y.sub.concat(r.sub&&r.sub.length?r.sub:[{id:'z'+Date.now()%1e6,d:r.d,a:r.a,u:r.u,x:r.x,r:r.r}]);LN()[S.acct]=R.filter(x=>x!==r);S.sel=y.id})},
 copyto(e){if(!e.value)return;const to=e.value;ed('Copied To '+to,()=>{const r=LN()[S.acct].find(x=>x.id===S.sel);(LN()[to]=LN()[to]||[]).push(Object.assign(cl(r),{id:'c'+Date.now()%1e6,pr:undefined}))})},
 copyL(e){if(!e.value)return;const to=e.value;ed('Lines Copied To '+to,()=>{(LN()[to]=LN()[to]||[]).push(...cl(LN()[S.acct]).map((r,i)=>Object.assign(r,{id:'c'+i+Date.now()%1e6})))})},
 ppa(e){ed('Part',()=>{LN()[S.acct].find(x=>x.id===S.sel).pp[+e.dataset.k].at=e.value})},
 addall(e){const lab=LABOR.includes(S.acct),P=lab?PHASES[catOf(S.acct)==='1600'?'cast':'crew'].map(p=>p[0]):(ITEMS[S.acct]||[['Allowance'],['Purchase'],['Rental']]).map(x=>x[0]);S.add.pick=e.checked?P:[];main()},
 addpick(e){const v=e.dataset.v;S.add.pick=e.checked?S.add.pick.concat(v):S.add.pick.filter(x=>x!==v);main()},
 incacct(e){ed('Account Changed',()=>{S.inc.find(z=>z.id===e.dataset.id).acct=e.value})},
 foun(e){const u=e.dataset.v;S.fo.unions=e.checked?S.fo.unions.concat(u):S.fo.unions.filter(x=>x!==u);main()},
 pick(e){S.pick[e.dataset.k]=e.checked;main()},how(e){S.how[e.dataset.k]=e.value;main()},mark(e){S.mark[e.dataset.k]=e.value;main()},scc(e){S.scen[+e.dataset.k].c=e.checked;main()},
 forf(e){S.forf=e.value;main()},exf(e){ed('Changed',()=>{S.exp.find(x=>x.id===S.esel)[e.dataset.f]=e.value})},exret(e){ed('Changed',()=>{const x=S.exp.find(z=>z.id===S.esel);x.ret=e.checked;x.tg=e.checked?'Return By':''})},exrec(e){ed('Changed',()=>{const x=S.exp.find(z=>z.id===S.esel);x.tg=e.checked?'Recurring':''})},
 vpa(e){ed('Account',()=>{S.vp[+e.dataset.k].a=e.value})},vpt(e){ed('Timing',()=>{S.vp[+e.dataset.k].t=e.value;S.vp[+e.dataset.k].terms=1})},z0(e){S.z0=e.checked;main()},
 vtp(e){S.vtp=S.vtp||{};S.vtp[e.dataset.k]=e.value;main()},tim(e){S.tim=S.tim||{};S.tim[e.dataset.k]=e.value;main()},hday(e){S.hot.day=+e.value;main()},hby(e){S.hot.by=e.value;main()},
 srct(e){ed('Type',()=>{S.src[+e.dataset.k].t=e.value})},srcr(e){ed('Round',()=>{S.src[+e.dataset.k].rd=e.value})},srcc(e){ed('Covers',()=>{S.src[+e.dataset.k].cov=e.value})},pitch(e){S.pitch[+e.dataset.k][2]=e.checked?1:0;main()},
 spec(e){ed(e.checked?'Switched On':'Switched Off',()=>{S.spec[e.dataset.k]=e.checked})},pron(e){S.pr[e.dataset.o][e.dataset.k]=e.checked;main()}};
function setCell(id,f,v){if(id.includes('~')){const [rid,zid]=id.split('~');for(const a in LN()){const r=LN()[a].find(x=>x.id===rid);if(r){r.sub.find(z=>z.id===zid)[f]=v;return}}}for(const a in LN()){const r=LN()[a].find(x=>x.id===id);if(r){r[f]=v;return}}}
let TI;const I={noop(){},cell(e){if(!canEd())return;const v=e.value,id=e.dataset.id,f=e.dataset.f;if(!S._cb){S._cb=JSON.stringify(S)}setCell(id,f,f==='r'?(num(v)!=null?num(v):v.replace(/^\$/,'')):v);main();clearTimeout(TI);TI=setTimeout(()=>{if(S._cb){const b=S._cb;S._cb=null;mark('Changed',b)}},900)},
 addq(e){S.add.q=e.value;main()},pq(e){S.pq=e.value;main()},gq(e){S.gq=e.value;main()},
 gset(e){if(!canEd())return;S.g[e.dataset.k]=e.value===''?'':(num(e.value)??e.value);main()},gname(e){S.gn=S.gn||{};S.gn[e.dataset.k]=e.value},
 cap(e){const n=num(e.value);if(n!=null){S.cap=n;main()}},to(e){S.to[e.dataset.k]=e.value},risk(e){const r=S.risks[+e.dataset.k],f=e.dataset.f;r[f]=f==='v'?(num(e.value)??''):e.value;main()},rt(e){S.runtime=+e.value||1;main()},
 scn(e){S.scen[+e.dataset.k].n=e.value},card(e){const c=S.cards[+e.dataset.k],f=e.dataset.f;c[f]=f==='fl'?(num(e.value)||0):e.value;if(f==='fl')main()},vp(e){const v=S.vp[+e.dataset.k],f=e.dataset.f;v[f]=f==='amt'?(num(e.value)||0):e.value},
 draw(e){const d=S.draws[+e.dataset.k],f=e.dataset.f;d[f]=f==='amt'?(num(e.value)||0):e.value;if(f==='amt')main()},snap(e){S.snaps[+e.dataset.k].l=e.value},cfn(e){S.cfn=S.cfn||{};S.cfn[e.dataset.k]=e.value},
 src(e){const x=S.src[+e.dataset.k],f=e.dataset.f;x[f]=f==='p'?(num(e.value)||0):e.value;if(f==='p')main()},bk(e){S.backers[+e.dataset.k][e.dataset.f]=e.value},
 cont(e){const n=num(e.value);if(n!=null&&n>=0){S.cont=n;main()}},chp(e){const n=num(e.value);if(n!=null){S.charges[+e.dataset.k].p=n;main()}},
 exf(e){const x=S.exp.find(z=>z.id===S.esel),f=e.dataset.f;x[f]=f==='amt'?(num(e.value)||0):e.value;main()},fo(e){S.fo[e.dataset.k]=e.value;main()},pp(e){const r=LN()[S.acct].find(x=>x.id===S.sel);r.pp[+e.dataset.k].p=num(e.value)||0;main()}};
// cells that hold a global show the code while typing in them, the number otherwise
document.addEventListener('focusin',e=>{const t=e.target;{const r=/INPUT|SELECT|TEXTAREA/.test(t.tagName)&&t.closest('#mn .tr[data-a=line]');if(r&&S.lvl==='acct'&&S.sel!==r.dataset.id){S.sel=r.dataset.id;main();const n=document.getElementById(t.id);if(n&&document.activeElement!==n)n.focus()}}if(t.dataset&&t.dataset.g!=null&&S.fx!==t.id){S.fx=t.id;t.value=t.dataset.g;t.select&&t.select()}});
document.addEventListener('focusout',e=>{const t=e.target;if(t.id&&S.fx===t.id){S.fx=null;setTimeout(()=>{if(!document.activeElement||document.activeElement.id!==t.id)main()},0)}});
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))$('menu').classList.remove('on');if(S.pop&&!e.target.closest('.pop')&&!e.target.closest('[data-a=pop]')&&!e.target.closest('[data-a=plus]')){S.pop=null;const x=e.target.closest('[data-a]');if(!x){main();return}}
 const x=e.target.closest('[data-a]');if(!x||x.disabled)return;if(x.tagName==='A')e.preventDefault();const f=A[x.dataset.a];if(f)f(x,e)});
document.addEventListener('dblclick',e=>{const r=e.target.closest('[data-a=line]');if(r){S.sel=r.dataset.id;S.dock='line';S.pt='Money';main()}});
document.addEventListener('change',e=>{const x=e.target.closest('[data-c]');if(x&&C[x.dataset.c])C[x.dataset.c](x)});
document.addEventListener('input',e=>{const x=e.target.closest('[data-i]');if(x&&I[x.dataset.i])I[x.dataset.i](x)});
const visRows=()=>[...document.querySelectorAll(S.lvl==='acct'?'#mn [data-a=line]':'#mn [data-a=row]')];
function rowFocus(){const a=document.activeElement;a&&a.blur&&a.blur();const n=S.sel&&$('ln-'+S.sel);n&&n.scrollIntoView({block:'nearest'})}
document.addEventListener('keydown',e=>{const t=e.target,typing=/INPUT|TEXTAREA|SELECT/.test(t.tagName),k=e.key;
 if(t.id==='newtag'&&k==='Enter'&&t.value.trim()){const v=t.value.trim().toUpperCase();ed('Tag Added',()=>{S.tags.push(v);const r=LN()[S.acct].find(x=>x.id===S.sel);r.tg=(r.tg||[]).concat(v)});$('newtag')&&$('newtag').focus();return}
 if(t.id==='newtag2'&&k==='Enter'&&t.value.trim()){const v=t.value.trim().toUpperCase();ed('Tag Added',()=>{S.tags.push(v);S.tagc[v]='#5b2a5e'});return}
 if(t.id==='newunit'&&k==='Enter'&&t.value.trim()){const v=t.value.trim();ed('Unit Added',()=>{S.units.push(v)});return}
 if(t.id==='pnv'&&k==='Enter'){const v=t.value.trim();S.newv=0;if(v)ed('Vendor Added',()=>{VENDORS.push(v);LN()[S.acct].find(x=>x.id===S.sel).vn=v});else main();return}
 if(t.id==='vname'&&k==='Enter'){A.vgo();return}
 if((t.id==='addq'||t.id==='addnew')&&k==='Enter'){const b=document.querySelector('#addpop .lst button');if(t.id==='addq'&&b){b.click();return}A.addgo();return}
 if(k==='Escape'){if(S.md){S.md=null;modal();return}if(S.pop){S.pop=null;main();return}if(S.add){S.add=null;main();return}if(S.dock){const w=S.dock;S.dock=null;main();if(w==='line')rowFocus();return}if(S.isel){S.isel=null;main();return}if(S.esel){S.esel=null;main();return}if(S.page==='Budget'&&S.lvl!=='top'&&!typing){S.lvl=S.lvl==='acct'?'cat':'top';S.sel=null;S.selr=null;main();return}}
 if(S.page==='Budget'){
  if(e.metaKey&&e.altKey&&(k==='g'||k==='©'||k==='G')){e.preventDefault();S.dock='gf';main();const q=$('pq');q&&q.focus();return}
  if(e.metaKey&&e.shiftKey&&k==='ArrowUp'){e.preventDefault();S.lvl='top';S.sel=null;S.selr=null;main();return}
  if(e.metaKey&&!e.shiftKey&&(k==='i'||k==='I')&&S.sel){e.preventDefault();if(S.dock==='line'){S.dock=null;main();rowFocus();return}S.dock='line';S.pt='Money';S.del=null;if(typing)t.blur();main();return}
  if(!typing&&!e.shiftKey&&k==='Tab'&&S.dock==='line'&&S.sel){const b=K.querySelector('.pbd select,.pbd input')||K.querySelector('.pbd button,button');if(b){e.preventDefault();b.focus()}return}
  if(e.metaKey&&!e.shiftKey&&k==='ArrowDown'&&S.sel&&S.lvl==='acct'){e.preventDefault();const r=LN()[S.acct].find(x=>x.id===S.sel);if(r&&r.k==='line')A.items({dataset:{id:S.sel}});return}
  if(e.metaKey&&!e.shiftKey&&k==='ArrowUp'&&S.sel){e.preventDefault();S.open['it'+S.sel]=0;main();return}
  if(!typing&&!e.metaKey&&(k==='['||k===']')&&S.lvl==='acct'){const L=Object.keys(LN()).filter(a=>LN()[a].length).sort(),i=L.indexOf(S.acct),j=i+(k===']'?1:-1);if(j>=0&&j<L.length){S.acct=L[j];S.cat=catOf(L[j]);S.sel=null;main()}return}
  if(!typing&&(k==='ArrowDown'||k==='ArrowUp')&&!e.metaKey&&!e.altKey){const R=visRows();if(!R.length)return;e.preventDefault();const cur=S.lvl==='acct'?S.sel:S.selr,i=R.findIndex(r=>(r.dataset.id||r.dataset.v)===cur),j=Math.max(0,Math.min(R.length-1,i<0?0:i+(k==='ArrowDown'?1:-1)));if(S.lvl==='acct')S.sel=R[j].dataset.id;else S.selr=R[j].dataset.v;main();const n=$(R[j].id);n&&n.scrollIntoView({block:'nearest'});return}
  if(!typing&&k==='Enter'&&!e.metaKey){if(S.lvl!=='acct'&&S.selr){A.row({dataset:{l:S.lvl==='top'?'cat':'acct',v:S.selr}});return}if(S.lvl==='acct'&&S.sel){const d=$(`c-${S.sel}-d`);d&&d.focus();return}}
  if(!typing&&e.metaKey&&k==='Enter'&&S.lvl==='acct'&&canEd()){e.preventDefault();A.plus({dataset:{w:'line',v:S.sel||''}});return}}
 if(S.page==='Incoming'&&!typing&&S.isel&&!e.metaKey){if(k==='a'||k==='d'){A.inc({dataset:{id:S.isel,v:k}});return}}
 if(S.page==='Analysis'&&S.sub.Analysis==='Cap Solver'&&S.cs==='Moves'&&!typing&&S.mvsel){if(k===' '){e.preventDefault();S.pick[S.mvsel]=!S.pick[S.mvsel];main();return}if(k==='k'){A.keep({dataset:{k:S.mvsel}});return}}
 if(S.page==='Expenses'&&e.metaKey&&k==='Enter'&&canEd()){e.preventDefault();const p=S.exp.find(x=>x.id===S.esel);A.expnew();if(p){const n=S.exp[0];n.dt=p.dt;n.acct=p.acct;main()}return}});
// Priorities: drag an account between lanes
document.addEventListener('dragstart',e=>{const c=e.target.closest&&e.target.closest('.acard');if(c){e.dataTransfer.setData('text/plain',c.dataset.acct);e.dataTransfer.effectAllowed='move'}});
document.addEventListener('dragover',e=>{const l=e.target.closest&&e.target.closest('.lane');if(l){e.preventDefault();l.classList.add('ov')}});
document.addEventListener('dragleave',e=>{const l=e.target.closest&&e.target.closest('.lane');if(l)l.classList.remove('ov')});
document.addEventListener('drop',e=>{const l=e.target.closest&&e.target.closest('.lane');if(!l)return;e.preventDefault();const a=e.dataTransfer.getData('text/plain');if(a)A.tierto({dataset:{v:a,t:l.dataset.lane}})});
addEventListener('resize',()=>{clearTimeout(window._rz);window._rz=setTimeout(main,120)});
S=fresh('s');main();
