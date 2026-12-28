// The Schedule in its Stage C look (Dec 28): every page, tab and panel, every control twice, then left and come back to.
//   CLOCK=12 STEPS=./schlook.mjs node jb.mjs out     (W=1440 HH=900 · W=1280 HH=800 · W=390 HH=844)
//   BLANK=1 a production with nothing in it · WHO=view everything view only · SWEEP=0 skips the sweep of every control
import {second} from './two.mjs';import {edge,hidden} from './fit390.mjs';
export default async(page0,ok,shot0,errs0)=>{let page=page0,errs=errs0,shot=shot0;const who=process.env.WHO||'',blank=!!process.env.BLANK;
 if(blank){await page.evaluate(async()=>{const id=await GroveData.create({title:'Blank'});await GroveShell.open(typeof id==='string'?id:id.id)});await page.waitForFunction(()=>GroveShell.handle(),null,{timeout:30000});await page.waitForTimeout(2500)}
 if(who){const T=await page.evaluate(()=>GroveData.TOOLS.map(t=>t.id));const X=await second(page,{a:Object.fromEntries(T.map(t=>[t,'v'])),ed:[],s:{},r:'DP'});page=X.p;errs=X.errs;const out=process.argv[2]||'out';shot=async n=>X.p.screenshot({path:`${out}/${n}.png`})}
 const W=page.viewportSize().width,H=page.viewportSize().height,ph=W<=700;const ev=(f,a)=>page.evaluate(f,a),w=ms=>page.waitForTimeout(ms);const V=s=>page.locator(s).filter({visible:true}).first(),n=s=>page.locator(s).filter({visible:true}).count(),cl=async s=>{await V(s).click({timeout:4000});await w(220)};
 const none=o=>!Object.keys(o).length;const fits=async t=>{const r=await edge(page);const good=none(r.past)&&none(r.slide)&&none(r.small)&&!r.wide;ok(`${t}: fits ${W}${good?'':' '+JSON.stringify(r)}`,good);return good};
 const keeps=async t=>{if(ph)return;const r=await hidden(page);const good=!r.panel||none(r.under)&&r.slides<=1;ok(`${t}: the panel hides nothing${good?'':' '+JSON.stringify(r)}`,good)};
 await ev(()=>GroveShell.tool('sched'));await w(1500);await page.mouse.click(3,H-3);
 const PG=[['Setup'],['Scene Data'],['Elements'],['Schedule','Board'],['Schedule','Calendar'],['Schedule','Day Schedule'],['Schedule','DOOD'],['Schedule','Schedule Summary'],['Schedule','Suggestions'],['Versions & History'],['Rules & Validation'],['Print & Reports'],['Strip Colors'],['Layouts']];
 const to=async(p,t)=>{await ev(([p,t])=>{selSc=null;selDay=null;selB=null;castKeyOpen=false;if(typeof elSel!=='undefined')elSel=null;if(t)schTab=t;go(p);if(t&&schTab!==t){schTab=t;render()}},[p,t]);await w(420)};
 // ---- every page, twice
 for(const r of [1,2])for(const [p,t] of PG){await to(p,t);await fits(`${t||p} ${r}`)}
 // ---- a day's own crew pace is set in that day's panel only (Arsh, Dec 28)
 await to('Setup');ok('Setup has the production pace and no per-day boxes',await ev(()=>{const t=[...document.querySelectorAll('#main .sf .sl')].map(x=>x.textContent);return t.some(x=>/Production Crew Pace/i.test(x))&&!t.some(x=>/Day \d+ Override/i.test(x))}));
 // ---- a phone's two pickers reach every page and view
 if(ph){await to('Schedule','Board');ok('two pickers, Page and View',await n('.gz-pk-s')===1&&await n('.gz-pk-x')===1);const L=await page.locator('.gz-pk-x').locator('option').allTextContents();for(const r of [1,2])for(const t of ['DOOD','Calendar','Board']){const i=L.findIndex(x=>x.trim()===t);await page.locator('.gz-pk-x').selectOption({index:i});await w(350);ok(`View picker opens ${t} ${r}`,await ev(()=>schTab)===t)}}
 if(!blank){
 // ---- the Board
 await to('Schedule','Board');const F=()=>ev(()=>[...document.querySelectorAll('#main .dayblock')].filter(x=>x.querySelector('.sk-band')).map(x=>x.classList.contains('sk-shut')?1:0).join(''));
 const f0=await F();ok('one day starts open, the rest folded '+f0,(f0.match(/0/g)||[]).length===1);
 for(const r of [1,2]){await cl('.sk-fold');const a=await F();await cl('.sk-fold');const b=await F();ok(`Fold All Days, then Open ${r} ${a} ${b}`,!/0/.test(a)&&!/1/.test(b)||!/1/.test(a)&&!/0/.test(b))}
 if(/1/.test(await F()))await cl('.sk-fold');await fits('Board, all days open');
 for(const r of [1,2]){await cl('.sk-tw');const a=(await F())[0];await cl('.sk-tw');ok(`Day 1 folds and opens ${r}`,a==='1'&&(await F())[0]==='0')}
 await to('Setup');await to('Schedule','Board');ok('the days stay open after leaving',!/1/.test(await F()));
 ok('the day head: day, date, scenes, sun, Crew Call and Wrap',await ev(()=>{const h=document.querySelector('.sk-band');return ['.t','.dt','.sk-sub','.sk-sun','.sk-fg'].every(s=>h.querySelector(s)&&h.querySelector(s).textContent.trim())&&/Crew Call/.test(h.textContent)&&/Wrap/.test(h.textContent)}));
 if(ph)ok('phone: INT / EXT, pages and cast stand above the set',await ev(()=>{const r=document.querySelector('#main tr.strip'),a=r.querySelector('.sk-meta').getBoundingClientRect(),b=r.querySelector('.set').getBoundingClientRect();return a.bottom<=b.top+2&&/pgs/.test(r.querySelector('.sk-meta').textContent)}));
 // panels: a scene's five tabs, a day, a banner, the cast
 const sc=await ev(()=>String(BOARD[1].find(r=>r.t==='STRIP').sc));for(const r of [1,2]){await cl(`#main tr.strip[data-sc="${sc}"] ${ph?'.scn':'.scn'}`);ok(`a strip opens its scene ${r}`,await ev(()=>String(selSc))===sc);
   for(const t of ['Shoot','Notes','Script','Rules','Breakdown']){await page.locator('#pp .sk-tabs button').filter({hasText:t}).first().click();await w(260);await fits(`scene ${t} ${r}`);await keeps(`scene ${t} ${r}`)}
   const nx=await ev(()=>String(selSc));await cl('#pp [data-st="1"]');const b=await ev(()=>String(selSc));await cl('#pp [data-st="-1"]');ok(`‹ › step through the scenes ${r}`,b!==nx&&await ev(()=>String(selSc))===nx);
   const fd=await page.locator('#pp [data-fd]').count();for(let i=0;i<fd;i++){const B=page.locator('#pp [data-fd]').nth(i),a=await B.getAttribute('aria-expanded');await B.click();const b=await B.getAttribute('aria-expanded');await fits(`scene fold ${i} ${r}`);await B.click();ok(`scene fold ${i} opens and closes ${r}`,a!==b&&await B.getAttribute('aria-expanded')===a)}
   if(r===1)await page.keyboard.press('Escape');else await cl('#pp .phd .x');await w(200);ok(`closed ${r===1?'by Esc':'by ✕'}`,await ev(()=>selSc==null))}
 const kinds=[['day',`tr.dh[data-day="1"] .t`,()=>selDay==1],['banner','tr.ban .bl,tr.ban td:nth-child(2)',()=>!!selB]];for(const [k,s,q] of kinds)for(const r of [1,2]){await cl('#main '+s);ok(`the ${k} panel opens ${r}`,await ev(q));await fits(`${k} panel ${r}`);await keeps(`${k} panel ${r}`);await page.keyboard.press('Escape');await w(160)}
 for(const r of [1,2]){await page.locator('#main .boardbar button').filter({hasText:/^Cast/}).first().click();await w(250);ok(`Cast opens, one row per role ${r}`,await n('#pp .sk-ck')===await ev(()=>castKs().length));await fits(`cast panel ${r}`);await keeps(`cast panel ${r}`);await page.keyboard.press('Escape');await w(150);if(await n('#pp .sk-ck'))await cl('#pp .phd .x')}
 // [ ] step once, in and out of folded days
 if(!ph)for(const r of [1,2]){await ev(()=>{pickDay(1)});await w(200);await page.keyboard.press(']');await w(200);const a=await ev(()=>+selDay);await page.keyboard.press('[');await w(200);ok(`[ ] step one day ${r}`,a===2&&await ev(()=>+selDay)===1);await ev(()=>{selDay=null;const l=BOARD[1].filter(r=>r.t==='STRIP').at(-1).sc;pick(l)});await w(200);await page.keyboard.press(']');await w(250);ok(`] goes on into the next day ${r}`,await ev(()=>String(selSc)===String(BOARD[2].find(r=>r.t==='STRIP').sc)));await ev(()=>{selSc=null;render()})}
 if(!who){// typing: Adjust on the strip, then back
  if(!ph){const A=`#main tr.strip[data-sc="${sc}"] .sk-adj`,v0=await ev(sc=>S[sc].adj||'',sc),t0=await ev(sc=>_E.L[1].rows.find(r=>String(r.sc)===sc).dur,sc);for(const [v,d] of [['15',15],['0:30',30],['-15',-15]]){await V(A).fill(v);await page.keyboard.press('Enter');await w(260);const t=await ev(sc=>_E.L[1].rows.find(r=>String(r.sc)===sc).dur,sc);ok(`Adjust ${v} → ${t-t0} min`,v0!==''||t-t0===d)}await V(A).fill(v0);await page.keyboard.press('Enter');await w(250);ok('Adjust put back',await ev(sc=>S[sc].adj||'',sc)===v0)}
  // Move To, Start and End, then back by Undo
  await cl(`#main tr.strip[data-sc="${sc}"] .scn`);const d2=await ev(()=>String(Object.keys(DAYS)[1]));const b0=await ev(()=>JSON.stringify(BOARD));await page.locator('#mtD').selectOption(d2);await w(300);ok('Move To puts it on that day',String(await ev(sc=>dayOf(BOARD,sc),sc))===d2);
  await cl('#pp [data-me=first]');ok('Start puts it first',await ev(([sc,d])=>String(BOARD[d].find(r=>r.t==='STRIP').sc)===sc,[sc,d2]));await cl('#pp [data-me=last]');ok('End puts it last',await ev(([sc,d])=>String(BOARD[d].filter(r=>r.t==='STRIP').at(-1).sc)===sc,[sc,d2]));await ev(b=>{BOARD=JSON.parse(b);selSc=null;render()},b0);await w(250);
  // GS61: typing, then a click elsewhere
  for(const r of [1,2]){await cl(`#main tr.strip[data-sc="${sc}"] .scn`);await V('#pp textarea').click();await page.keyboard.press('End');await page.keyboard.type('q');const v=await V('#pp textarea').inputValue();const b=await page.locator('#pp .sk-tabs button').nth(2).boundingBox();await page.mouse.move(b.x+9,b.y+9);await page.mouse.down();await w(90);await page.mouse.up();await w(260);
   ok(`typed, then a click: both land ${r}`,await ev(([sc,v])=>S[sc].syn===v&&/Notes/.test(document.querySelector('#pp .sk-tabs .on').textContent),[sc,v]));await ev(sc=>{S[sc].syn=S[sc].syn.replace(/q$/,'');sdTab='Breakdown';selSc=null;render()},sc)}}
 // ---- Light
 for(const r of [1,2]){await cl('[data-lv=Light]');ok(`Light opens ${r}: a row a day`,await n('.sk-lt')===await ev(()=>Object.keys(DAYS).length)&&await n('.sk-lf')===1);await fits(`Light ${r}`);const at=()=>ev(()=>GroveSched.light.at()),a=await at();await cl('.sk-light [data-lst="1"]');const b=await at();await cl('.sk-light [data-lst="-1"]');ok(`Light ‹ › ${r}`,(a!==b||await at()===a));
   await page.locator('.sk-light [data-ls]').nth(2).click();await w(200);ok(`a strip in Light shows its sun ${r}`,await n('.sk-lt .sel')>=1);await cl('.sk-light [data-ld]');ok(`Light Times opens ${r}`,await n('#sunov .sunbox')===1);await fits(`Light Times ${r}`);await page.keyboard.press('Escape');await w(150);if(await n('#sunov .x'))await cl('#sunov .x');
   await cl('.sk-light [data-los]');ok(`Open Scene goes to the Board ${r}`,await ev(()=>selSc!=null&&!GroveSched.light.on()));await page.keyboard.press('Escape');await w(150)}
 // the sun drawn agrees with the times: at the horizon at sunrise and sunset
 await cl('[data-lv=Light]');ok('Rise and Set stand on the sky',await ev(()=>document.querySelectorAll('.sk-lt .pt:not(.sc)').length>=2*document.querySelectorAll('.sk-lt .sky:not(.none)').length));await cl('[data-lv=Board]');
 // ---- the other pages' own panels
 for(const r of [1,2]){await to('Schedule','DOOD');await cl(ph?'.sk-dcd':'.sk-dood tr[tabindex]');ok(`a person opens from the DOOD ${r}`,await n('#pp *')>3);await fits(`DOOD person ${r}`);await keeps(`DOOD person ${r}`);await page.keyboard.press('Escape');await w(200);
  await to('Elements');await cl('.sk-et button:has-text("Props")');await cl('.sk-elt .elr');ok(`an element opens ${r}`,await n('#pp *')>3);await fits(`element panel ${r}`);await keeps(`element panel ${r}`);await page.keyboard.press('Escape');await w(200)}
 }
 // ---- every control on every page, twice: nothing breaks, nothing runs off
 if(process.env.SWEEP!=='0'){const skip=/^(print|print or|save (or|pdf)|delete|remove|restore|reset|import|upload|download|send|budget incoming|try|apply|locations|script desk|shot plot|open day|unlock|clear)/i;let tried=0;
  for(const [p,t] of PG){await to(p,t);const L=await ev(()=>{const m=document.getElementById('main');return [...m.querySelectorAll('button,summary,[role=button]')].filter(x=>x.getClientRects().length&&!x.disabled&&!x.closest('.prpage,.lyscope')).map(x=>[(x.textContent.trim()||x.getAttribute('aria-label')||x.title||'').slice(0,40),x.className]).filter((x,i,a)=>a.findIndex(y=>y[1]===x[1]&&y[0].replace(/\d+/g,'')===x[0].replace(/\d+/g,''))===i).slice(0,70)});
   for(const [name,cls] of L){if(skip.test(name)||/✕|×|^\+/.test(name)||/x$/.test(cls))continue;for(const r of [1,2]){const e0=errs.length;const hit=await ev(([name,cls])=>{const b=[...document.querySelectorAll('#main button,#main summary,#main [role=button]')].find(x=>x.className===cls&&(x.textContent.trim()||x.getAttribute('aria-label')||x.title||'').slice(0,40)===name&&x.getClientRects().length&&!x.disabled)||(cls?[...document.querySelectorAll('#main button,#main summary')].find(x=>x.className===cls&&x.getClientRects().length&&!x.disabled):null);if(!b)return 0;b.scrollIntoView({block:'center'});b.click();return 1},[name,cls]);if(!hit)break;tried++;await w(90);
     if(await ev(()=>GroveBoard.tool())!=='sched'||await ev(()=>!document.getElementById('gShell').hidden)){await ev(()=>GroveShell.tool('sched'));await w(500);await to(p,t);break}
     const f=await edge(page);const bad=errs.length>e0||!none(f.past)||f.wide;if(bad)ok(`${t||p} › ${name} ${r} ${errs.slice(e0).join().slice(0,160)} ${JSON.stringify([f.past,f.wide])}`,false);
     await ev(()=>{const o=document.getElementById('sunov');if(o)o.remove();try{closeModal()}catch(e){}})}
    if(await ev(p=>page!==p,p)||await ev(t=>t&&schTab!==t,t))await to(p,t)}}
  ok(`${tried} presses across ${PG.length} pages`,tried>(blank?20:80))}
 for(const [p,t] of PG)await to(p,t);ok('no page errors '+[...new Set(errs)].join(' | ').slice(0,300),!errs.length)};
