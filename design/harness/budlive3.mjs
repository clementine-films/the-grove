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

 await ev(()=>GroveShell.tool('budget'));await W(3000);
 const pops=async n=>{await dump(n)};
 await tab('Expenses');await click('+ Expense');await dump('50-new-expense');await page.keyboard.press('Escape');await W(500);
 await tab('Expenses');await page.locator('#main .bb-more, #main button[aria-label=More]').first().click().catch(()=>{});await W(900);await dump('51-expense-more');await page.keyboard.press('Escape');
 await tab('Expenses');await click('Cards');await click('Statement');await dump('52-statement');await page.keyboard.press('Escape');
 await tab('Cash Flow & Financing');await click('Daily Hot Costs');await dump('53-hotcosts');
 const hb=page.locator('#main button').filter({hasText:/^Day /});if(await hb.count()){await hb.first().click();await W(800);await dump('53b-hotcosts-day')}
 await tab('Cash Flow & Financing');await click('Financing');await click('Sources');await page.locator('#main button,#main span,#main a').filter({hasText:/^▸$/}).first().click().catch(()=>{});await W(900);await dump('54-source-open');
 await tab('Analysis');await click('Scenarios');await page.locator('#main').getByText('▸').first().click().catch(()=>{});await W(900);await dump('55-scenario-open');
 await tab('Analysis');await click('What Moves the Total');await page.locator('#main .an-car').first().click().catch(()=>{});await W(900);await dump('56-moves-open');
 await tab('Budget');await ev(()=>GroveBB.tab('Incoming'));await W(1500);await click('Review');await dump('57-incoming-review');
 await tab('Setup');await click('Accounts');await page.locator('#main').getByText('▸').first().click().catch(()=>{});await W(900);await dump('58-setup-accounts-open');
 await tab('Setup');await click('Globals');await click('+ Global');await dump('58b-new-global');await page.keyboard.press('Escape');
 await tab('Print & Reports');await page.locator('#main summary,#main button').filter({hasText:'Suggested'}).first().click().catch(()=>{});await W(800);await dump('59-print-suggested');await click('+ Packet');await dump('59b-print-packet');await page.keyboard.press('Escape');
 await tab('Print & Reports');await page.locator('#main button').filter({hasText:/^Off$/}).first().click().catch(()=>{});await W(800);await dump('59c-print-watermark');
 await tab('Print & Reports');await click('Excel');await dump('59d-print-excel');
 // a labor account's +
 await tab('Budget');await ev(()=>GroveBB.lvl('acct','2701'));await W(1000);await dump('60-labor-acct');await page.locator('.bb-t .bb-plus').first().click().catch(()=>{});await W(900);await dump('60b-labor-plus');await page.keyboard.press('Escape');
 await ev(()=>GroveBB.lvl('acct','2212'));await W(1000);await page.locator('.bb-t .bb-plus').first().click().catch(()=>{});await W(900);await dump('61-items-plus');await page.keyboard.press('Escape');
 // a group: select two lines and ⌘G
 await ev(()=>GroveBB.lvl('acct','3512'));await W(1000);await ev(()=>{const el=document.querySelector('.bb-t [data-k$=".d"]');el.focus()});await page.keyboard.press('Shift+ArrowDown');await W(300);await page.keyboard.press('Meta+g');await W(1200);await dump('62-group');
 await page.keyboard.press('Control+`');await W(800);await dump('63-formulas');await page.keyboard.press('Control+`');
 await tab('Cash Flow & Financing');await click('Cash Flow');await click('Monthly');await dump('64-cash-monthly');await click('Daily');await dump('64b-cash-daily');
 ok('done',1)}
