// read everything on the live Production & Set Needs (Needs, By Day, To Do, Returns, Gear, the need panel, windows, prints).
// BLANK=1, VIEW=1 (view only, no money), W=390 HH=844 too. Output in $TOUT.
import fs from 'fs';
const W=ms=>new Promise(r=>setTimeout(r,ms));const OUT=process.env.TOUT||'needslive';fs.mkdirSync(OUT,{recursive:true});
export default async function(page,ok,shot){
 const ev=(f,a)=>page.evaluate(f,a);
 const dump=async name=>{const d=await ev(()=>{const m=document.getElementById('main')||document.body;const vis=e=>e.getClientRects().length;
   const lab=e=>(e.getAttribute('aria-label')||e.title||e.placeholder||(e.labels&&e.labels[0]&&e.labels[0].innerText)||'').trim().replace(/\s+/g,' ').slice(0,60);const C=[];
   for(const r of [document.getElementById('side'),m,document.getElementById('pp'),document.getElementById('mdl')].filter(Boolean))for(const e of r.querySelectorAll('button,input,select,textarea,a,summary')){if(!vis(e))continue;
     if(e.tagName==='SELECT')C.push('S: '+lab(e)+' ['+[...e.options].map(o=>o.text).slice(0,14).join(' | ')+'] = '+(e.selectedOptions[0]||{}).text+(e.disabled?' (disabled)':''));
     else if(['INPUT','TEXTAREA'].includes(e.tagName))C.push('I('+(e.type||'')+'): '+lab(e)+' = '+(e.type==='checkbox'?e.checked:String(e.value).slice(0,40))+(e.disabled?' (disabled)':''));
     else C.push(e.tagName[0]+': '+((e.innerText||'').trim().replace(/\s+/g,' ')||lab(e)).slice(0,80)+(e.disabled?' (disabled)':''))}
   const mdl=document.getElementById('mdl');return {t:m.innerText+'\n== PANEL\n'+((document.getElementById('pp')||{}).innerText||'')+'\n== MODAL\n'+(mdl&&vis(mdl)?mdl.innerText:''),C:[...new Set(C)]}});
  fs.writeFileSync(`${OUT}/${name}.txt`,d.t+'\n\n== CONTROLS\n'+d.C.join('\n'));await page.screenshot({path:`${OUT}/${name}.png`,fullPage:false})};
 const opn=()=>ev(()=>{document.querySelectorAll('#main details,#pp details').forEach(d=>d.open=true)});
 if(process.env.BLANK){await ev(()=>GroveShell.newProduction());await W(1200);await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3')});await ev(()=>GroveShell.npCreate());await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000)}
 const go=async p=>{await ev(p=>GroveShell.tool('needs',p),p);await W(1500)};
 await go('Needs');await W(2500);
 if(process.env.VIEW)await ev(()=>{const h=GroveBoard.handle();h.level=()=>'v';h.sensCan=()=>false;h.isOwner=()=>false;render()});
 // the state each film's needs are in, worked out by the live tool
 const D=await ev(()=>{const N=GroveNeeds.all();return {today:new Date().toISOString().slice(0,10),days:Object.fromEntries(Object.keys(DAYS).map(d=>[d,{iso:DAYS[d].iso,sc:Object.keys(S).filter(s=>+dayOf(BOARD,s)===+d)}])),S:Object.fromEntries(Object.keys(S).map(s=>[s,{set:S[s].set,loc:S[s].loc,ie:S[s].ie,dn:S[s].dn}])),
   ppl:GrovePeople.all().filter(p=>p.kind==='crew').map(p=>({id:p.id,n:p.name,t:((p.roles||[])[0]||{}).title,d:((p.roles||[])[0]||{}).dept})),needs:N.map(n=>Object.assign({},n,{D:GroveNeeds.daysOf(n),SC:GroveNeeds.scenesOf(n),m:(GroveBoard.handle().sens(n.id))||{},pd:GroveNeeds.paidOf(n.id),ac:GroveNeeds.acctOf(n)})),cfg:(GroveBoard.handle().get('needs')||{}).d,EL:Object.values(typeof EL==='undefined'?{}:EL).map(x=>({id:x.id,n:x.name,c:x.cat,q:x.qty,sc:elScenes(x.id)})),gear:(SEQ.gear&&SEQ.gear.items)||{}}});
 fs.writeFileSync(`${OUT}/data.json`,JSON.stringify(D,null,1));
 await dump('needs');await opn();await W(300);await dump('needs-open');
 for(const f of ['Still To Get','Problems']){await ev(f=>GroveNeeds.filt(f),f);await W(500);await dump('needs-'+f.replace(/\W/g,''))}await ev(()=>GroveNeeds.filt('All'));
 const seen={};for(const n of D.needs){const k=n.src+(n.gear?'-gear':'')+(n.dept==='Vehicles'?'-veh':'');if(seen[k])continue;seen[k]=1;await ev(id=>GroveNeeds.pick(id),n.id);await W(500);await opn();await W(200);await dump('panel-'+k)}
 await ev(()=>GroveNeeds.pick(null));
 for(const b of ['By department','By scene','By person']){await go('By Day');await ev(b=>GroveNeeds.dayBy(b),b);await W(400);await opn();await dump('byday-'+b.slice(3))}
 await ev(()=>GroveNeeds.prOpen());await W(400);await dump('byday-print');await ev(()=>GroveNeeds.prOpen());
 await go('To Do');await dump('todo');await ev(()=>GroveNeeds.todoBy('date'));await W(400);await dump('todo-date');await ev(()=>{GroveNeeds.todoBy('person');GroveNeeds.pBox('todo')});await W(300);await dump('todo-print');await ev(()=>GroveNeeds.pBox('todo'));
 await go('Returns');await dump('returns');for(const f of ['Done','All']){await ev(f=>GroveNeeds.retF(f),f);await W(300);await opn();await dump('returns-'+f)}await ev(()=>GroveNeeds.retF('Still out'));
 await go('Gear');await dump('gear');await opn();await W(400);await dump('gear-open');
 if(!process.env.BLANK&&!process.env.VIEW){
  // Equipment lines: short, part covered, covered, more, fewer (booked), no longer needed, deleted, ignored
  await ev(()=>{const I=SEQ.gear=SEQ.gear||{items:{}};I.items=I.items||{};const a=(id,n,q,d)=>I.items[id]={name:n,q,dept:d,src:'hand'};a('gq1','C-Stand',30,'Grip');a('gq2','Aputure 600d',2,'Electric');a('gq3','Wireless video transmitter',1,'Video Village');a('gq4','Tripod',1,'Camera');a('gq5','Dana dolly',1,'Grip');a('gq6','Director’s monitor',2,'Video Village');a('gq7','Zeiss ZF 35mm',1,'Camera');render()});await W(500);await dump('gear-short');
  await ev(()=>GroveNeeds.gearSrc('gq2'));await W(400);await ev(()=>GroveNeeds.gearSrc('gq3'));await W(300);await ev(()=>GroveNeeds.gearSrc('gq5'));await W(300);await ev(()=>GroveNeeds.gearSrc('gq6'));await W(300);
  await ev(()=>{GroveNeeds.pick(null);const by=g=>GroveNeeds.all().find(n=>n.gk===g);GroveNeeds.set(by('gq6').id,'st',3);SEQ.gear.items.gq2.q=4;SEQ.gear.items.gq6.q=1;delete SEQ.gear.items.gq5;GroveNeeds.gearIgn('gq4');render()});await W(500);await dump('gear-diffs');await opn();await W(200);await page.screenshot({path:OUT+'/gear-diffs-full.png',fullPage:true});
  await ev(()=>GroveNeeds.match('gq1'));await W(500);await dump('modal-match');await ev(()=>closeModal());
  const r=await ev(()=>{const n=GroveNeeds.all().find(n=>n.st<3&&!n.gear&&n.D!==0);GroveNeeds.ready(n.id,1,true);return n.n});await W(600);await page.screenshot({path:OUT+'/ask-ready.png'});fs.writeFileSync(OUT+'/ask-ready.txt',await ev(()=>document.body.innerText.slice(-900)));await page.keyboard.press('Escape');console.log('ready',r)}
 console.log('keys',await ev(()=>{try{return JSON.stringify((GroveKeys.list?GroveKeys.list('needs'):Object.keys(GroveKeys)))}catch(e){return String(e)}}));
 ok('read',true)}
