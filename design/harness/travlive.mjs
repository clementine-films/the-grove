// read everything on the live Call Sheets › Travel (Plan + Map): every day, phase, panel, pop, window and print
import fs from 'fs';
const W=ms=>new Promise(r=>setTimeout(r,ms));const OUT=process.env.TOUT||'travlive';fs.mkdirSync(OUT,{recursive:true});
export default async function(page,ok,shot,errs){
 const ev=(f,a)=>page.evaluate(f,a);
 const dump=async name=>{const d=await ev(()=>{const m=document.getElementById('main')||document.body;const vis=e=>e.offsetParent!==null||e.getClientRects().length;
   const lab=e=>(e.getAttribute('aria-label')||e.title||e.placeholder||(e.labels&&e.labels[0]&&e.labels[0].innerText)||e.closest('label')?.innerText||'').trim().replace(/\s+/g,' ').slice(0,60);
   const pan=document.querySelector('.gp-ph');const roots=[m,pan&&pan.parentElement,...document.querySelectorAll('.modal,[role=dialog],#jbLeg,#tvLeg,.tm-pop,.gk-help,.gp-panel,.gp-side')].filter(Boolean);const C=[];
   for(const r of roots)for(const e of r.querySelectorAll('button,input,select,textarea,a,[contenteditable=true],[onclick]')){if(!vis(e))continue;const t=e.tagName;
     if(t==='BUTTON'||t==='A'||(!['INPUT','SELECT','TEXTAREA'].includes(t)))C.push(t[0]+': '+((e.innerText||e.textContent||'').trim().replace(/\s+/g,' ')||lab(e)||e.getAttribute('onclick')||'').slice(0,80)+(e.disabled?' (disabled)':''));
     else if(t==='SELECT')C.push('S: '+lab(e)+' ['+[...e.options].map(o=>o.text).slice(0,16).join(' | ')+'] = '+(e.selectedOptions[0]||{}).text);
     else C.push('I('+(e.type||t)+'): '+lab(e)+' = '+(e.type==='checkbox'?e.checked:String(e.value).slice(0,40))+(e.disabled?' (disabled)':''))}
   const pops=[...document.querySelectorAll('.modal,[role=dialog],#jbLeg,#tvLeg,.tm-pop')].filter(vis).map(x=>x.innerText);
   const cl=m.cloneNode(true);cl.querySelectorAll('select').forEach(x=>{const o=x.selectedOptions?x.selectedOptions[0]:null;x.replaceWith('['+(o?o.text:'')+'▾]')});cl.querySelectorAll('input').forEach(x=>x.replaceWith('['+(x.type==='checkbox'?(x.checked?'☑':'☐'):(x.value||x.placeholder||''))+']'));cl.querySelectorAll('details').forEach(d=>d.open=true);document.body.appendChild(cl);cl.style.cssText='position:absolute;left:-99999px;width:1400px';let T=cl.innerText;cl.remove();if(pan)T+='\n\n== PANEL\n'+pan.parentElement.innerText;
   return {text:T,ctl:[...new Set(C)],pops}});
  fs.writeFileSync(`${OUT}/${name}.txt`,'== TEXT\n'+d.text+'\n\n== POPS\n'+d.pops.join('\n----\n')+'\n\n== CONTROLS\n'+d.ctl.join('\n'));await shot(name)};
 const closeM=async()=>{await ev(()=>{if(window.closeModal)try{closeModal()}catch(e){};const x=document.querySelector('#jbLeg,#tvLeg');if(x)x.remove()});await page.keyboard.press('Escape');await W(300)};
 if(process.env.BLANK){await ev(()=>GroveShell.newProduction());await W(1200);await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-07')});await ev(()=>GroveShell.npCreate());await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000)}
 await ev(()=>GroveShell.tool('call'));await W(2000);
 await ev(()=>[...document.querySelectorAll('#side .nav')].find(x=>x.textContent.trim().startsWith('Travel')).click());await W(2000);
 await ev(()=>{window.print=()=>{window._printed=(window._printed||0)+1}});
 await dump('00-side-menu-and-plan');
 if(process.env.BLANK){await ev(()=>GroveTMap&&GroveTMap.setTab('map'));await W(1500);await dump('blank-map');return}
 const days=await ev(()=>Object.keys(DAYS).map(Number).sort((a,b)=>a-b));console.log('days',days);
 for(const d of days){await ev(d=>GroveTravel.day(d),d);await W(900);
  const ph=await ev(()=>[...document.querySelectorAll('.jb-phases button')].map(b=>b.getAttribute('onclick').match(/'([^']+)'/)[1]));
  for(const k of ph.length?ph:['in']){await ev(k=>GroveTravel.phase(k),k);await W(700);await dump(`d${d}-${k}`)}}

 // the stress day (cloud only) gives vehicles, a rideshare, errands, two Crew Meets, gear moves
 await ev(()=>__jb());await W(2500);await ev(()=>GroveTravel.day(1));await W(1000);
 {const ph=await ev(()=>[...document.querySelectorAll('.jb-phases button')].map(b=>b.getAttribute('onclick').match(/'([^']+)'/)[1]));
  for(const k of ph){await ev(k=>GroveTravel.phase(k),k);await W(800);await dump('stress-'+k);await ev(()=>document.querySelectorAll('.jb-desk [onclick*="openG"]').forEach(b=>b.click()));await W(500);await dump('stress-'+k+'-open')}}
 await ev(()=>GroveTravel.phase('in'));await W(600);
 const pid=await ev(()=>GrovePeople.crewRoles()[0].p.id);await ev(id=>GroveTravel.pickP(id),pid);await W(900);await dump('stress-person-panel');
 const cid=await ev(()=>GrovePeople.castPP('3').id);await ev(id=>GroveTravel.pickP(id),cid);await W(900);await dump('stress-person-panel-minor');
 await ev(()=>GroveTravel.pickP(null));
 const vid=await ev(()=>{const b=document.querySelector('.jb-vb');return b&&b.getAttribute('onclick')});if(vid){await ev(s=>eval(s),vid);await W(900);await dump('stress-vehicle-panel')}
 await ev(()=>GroveTravel.pickV(null));await W(400);
 const leg=await page.$('.jb-desk .jb-lg [onclick]');if(leg){await leg.click();await W(700);await dump('stress-leg-pop');await closeM()}
 const er=await page.$('.jb-e');if(er){await er.click();await W(700);await dump('stress-errand-open');await closeM()}
 for(const [n,f] of [['meet-ask',"GroveTravel.meetAsk('in')"],['errand-new',"GroveTravel.errand()"],['rideshare',"GroveTravel.addRide()"],['rules',"GroveTravel.rules()"],['copy',"GroveTravel.copy()"],['suggest',"GroveTravel.suggest()"]]){await ev(f=>eval(f),f);await W(900);await dump('stress-'+n);await closeM()}
 await ev(()=>GroveTravel.printMenu());await W(500);await dump('stress-print-menu');await ev(()=>GroveTravel.printMenu());
 await ev(()=>GroveTravel.reset());await W(500);await dump('stress-start-over-ask');await ev(()=>GroveTravel.reset(0));await W(400);
 await ev(()=>GroveTravel.ckOpen());await W(400);
 for(const [n,f] of [['print-driver',()=>GroveTravel._sheets()],['print-move',()=>GroveSheets&&GroveSheets.moveSrc?GroveSheets.moveSrc(GroveTravel.getDay()):null]]){const h=await ev(f);fs.writeFileSync(`${OUT}/${n}.json`,JSON.stringify(h,null,1).slice(0,80000))}
 const doc=await ev(()=>{try{return GroveTravel.docHTML(GroveBoard.handle(),1)}catch(e){return 'ERR '+e}});fs.writeFileSync(`${OUT}/doc-tp.html`,String(doc).slice(0,60000));
 await ev(()=>GroveTravel.day(4));await W(800);
 // MAP
 await ev(()=>GroveTMap.setTab('map'));await W(2500);await dump('map-d4');
 for(const d of days){await ev(d=>GroveTravel.day(d),d);await W(1500);await dump('map-d'+d)}
 await ev(()=>GroveTravel.day(1));await W(1500);
 const pk=await ev(()=>{const M=GroveTMap.model(1);return M.pins.map(p=>p.key).concat(M.places.map(p=>p.key))});console.log('pins',pk);
 if(pk[0]){await ev(k=>GroveTMap.pick(k),pk[0]);await W(700);await dump('map-pin-picked')}
 const chip=await page.$('.tm-svg [data-mvm] rect');if(chip){const b=await chip.boundingBox();await page.mouse.click(b.x+b.width/2,b.y+b.height/2);await W(600);await dump('map-chip-pop');await page.keyboard.press('Escape');await W(300)}
 await ev(()=>GroveTMap.tool('line'));await W(400);await dump('map-line-tool');await ev(()=>GroveTMap.tool('line'));
 await ev(()=>GroveTMap.tool('note'));await W(400);await dump('map-note-tool');await ev(()=>GroveTMap.tool('note'));
 await ev(()=>GroveTMap.addPlace());await W(800);await dump('map-place-added');
 const mp=await ev(()=>{try{return GroveTMap.printHTML(1)}catch(e){return 'ERR '+e}});fs.writeFileSync(`${OUT}/print-map.html`,String(mp).slice(0,60000));
}
