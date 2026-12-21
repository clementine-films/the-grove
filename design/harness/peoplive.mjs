// read everything on the live People (Roster, Contact List, Info Forms; Casting has its own mock): every tab, panel, field, button, modal and print
import fs from 'fs';
const W=ms=>new Promise(r=>setTimeout(r,ms));const OUT=process.env.TOUT||'peoplive';fs.mkdirSync(OUT,{recursive:true});
export default async function(page,ok,shot,errs){
 const ev=(f,a)=>page.evaluate(f,a);
 const dump=async name=>{const d=await ev(()=>{const m=document.getElementById('main')||document.body;const vis=e=>e.offsetParent!==null||e.getClientRects().length;
   const lab=e=>(e.getAttribute('aria-label')||e.title||e.placeholder||(e.labels&&e.labels[0]&&e.labels[0].innerText)||e.closest('label')?.innerText||e.closest('.gp-f')?.querySelector('label')?.innerText||'').trim().replace(/\s+/g,' ').slice(0,60);
   const roots=[document.getElementById('side'),m,...document.querySelectorAll('#mdl,.modal,[role=dialog],.gp-panel,.gp-side,#gpPanel,.ph,.gk-help')].filter(Boolean);const C=[];
   for(const r of roots)for(const e of r.querySelectorAll('button,input,select,textarea,a,summary,[contenteditable=true],[onclick],[draggable=true]')){if(!vis(e))continue;const t=e.tagName;
     if(t==='SELECT')C.push('S: '+lab(e)+' ['+[...e.options].map(o=>o.text).slice(0,16).join(' | ')+'] = '+(e.selectedOptions[0]||{}).text+(e.disabled?' (disabled)':''));
     else if(['INPUT','TEXTAREA'].includes(t))C.push('I('+(e.type||t)+'): '+lab(e)+' = '+(e.type==='checkbox'?e.checked:String(e.value).slice(0,40))+(e.disabled?' (disabled)':''));
     else C.push(t[0]+': '+((e.innerText||e.textContent||'').trim().replace(/\s+/g,' ')||lab(e)||e.getAttribute('onclick')||'').slice(0,80)+(e.disabled?' (disabled)':'')+(e.draggable?' [drag]':''))}
   const pops=[...document.querySelectorAll('#mdl,.modal,[role=dialog]')].filter(vis).map(x=>x.innerText);
   const all=[m,...document.querySelectorAll('.gp-ph')].map(x=>x.closest('aside,.gp-side,.panel')||x);
   const cl=m.cloneNode(true);cl.querySelectorAll('select').forEach(x=>{const o=x.selectedOptions?x.selectedOptions[0]:null;x.replaceWith('['+(o?o.text:'')+'▾]')});cl.querySelectorAll('input').forEach(x=>x.replaceWith('['+(x.type==='checkbox'?(x.checked?'☑':'☐'):(x.value||x.placeholder||''))+']'));cl.querySelectorAll('details').forEach(d=>d.open=true);document.body.appendChild(cl);cl.style.cssText='position:absolute;left:-99999px;width:1400px';let T=cl.innerText;cl.remove();
   const ph=document.querySelector('.gp-ph');if(ph){const pn=ph.parentElement;if(!m.contains(pn))T+='\n\n== PANEL\n'+pn.innerText}
   const side=document.getElementById('side');return {text:(side?'== SIDE\n'+side.innerText+'\n\n':'')+T,ctl:[...new Set(C)],pops}});
  fs.writeFileSync(`${OUT}/${name}.txt`,'== TEXT\n'+d.text+'\n\n== POPS\n'+d.pops.join('\n----\n')+'\n\n== CONTROLS\n'+d.ctl.join('\n'));await shot(name)};
 const closeM=async()=>{await ev(()=>{if(window.closeModal)try{closeModal()}catch(e){}});await page.keyboard.press('Escape');await W(300)};
 await ev(()=>{window.print=()=>{window._printed=(window._printed||0)+1}});
 if(process.env.BLANK){await ev(()=>GroveShell.newProduction());await W(1200);await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-07')});await ev(()=>GroveShell.npCreate());await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000)}
 const go=async p=>{await ev(p=>GroveShell.tool('people',p),p);await W(1800)};
 await go('Roster');
 for(const t of ['cast','dp','bg','crew']){await ev(t=>GrovePeople.tab(t),t);await W(700);await dump('roster-'+t)}
 if(process.env.BLANK){await go('Contact List');await dump('contact');for(const k of ['cast','crew','aud']){await go('Info Forms');await ev(k=>GroveInfo.kind(k),k);await W(500);await dump('info-'+k+'-q');await ev(()=>GroveInfo.view('Sent & Returned'));await W(500);await dump('info-'+k+'-sent');await ev(()=>GroveInfo.view('Questions'))}return}
 // panels: every kind of person
 const ids=await ev(()=>{const o={};o.cast=GrovePeople.castPP(Object.keys(CAST)[0]).id;const minor=Object.keys(CAST).map(k=>GrovePeople.castPP(k)).find(p=>p.minor);o.minor=minor&&minor.id;const d=GrovePeople.dpRoles();o.dp=d[0]&&GrovePeople.dpPP(d[0]).id;const c=GrovePeople.crewRoles();o.crew=c[0]&&c[0].p.id;o.multi=(c.find(x=>(x.p.roles||[]).length>1)||{p:{}}).p.id;return o});console.log(ids);
 for(const [k,id] of Object.entries(ids)){if(!id)continue;await ev(id=>GrovePeople.at(id),id);await W(900);await ev(()=>document.querySelectorAll('.gp-ph ~ * details, details.gp-sz').forEach(d=>d.open=true));await W(300);await dump('panel-'+k)}
 // address mode on the crew panel
 if(ids.crew){await ev(id=>GrovePeople.at(id),ids.crew);await W(600);await ev(id=>GrovePeople.set(id,'start.m','addr',1),ids.crew);await W(600);await dump('panel-crew-address');await ev(id=>GrovePeople.set(id,'start.m','hood',1),ids.crew);await W(400)}
 // deal memo (Clearances) from the crew panel
 const memo=await page.$('.gp-pw');if(memo){await memo.click();await W(1000);await dump('panel-crew-dealmemo');await closeM();await go('Roster')}
 await ev(()=>GrovePeople.pick(null));await W(400);
 await ev(()=>GrovePeople.tab('cast'));await W(400);await ev(()=>GrovePeople.search('ma'));await W(500);await dump('roster-search');await ev(()=>GrovePeople.search(''));
 for(const [n,f] of [['fromdir-cast',"GrovePeople.tab('cast');GrovePeople.fromDir()"],['fromdir-dp',"GrovePeople.tab('dp');GrovePeople.fromDir()"],['fromdir-crew',"GrovePeople.tab('crew');GrovePeople.fromDir()"],['paste',"GrovePeople.tab('crew');GrovePeople.paste()"]]){await ev(f=>eval(f),f);await W(900);await dump(n);await closeM()}
 await ev(()=>GrovePeople.tab('crew'));await ev(()=>GrovePeople.newCrew());await W(900);await dump('new-crew-person');
 await go('Contact List');await dump('contact');
 await page.click('text=Print or save as PDF').catch(()=>{});await W(1500);await dump('contact-print');await closeM();
 for(const k of ['cast','crew','aud']){await go('Info Forms');await ev(k=>GroveInfo.kind(k),k);await W(600);await ev(()=>document.querySelectorAll('#main details').forEach(d=>d.open=true));await dump('info-'+k+'-q');if(k!=='aud'){await ev(()=>GroveInfo.view('Sent & Returned'));await W(600);await dump('info-'+k+'-sent');await ev(()=>GroveInfo.view('Questions'));await W(300)}}
 await ev(()=>GroveInfo.kind('cast'));await ev(()=>GroveInfo.view('Sent & Returned'));await W(500);
 const rv=await ev(()=>{const b=[...document.querySelectorAll('#main button')].find(x=>/Review|Answers/.test(x.textContent));if(b){b.click();return 1}return 0});if(rv){await W(800);await dump('info-review')}await closeM();
 await ev(()=>GroveInfo.view('Questions'));
}
