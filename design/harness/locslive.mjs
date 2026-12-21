// read everything on the live Locations (Shooting Locations, Scouting with Sets to Find / compare / scout report / Tech Scouts /
// Fix List, Set Operations): every page, tab, panel, field, button, modal and print. BLANK=1, W=390 HH=844 too. Output in $TOUT (locslive).
import fs from 'fs';
const W=ms=>new Promise(r=>setTimeout(r,ms));const OUT=process.env.TOUT||'locslive';fs.mkdirSync(OUT,{recursive:true});
export default async function(page,ok,shot,errs){
 const ev=(f,a)=>page.evaluate(f,a);
 const dump=async name=>{const d=await ev(()=>{const m=document.getElementById('main')||document.body;const vis=e=>e.offsetParent!==null||e.getClientRects().length;
   const lab=e=>(e.getAttribute('aria-label')||e.title||e.placeholder||(e.labels&&e.labels[0]&&e.labels[0].innerText)||e.closest('label')?.innerText||e.closest('.gp-f,.cl-f')?.querySelector('label')?.innerText||'').trim().replace(/\s+/g,' ').slice(0,60);
   const roots=[document.getElementById('side'),m,document.getElementById('pp'),...document.querySelectorAll('#mdl,.modal,[role=dialog],.gp-panel,.gp-side,.gk-help,.gl-wrap,.glk')].filter(Boolean);const C=[];
   for(const r of roots)for(const e of r.querySelectorAll('button,input,select,textarea,a,summary,[contenteditable=true],[onclick],[draggable=true]')){if(!vis(e))continue;const t=e.tagName;
     if(t==='SELECT')C.push('S: '+lab(e)+' ['+[...e.options].map(o=>o.text).slice(0,16).join(' | ')+'] = '+(e.selectedOptions[0]||{}).text+(e.disabled?' (disabled)':''));
     else if(['INPUT','TEXTAREA'].includes(t))C.push('I('+(e.type||t)+'): '+lab(e)+' = '+(e.type==='checkbox'||e.type==='radio'?e.checked:String(e.value).slice(0,40))+(e.disabled?' (disabled)':'')+(e.readOnly?' (readonly)':''));
     else C.push(t[0]+': '+((e.innerText||e.textContent||'').trim().replace(/\s+/g,' ')||lab(e)||e.getAttribute('onclick')||'').slice(0,80)+(e.disabled?' (disabled)':'')+(e.draggable?' [drag]':''))}
   const pops=[...document.querySelectorAll('#mdl,.modal,[role=dialog]')].filter(vis).map(x=>x.innerText);
   const cl=m.cloneNode(true);cl.querySelectorAll('select').forEach(x=>{const o=x.selectedOptions?x.selectedOptions[0]:null;x.replaceWith('['+(o?o.text:'')+'▾]')});cl.querySelectorAll('input,textarea').forEach(x=>x.replaceWith('['+(x.type==='checkbox'?(x.checked?'☑':'☐'):(x.value||x.placeholder||''))+']'));cl.querySelectorAll('details').forEach(d=>d.open=true);document.body.appendChild(cl);cl.style.cssText='position:absolute;left:-99999px;width:1400px';let T=cl.innerText;cl.remove();
   const pp=document.getElementById('pp');if(pp&&pp.innerText.trim())T+='\n\n== PANEL\n'+pp.innerText;
   const side=document.getElementById('side');return {text:(side?'== SIDE\n'+side.innerText+'\n\n':'')+T,ctl:[...new Set(C)],pops}});
  fs.writeFileSync(`${OUT}/${name}.txt`,'== TEXT\n'+d.text+'\n\n== POPS\n'+d.pops.join('\n----\n')+'\n\n== CONTROLS\n'+d.ctl.join('\n'));await shot(name)};
 const closeM=async()=>{await ev(()=>{if(window.closeModal)try{closeModal()}catch(e){}});await page.keyboard.press('Escape');await W(300)};
 await ev(()=>{window.print=()=>{window._printed=(window._printed||0)+1}});
 if(process.env.BLANK){await ev(()=>GroveShell.newProduction());await W(1200);await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-28')});await ev(()=>GroveShell.npCreate());await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000)}
 const go=async p=>{await ev(p=>GroveShell.tool('loc',p),p);await W(1800)};
 const openAll=async()=>{await ev(()=>document.querySelectorAll('#main details,#pp details').forEach(d=>d.open=true));await W(300)};
 // ---------- Shooting Locations
 await go('Shooting Locations');await dump('locs');
 const locN=await ev(()=>[...document.querySelectorAll('.gpt tbody tr.r')].map(r=>r.dataset.n).filter(Boolean));console.log('locs',locN);
 for(const [i,n] of locN.entries()){await ev(n=>GrovePeople.pickLoc(n),n);await W(900);await openAll();await dump('loc-panel-'+i)}
 await ev(()=>GrovePeople.pickLoc(null));await W(300);
 await ev(()=>GrovePeople.locSearch('barn'));await W(400);await dump('locs-search');await ev(()=>GrovePeople.locSearch(''));
 // + New location (opens Scouting's new candidate)
 await ev(()=>{const b=[...document.querySelectorAll('#main button,#main a')].find(x=>/New location/.test(x.textContent));if(b)b.click()});await W(1000);await dump('locs-new');await closeM();
 // ---------- Set Operations
 await go('Set Operations');await openAll();await dump('ops');
 const opIds=await ev(()=>{try{return GrovePeople.ops().map(o=>o.id)}catch(x){return [...document.querySelectorAll('#main tr.r')].map(r=>r.dataset.id).filter(Boolean)}});console.log('ops',opIds);
 for(const [i,id] of opIds.slice(0,4).entries()){await ev(id=>GrovePeople.pickOp(id),id);await W(800);await openAll();await dump('op-panel-'+i)}
 await ev(()=>GrovePeople.pickOp(null));await W(300);
 await ev(()=>{const b=[...document.querySelectorAll('#main button')].find(x=>/^\+/.test(x.textContent.trim()));if(b)b.click()});await W(900);await dump('ops-new');await closeM();
 // ---------- Scouting
 await go('Scouting');await ev(()=>GroveScout.view('Sets to Find'));await W(800);await openAll();await dump('scout-sets');
 for(const f of ['To find','Scouting','On Hold','Locked','All'])await ev(f=>GroveScout.flt(f),f).catch(()=>{});
 await ev(()=>GroveScout.flt('To find'));await W(500);await dump('scout-sets-tofind');await ev(()=>GroveScout.flt('All'));
 await ev(()=>GroveScout.search('kitchen'));await W(400);await dump('scout-sets-search');await ev(()=>GroveScout.search(''));
 const setsL=await ev(()=>[...new Set([...document.querySelectorAll('#main [onclick*="GroveScout.cmp"]')].map(b=>{const m=b.getAttribute('onclick').match(/cmp\((".*?")\)/);return m?JSON.parse(m[1]):null}).filter(Boolean))]);console.log('sets',setsL);
 for(const [i,s] of setsL.slice(0,3).entries()){await ev(s=>GroveScout.cmp(s),s);await W(900);await openAll();await dump('scout-cmp-'+i)}
 // candidates: every stage + a virtual one
 const cands=await ev(()=>{const h=GroveShell.handle();return h.all('scand').map(r=>({id:r.id,st:r.d.stage,n:r.d.name}))});console.log('cands',cands);
 const byStage={};for(const c of cands)if(!byStage[c.st])byStage[c.st]=c;
 for(const [st,c] of Object.entries(byStage)){await ev(id=>GroveScout.rep(id),c.id);await W(1200);await openAll();await dump('scout-rep-'+st.replace(/\s/g,''))}
 if(!process.env.BLANK&&!process.env.SKIPVIRT){await ev(()=>{LOCS['Mill House']={stage:'Scouting',address:'7 Mill Rd',holding:'Mudroom'};saveSoon()});await W(1200);
  const vid=await ev(()=>GroveScout.candOf('Mill House'));if(vid){await ev(id=>GroveScout.rep(id),vid);await W(1100);await openAll();await dump('scout-rep-virtual')}}
 // modals from a Scouting report
 const sc=byStage['Scouting']||byStage['On Hold'];
 if(sc){await ev(id=>GroveScout.rep(id),sc.id);await W(900);
  await ev(id=>GroveScout.editSets(id),sc.id);await W(700);await dump('modal-editsets');await closeM();
  await ev(id=>GroveScout.lock(id),sc.id);await W(800);await dump('modal-lock');await closeM();
  await ev(id=>GroveScout.gallery(id),sc.id);await W(800);await dump('modal-gallery');await closeM();
  await ev(()=>GroveScout.print());await W(1500);await dump('print-menu');await closeM()}
 await ev(()=>GroveScout.newCand(null));await W(700);await dump('modal-newcand');await closeM();
 // Tech Scouts
 await go('Scouting');await ev(()=>GroveScout.view('Tech Scouts'));await W(900);await openAll();await dump('tech');
 const tid=await ev(()=>{const h=GroveShell.handle();const r=h.all('tscout');return r[0]&&r[0].id});
 if(tid){await ev(id=>GroveScout.tech(id),tid);await W(900);await openAll();await dump('tech-sel')}
 // Fix List
 await ev(()=>GroveScout.view('Fix List'));await W(900);await openAll();await dump('fix');
 await ev(()=>GroveScout.print());await W(1500);await dump('print-fix');await closeM();
 await ev(()=>GroveScout.view('Sets to Find'));
}
