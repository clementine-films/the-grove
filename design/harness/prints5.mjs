// 4.15 group 2 (Dec 21): To Do, Returns, Post Milestones, Editor Hand-Off. Every control twice, leave and come back, a refresh.
// STEPS=./prints5.mjs node jb.mjs out   (W=1440 / 1280 / 390; BLANK=1)
export default async function(page,ok,shot,errs){const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const L=s=>page.locator(s);const B=!!process.env.BLANK;
 const cap=async fn=>{await ev(()=>{window.__s=null;window.__o=window.__o||GrovePrint.print;GrovePrint.print=s=>{window.__s=s}});await fn();await page.waitForFunction(()=>window.__s,null,{timeout:8000});
  return ev(async()=>{GrovePrint.print=window.__o;const s=window.__s();const P=await GrovePrint.build(s.h,s.opt||{});const T=P.map(p=>p.textContent.replace(/\s+/g,' '));const h=document.createElement('div');h.style.cssText='position:absolute;left:-9999px;top:0';P.forEach(p=>h.appendChild(p));document.body.appendChild(h);
   const bad=[];P.forEach((p,i)=>{const C=p.querySelector('.pgc').getBoundingClientRect();p.querySelectorAll('.pgc *').forEach(x=>{const r=x.getBoundingClientRect();if(r.bottom>C.bottom+2||r.right>C.right+2||r.left<C.left-2)bad.push(i+1+':'+(x.className.baseVal??x.className))})});
   let col=0;if(P[0].classList.contains('bw'))P.forEach(p=>p.querySelectorAll('*').forEach(x=>{for(const k of ['color','fill','backgroundColor']){const m=(getComputedStyle(x)[k]||'').match(/\d+/g);if(m&&m.length>=3&&!(m[0]===m[1]&&m[1]===m[2])&&m[3]!=='0')col++}}));
   const r={n:P.length,t:T,all:T.join(' '),bad:[...new Set(bad)].slice(0,5),mk:P[0].querySelectorAll('.mk').length,bw:P[0].classList.contains('bw'),col,file:s.file,svg:P[0].querySelectorAll('.hz-ml svg').length};h.remove();return r})};
 const wide=()=>ev(()=>document.documentElement.scrollWidth-innerWidth);
 const fit=(n,r)=>ok(`${n}: ${r.n} page(s), nothing past the edge ${r.bad}`,!r.bad.length&&r.n>0);
 if(B){const id=await ev(()=>GroveData.create({title:'Blank Prints',start:'pre'}));await ev(id=>GroveShell.open(id),id);await w(5000)}
 // ---- To Do and Returns
 for(const [pg,k,nm] of [['To Do','todo','To Do'],['Returns','ret','Returns']]){await ev(p=>GroveShell.tool('needs',p),pg);await w(1200);
  for(let i=0;i<2;i++){await L('.nd-top button:has-text("Print")').click();await w(250);ok(`${nm}: Print ${i?'closes':'opens'}`,(await L('.nd-po').count()===1)===!i)}
  await L('.nd-top button:has-text("Print")').click();await w(250);const go=()=>L('.nd-po button:text-is("Print")').click();
  let r=await cap(go);fit(nm+' everyone',r);
  if(B){ok(nm+': blank says so',/Nothing (To Do Right Now|Is Out)/.test(r.all));ok('no sideways scroll',await wide()<=1);continue}
  if(k==='todo'){ok('overdue first',r.t[0].indexOf('Overdue')<r.t[0].indexOf('Today ·')&&/No One Yet/.test(r.all));ok('nothing going back',!/Cider press|Walkies|School Gear/i.test(r.all));ok('screen still lists returns',/Return Cider press/.test(await L('#main').innerText()))}
  else{ok('one place, one signature',(r.all.match(/Received By/g)||[]).length===8);ok('no money',!/\$/.test(r.all));ok('keeping one: one coverall goes back',/1Walt · coveralls/.test(r.all));ok('school gear',/NYU Production Center/.test(r.all)&&/School Gear/.test(r.all))}
  await shot('5-'+k);const S=L('select[aria-label="Print for"]');const V=await S.locator('option').evaluateAll(o=>o.map(x=>[x.value,x.textContent]));
  for(let i=0;i<2;i++)for(const [v,n] of V){await S.selectOption(v);await w(200);r=await cap(go);fit(`${nm} for ${n} #${i+1}`,r);if(v)ok(n+' heads the page',r.t[0].startsWith(n)&&V.filter(x=>x[0]&&x[0]!==v).every(x=>!r.all.includes(x[1]))&&/(To Do|Returns) \w+/.test(r.file.replace(/_/g,' ')))}
  await S.selectOption('');for(let i=0;i<2;i++)for(const [lab,f] of [['Clementine Films Credit',x=>!!x.mk],['Black & White',x=>x.bw]]){const c=L(`label.gp-bw:has-text("${lab}") input`);const was=await c.isChecked();await c.click();await w(250);r=await cap(go);ok(`${nm}: ${lab} #${i+1}`,f(r)===!was&&(!r.bw||!r.col));await c.click();await w(250)}
  await S.selectOption(V[1][0]);await ev(()=>GroveShell.tool('people'));await w(500);await ev(p=>GroveShell.tool('needs',p),pg);await w(900);ok(nm+': comes back as left',await S.inputValue()===V[1][0]);await S.selectOption('');ok('no sideways scroll',await wide()<=1)}
 if(!B){const r=await ev(()=>{const x=GroveNeeds.all().find(n=>n.n==='Walkies');GroveNeeds.set(x.id,'lost','1 belt clip broken');return x.id});await w(500);await L('.nd-top button:has-text("Print")').count();let q=await cap(()=>ev(()=>{GroveNeeds.pGo('ret')}));ok('lost or damaged prints',/Lost Or Damaged: 1 belt clip broken/.test(q.all));
  await ev(()=>{for(const n of GroveNeeds.all().slice(0,1))0;window.__many=GroveHouse.returns({days:[{t:'Return By Fri',stops:[{g:'Big House',info:'',r:Array.from({length:60},(_,i)=>({q:i+1,n:'Item '+i,who:'Sam Cole',lost:''}))}]}]})});
  q=await cap(()=>ev(()=>{GrovePrint.print(()=>({h:window.__many,opt:{}}))}));fit('60 items at one place',q);ok('all 60 there, one signature',Array.from({length:60},(_,i)=>q.all.includes('Item '+i)).every(Boolean)&&(q.all.match(/Received By/g)||[]).length===1)}
 // ---- Post
 await ev(()=>GroveShell.tool('postsch','Print'));await w(1200);
 const pr=n=>L(`.ps-pi:has(b:text-is("${n}")) button`);ok('names: Post Milestones, Editor Hand-Off',await pr('Post Milestones').count()===1&&await pr('Editor Hand-Off').count()===1&&!/turnover sheet|post calendar/i.test(await L('#main').innerText()));
 let r=await cap(()=>pr('Editor Hand-Off').click());fit('hand-off',r);ok('six reports, no signature',/Camera Reports/.test(r.all)&&/Lined Script/.test(r.all)&&!/Received By/.test(r.all));ok('no sideways scroll',await wide()<=1);
 if(B){ok('milestones wait for a plan',await pr('Post Milestones').isDisabled());await ev(()=>GroveShell.tool('postsch','Timeline'));await w(800);await L('.ps-tp button:text-is("Feature")').click();await w(900);await ev(()=>GroveShell.tool('postsch','Print'));await w(700);r=await cap(()=>pr('Post Milestones').click());fit('milestones, feature with no lengths or dates',r);ok('test screening is on',/Test Screening/.test(r.all));await shot('5-blank');return}
 ok('cards by drive',/A002Camera ADay 2CopiedNot Copied/.test(r.all.replace(/ (?=[A-Z])/g,m=>m).replace(/\s*(Camera A|Day 2|Copied|Not Copied)/g,'$1')));
 for(let i=0;i<2;i++){r=await cap(()=>pr('Post Milestones').click());fit('milestones #'+(i+1),r);ok('eleven milestones on one page',r.n===1&&r.svg===1&&['Wrap','Rough Cut','Cut','Feedback Screening','Fine Cut','Picture Lock','Color Grade','Score','Final Mix','Final Master','Final Screening'].every(x=>r.all.includes(x))&&!/Assembly|Turnover/.test(r.all))}
 for(let i=0;i<2;i++){const c=L('.ps-po label:has-text("Black & White") input');await c.click();await w(250);r=await cap(()=>pr('Post Milestones').click());ok('black and white reaches it, no color left '+r.col,r.bw&&!r.col);await c.click();await w(250)}
 await shot('5-post');
 const openStep=async n=>{if(await L('.ps-pn').count())await L('.ps-pn .ps-x[aria-label="Close"]').click();await w(200);await L(`.ps-gr:has(b:text-is("${n}"))`).first().click();await w(400)};const box=L('.ps-pn label:has-text("Milestone") input');
 await ev(()=>GroveShell.tool('postsch','Timeline'));await w(900);const has=async n=>ev(n=>GrovePost._miles().some(x=>x.n===n),n);
 await openStep('ADR');ok('ADR starts off',!await box.isChecked());for(let i=0;i<2;i++){await box.click();await w(400);ok('ADR on #'+(i+1),await has('ADR')&&await box.isChecked());await box.click();await w(400);ok('ADR off #'+(i+1),!await has('ADR'))}
 await openStep('Score');ok('Score starts on',await box.isChecked());await box.focus();await page.keyboard.press('Space');await w(400);ok('Space drops Score',!await has('Score'));await shot('5-step');
 await openStep('ADR');await box.click();await w(400);r=await cap(()=>ev(()=>{GrovePost.print('cal')}));ok('no length yet: Starts',/ADR ?Sound · Starts/.test(r.all));
 await openStep('Picture lock');ok('picture lock has no box (always on)',await box.count()===0);
 await ev(()=>GroveShell.tool('people'));await w(500);await ev(()=>GroveShell.tool('postsch','Timeline'));await w(900);ok('kept after leaving',await has('ADR')&&!await has('Score'));
 await w(1500);await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()==='postsch',null,{timeout:40000});await w(3000);ok('kept after a refresh',await has('ADR')&&!await has('Score'));
 await ev(()=>GrovePost.rec().steps.forEach(s=>s.lock||GrovePost.sset(s.id,'ms',true)));await w(900);r=await cap(()=>ev(()=>{GrovePost.print('cal')}));fit('every step a milestone',r);ok('all of them, in order',await ev(()=>GrovePost._miles().length===25)&&/Masters/.test(r.all)&&/Ingest/.test(r.all)&&r.n===2);
 await ev(()=>GroveShell.tool('postsch','Hand-off'));await w(700);ok('Hand-off button renamed',await L('button:text-is("Print Editor Hand-Off")').count()===1);ok('no page errors',!errs.length)}
