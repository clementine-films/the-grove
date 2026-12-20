// read everything on the live Budget & Books: every tab, sub page, level, panel and pop
import fs from 'fs';
const W=ms=>new Promise(r=>setTimeout(r,ms));const OUT='budlive';
export default async function(page,ok,shot,errs){
 const ev=(f,a)=>page.evaluate(f,a);
 const dump=async name=>{const d=await ev(()=>{const m=document.getElementById('main');const vis=e=>e.offsetParent!==null||e.getClientRects().length;
   const lab=e=>(e.getAttribute('aria-label')||e.title||e.placeholder||(e.labels&&e.labels[0]&&e.labels[0].innerText)||e.closest('label')?.innerText||'').trim().replace(/\s+/g,' ').slice(0,60);
   const roots=[m,...document.querySelectorAll('.bb-ask,.bb-pop,.gk-help,.modal,[role=dialog]')].filter(Boolean);const C=[];
   for(const r of roots)for(const e of r.querySelectorAll('button,input,select,textarea,a[onclick],[contenteditable=true]')){if(!vis(e))continue;const t=e.tagName;
     if(t==='BUTTON'||t==='A')C.push(t[0]+': '+(e.innerText.trim().replace(/\s+/g,' ')||lab(e)).slice(0,70)+(e.disabled?' (disabled)':''));
     else if(t==='SELECT')C.push('S: '+lab(e)+' ['+[...e.options].map(o=>o.text).slice(0,14).join(' | ')+'] = '+(e.selectedOptions[0]||{}).text);
     else C.push('I('+(e.type||t)+'): '+lab(e)+' = '+(e.type==='checkbox'?e.checked:String(e.value).slice(0,40)))}
   const tips=[...m.querySelectorAll('.tip')].map(x=>x.textContent.trim()).slice(0,80);
   const pops=[...document.querySelectorAll('.bb-ask,.bb-pop,.gk-help')].filter(vis).map(x=>x.innerText);
   const cl=m.cloneNode(true);cl.querySelectorAll('select').forEach(x=>{const o=x.selectedOptions?x.selectedOptions[0]:null;x.replaceWith('['+(o?o.text:'')+'▾]')});cl.querySelectorAll('input').forEach(x=>x.replaceWith('['+(x.type==='checkbox'?(x.checked?'☑':'☐'):(x.value||x.placeholder||''))+']'));cl.querySelectorAll('details').forEach(d=>d.open=true);document.body.appendChild(cl);cl.style.cssText='position:absolute;left:-99999px;width:1400px';const T=cl.innerText;cl.remove();
   return {text:T,ctl:[...new Set(C)],tips,pops}});
  fs.writeFileSync(`${OUT}/${name}.txt`,'== TEXT\n'+d.text+'\n\n== POPS\n'+d.pops.join('\n----\n')+'\n\n== CONTROLS\n'+d.ctl.join('\n')+'\n\n== TIPS\n'+d.tips.join('\n'));await shot(name)};
 const click=async(txt,sc='#main')=>{const L=page.locator(sc+' button, '+sc+' a').filter({hasText:txt});if(!(await L.count())){console.log('no button',txt);return false}await L.first().click();await W(900);return true};
 const tab=async t=>{await ev(t=>GroveBB.tab(t),t);await W(1500)};
 await ev(()=>GroveShell.tool('budget'));await W(3000);await tab('Budget');await dump('01-topsheet');
 // levels
 const C=await ev(()=>Object.keys(GroveBB.chart()));console.log('cats',C.join(','));
 await ev(()=>GroveBB.lvl('cat','3500'));await W(1200);await dump('02-category');
 const acc=await ev(()=>{const A=GroveBB.LN().A;return Object.keys(A).filter(a=>A[a].length).sort((x,y)=>A[y].length-A[x].length).slice(0,40)});console.log('accts',acc.join(','));
 for(const a of ['3512',acc[0],'1100','2900']){await ev(a=>GroveBB.lvl('acct',a),a);await W(1200);await dump('03-acct-'+a)}
 // a line with sub items
 const sub=await ev(()=>{const A=GroveBB.LN().A;for(const a in A)for(const r of A[a])if(r.sub)return [a,r.id];return null});console.log('sub',sub);
 if(sub){await ev(([a,s])=>GroveBB.lvl('sub',a,s),sub);await W(1200);await dump('04-sub')}
 // the line panel
 await ev(()=>GroveBB.lvl('acct','3512'));await W(1200);await ev(()=>{const el=document.querySelector('.bb-t [data-k$=".d"]');el&&el.focus()});await page.keyboard.press('Meta+i');await W(1200);await dump('05-linepanel');
 const secs=await page.locator('.bb-drawer .bb-sec>button').count();for(let i=0;i<secs;i++){await page.locator('.bb-drawer .bb-sec>button').nth(i).click();await W(600)}await dump('05b-linepanel-open');await page.keyboard.press('Escape');await W(600);
 // labor line panel
 await ev(()=>GroveBB.lvl('acct',document.querySelector?'1100':'1100'));await W(1000);await ev(()=>{const el=document.querySelector('.bb-t [data-k$=".d"]');el&&el.focus()});await page.keyboard.press('Meta+i');await W(1200);
 {const n=await page.locator('.bb-drawer .bb-sec>button').count();for(let i=0;i<n;i++){await page.locator('.bb-drawer .bb-sec>button').nth(i).click();await W(500)}}await dump('05c-linepanel-labor');await page.keyboard.press('Escape');await W(500);
 // bar controls
 await ev(()=>GroveBB.lvl('top'));await W(1000);
 await click('Assumptions');await dump('06-assumptions');await page.keyboard.press('Escape');await W(400);await ev(()=>GroveBB.lvl('top'));await W(800);
 await click('View ▾');await dump('07-view');await page.keyboard.press('Escape');await W(400);await ev(()=>GroveBB.lvl('top'));await W(800);
 await click('Globals | Fringes');await dump('08-side-globals');await click('Fringes','.bb-side');await dump('08b-side-fringes');await click('Globals | Fringes');
 await click('Compare');await dump('09-compare');await click('Compare');
 await click('+ Category');await dump('10-showcat');await page.keyboard.press('Escape');await ev(()=>GroveBB.lvl('top'));await W(800);
 await ev(()=>{const t=document.querySelector('.bb-plus');t&&t.click()});await W(900);await dump('11-plus');await page.keyboard.press('Escape');await W(400);
 await click('Solve for cap');await W(800);await dump('12-solve');
 await ev(()=>GroveShell.tool('budget'));await tab('Budget');await click('Incoming');await dump('13-incoming');
 await page.keyboard.press('Meta+/');await W(500);await ev(()=>window.GroveKeys&&GroveKeys.help());await W(800);await dump('14-keys');await page.keyboard.press('Escape');
 // other tabs
 for(const t of ['Analysis','Expenses','Cost Report','Cash Flow & Financing','Setup','Print & Reports']){await tab(t);await dump('20-'+t.replace(/\W+/g,'_'));
   const navs=await ev(()=>[...document.querySelectorAll('#main nav:not(.bb-tabs) button, #main .bb-bar .r button.bb-btn.s, #main .seg button, #main [role=tablist] button')].filter(b=>b.offsetParent).map(b=>b.innerText.trim()).filter(Boolean));
   console.log(t,'navs',JSON.stringify(navs));
   for(const n of [...new Set(navs)]){await tab(t);if(await click(n))await dump('21-'+t.replace(/\W+/g,'_')+'--'+n.replace(/\W+/g,'_').slice(0,30))}}

 // line panel, section by section, on a plain line, a person row and a person's line
 const secWalk=async(acct,idx,nm)=>{await tab('Budget');await ev(a=>GroveBB.lvl('acct',a),acct);await W(1000);
   await ev(i=>{const el=[...document.querySelectorAll('.bb-t [data-k$=".d"]')][i]||document.querySelectorAll('.bb-t tbody tr')[i];el&&el.focus()},idx);await page.keyboard.press('Meta+i');await W(1000);
   for(const k of ['money','tags','more']){const b=page.locator(`.bb-drawer [data-sec=${k}]`);if(await b.count()){if((await b.getAttribute('aria-expanded'))!=='true')await b.click();await W(600);await dump(`30-panel-${nm}-${k}`)}}await page.keyboard.press('Escape');await W(500)};
 await secWalk('3512',0,'line');await secWalk('1601',0,'person');
 // the ⋯ on a row and the ▾ on a person
 await tab('Budget');await ev(()=>GroveBB.lvl('acct','1601'));await W(1000);await page.locator('.bb-t .bb-more').first().click();await W(800);await dump('31-row-more');await page.keyboard.press('Escape');
 await ev(()=>GroveBB.lvl('acct','1601'));await W(800);const car=page.locator('.bb-t button',{hasText:'▾'});if(await car.count()){await car.first().click();await W(800);await dump('31b-person-fold')}
 // + on an empty account (the add list)
 await ev(()=>GroveBB.lvl('cat','2600'));await W(900);await page.locator('.bb-plus').nth(1).click();await W(800);await dump('32-plus-acct');await page.keyboard.press('Escape');
 // items sheet
 await ev(()=>GroveBB.lvl('acct','3512'));await W(900);const lid=await ev(()=>GroveBB.LN().A['3512'][0].id);await ev(i=>GroveBB.sheet(i),lid);await W(1200);await dump('33-items-sheet');
 // version menu: new version ask, lock
 await ev(()=>GroveBB.lvl('top'));await W(800);await ev(()=>GroveBB.ver('+'));await W(700);await dump('34-new-version');await page.keyboard.press('Escape');await W(400);
 await ev(()=>GroveBB.ver(GroveBB.BB?GroveBB.BB().vers[0].id:'v1'));await W(1200);await dump('35-locked-version');
 await ev(()=>GroveBB.ver(GroveBB.BB().vers[GroveBB.BB().vers.length-1].id));await W(1000);
 // sub pages, two levels
 const SUBS={'Analysis':['Cap Solver','What Moves the Total','Ranges & Risk','Unit Costs','Scenarios'],'Expenses':['Ledger','Cards','Vendor Payments'],'Cost Report':['Report','Contingency','Wrap','Versions'],'Cash Flow & Financing':['Cash Flow','Financing','Daily Hot Costs'],'Setup':['Globals','Fringes','Charges','Accounts','Units & Tags','Theme'],'Print & Reports':[]};
 const SUB2={'Cap Solver':['Gap','Priorities','Moves','Routes'],'Cash Flow':['Plan','In the bank','Daily','Weekly','Monthly'],'Financing':['Sources','Rounds','Print'],'Cards':['All','Production cards','Personal cards','Petty cash','Returns']};
 const exact=async(t)=>{const L=page.locator('#main button').filter({hasText:new RegExp('^\\s*'+t.replace(/[&]/g,'.')+'\\s*$')});if(!(await L.count()))return false;await L.first().click();await W(900);return true};
 for(const t in SUBS){for(const s1 of SUBS[t]){await tab(t);if(!(await exact(s1))){console.log('missing',t,s1);continue}await dump(`40-${t}--${s1}`.replace(/[^\w-]+/g,'_'));
   for(const s2 of SUB2[s1]||[]){if(await exact(s2))await dump(`41-${t}--${s1}--${s2}`.replace(/[^\w-]+/g,'_'));else console.log('missing2',s1,s2)}}}
 await tab('Print & Reports');await dump('42-print');
 ok('done',1)}
