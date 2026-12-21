// every control, twice, at one size: W=1440|1280|390 node test.mjs (run from the harness folder, which has playwright-core)
import {chromium} from 'playwright-core';import fs from 'fs';
const R='/home/claude/the-grove/',V=R+'vendor/fonts/',u=f=>'data:font/ttf;base64,'+fs.readFileSync(V+f).toString('base64');
const FF=[['EB Garamond',600,'normal','EBGaramond-SemiBold'],['EB Garamond',600,'italic','EBGaramond-SemiBoldItalic'],['Lato',400,'normal','Lato-Regular'],['Lato',700,'normal','Lato-Bold']].map(([f,w,s,n])=>`@font-face{font-family:"${f}";font-weight:${w};font-style:${s};src:url(${u(n+'.ttf')})}`).join('');
const W=+(process.env.W||1440),H=+(process.env.H||{1440:900,1280:800,390:844}[W]),O=process.env.OUT||'.',ph=W<=900;fs.mkdirSync(O,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}),c=await b.newContext({viewport:{width:W,height:H}});await c.route(/googleapis/,r=>r.fulfill({status:200,contentType:'text/css',body:FF}));
const p=await c.newPage(),er=[];p.setDefaultTimeout(5000);p.on('pageerror',e=>er.push(String(e.stack).slice(0,260)));let n=0,bad=0;const ok=(t,x)=>{n++;if(!x){bad++;console.log('FAIL',t)}},s=t=>p.screenshot({path:`${O}/${W}_${t}.png`}),w=t=>p.waitForTimeout(t),ev=(f,x)=>p.evaluate(f,x),tx=q=>p.locator(q).first().innerText(),has=q=>p.locator(q).count().then(x=>x>0);
const load=async m=>{await p.goto('file://'+R+'design/budget-look/index.html');await w(150);if(m&&m!=='s'){await p.selectOption(ph?'#phsee':'#sds',m);await w(60)}};
const page=async v=>{if(ph){if(await has('#dk.mo .mbk'))await p.locator('#dk .mbk').first().click();await p.selectOption('#phpg',v)}else await p.click('#nav-'+v.replace(/\W/g,''));await w(40)};
const op=async id=>{await p.click(id);if(!ph)await p.click(id);await w(20)};
const sub=async t=>{await p.click('#tb-'+t.replace(/\W/g,''));await w(30)};
const back=async()=>{if(ph&&await has('#dk.mo .mbk'))await p.locator('#dk .mbk').first().click()};
const wide=async t=>{const x=await ev(()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth+1)o.push('page');const mn=document.querySelector('#mn');if(mn.scrollWidth>mn.clientWidth+1)o.push('main '+mn.scrollWidth+'>'+mn.clientWidth);document.querySelectorAll('.t2,.figs,.sh,.tp,.crw,.bar1,.pbd,.ptabs,.lane,.route .rh,.pk,.tgr,.gr2').forEach(e=>{if(e.offsetParent&&e.scrollWidth>e.clientWidth+3)o.push(e.className+' · '+e.textContent.trim().slice(0,30)+' '+e.scrollWidth+'>'+e.clientWidth)});return o});ok(t+' fits '+x.slice(0,4).join(' | '),!x.length)};
// every control in a scope, twice; whatever was clicked stays where it was
const SKIP=['page','sub','lvl','row','see','close','mx','eclose','iclose','toexp','foskip','fostart','mbk'],SKC=['see','page','ver'];
const crawl=async(t,scope)=>{const q=scope+' [data-a],'+scope+' select[data-c],'+scope+' input[type=checkbox][data-c]';
 const L0=await ev(([q,sk,skc])=>[...document.querySelectorAll(q)].filter(e=>e.offsetParent&&!e.disabled&&!sk.includes(e.dataset.a)&&!skc.includes(e.dataset.c)).length,[q,SKIP,SKC]);
 for(let i=0;i<L0;i++){for(let k=0;k<2;k++){const r=await ev(([q,i,sk,skc])=>{const L=[...document.querySelectorAll(q)].filter(e=>e.offsetParent&&!e.disabled&&!sk.includes(e.dataset.a)&&!skc.includes(e.dataset.c)),e=L[i];if(!e)return null;const id=e.id,y=e.getBoundingClientRect().top;
   if(e.tagName==='SELECT'){const j=[...e.options].findIndex(o=>o.value&&o.value!=='+'&&!o.selected);if(j>=0){e.selectedIndex=j;e.dispatchEvent(new Event('change',{bubbles:true}))}}else if(e.tagName==='SUMMARY')e.click();else e.click();
   const z=id&&document.getElementById(id);const moved=z&&z.offsetParent&&!z.closest('#mdl,#dk,.pop')?Math.round(z.getBoundingClientRect().top-y):0;return[id||e.dataset.a||e.dataset.c,moved]},[q,i,SKIP,SKC]);
  if(r)ok(`${t} ${r[0]} stays put (${r[1]})`,Math.abs(r[1])<3||ph||scope==='#dk'||/^(fold|items|pfold|gsum|plus|dots|exp|cs|mvf|attn|inc|incall|ldel|exdel|srow|sdel|sout|addgo|addx|addgrp|showcat|showacct|dradd|drdel|wrapd|vpaid|vdel|vadd|srcadd|srcdel|tieradd|bkadd|bkdel|rdel|radd|scdel|scsave|capply|ruse|keep|unkeep|chon|choff|gadd|gcoll|pkadd|pkdel|cardadd|topup|tudel|stadd|snap|sndel|expnew|exdup|cmp|lock|revise|pop|popx|cfv|fin|crv|bank|cfg|rx|tierto|scap|pmv|newcat|newacct|addpick|addall|addwho|z0|fo|ftier|pick|scc|spec|pron|prdep|prcol|prfmt|wm|ledf|forf|hday|hprev|gt|gf|solve|pt|tag|lf|copyto|fold|copyL|incacct|unit|view|theme|tagc|rch|mark|how)$/.test(String(r[0]).replace(/-.*/,''))||/^(fd|pf|it|dt|pl|cs|mf|w|at|ia|id|ir|lf|tb|fo|ft|pk|stc|tc|tg|cfv|cfg|bk|fin|crv|rx|tt|sp|pr|pdp|pcl|pf|wm|scf|sf|dv|uc|wk|sa|gs|gc|z0|th|vw|chn|cho|hc|ha|scc|sca|scd|kp|ru|rs|rc|rd|pu|pd|pi|cn|cb|ch|ck|cf|ce|vp|vx|wr|snv|snd|drd|dradd|drhold|srcadd|sx|tieradd|bkadd|bkd|unkeep|exnew|ed|exdup|exdel|ph|eo|ex|in|sn|ac|cr|mv|pf|pp|ppre|ppd|ppadd|ldel|spentB|aspent|lockB|cmpB|revB|asB|viewB|gfB|solveB|showcatB|showacctB|firstAdd|rmAcct|ap|aw|addall|apaid|aunpaid|addgo|addx|addgrp|hc|hprev|hdpr|isrc|pia|pid|keysB|splitB|snapB|prgo|pknew|pks|pkd|gadd|gcoll|chadd|fradd|pkadd|scat|saa|foplace|foth|fou|dpa|dp|dopen|dapply|dpk|capply|scsave|tu|tud|sta|stm|va|vt|vd|vm|vadd|vv|cardadd|gt|so|sd|sr|cr|incall|tr|tra|sc|st|ppf|pdl|yw|vtp|tm|vdep|ci|cn|ln)-?/.test(String(r[0])))}
  if(await has('#mdl.on'))await ev(()=>document.querySelector('#mdl [data-a=mx]')?document.querySelector('#mdl [data-a=mx]').click():document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})));
  if(await has('.pop'))await p.keyboard.press('Escape')}
 ok(t+' no errors '+er.join(' | '),!er.length);er.length=0};
const PAGES={'Budget':[],'Incoming':['Changes','History'],'Analysis':['Cap Solver','What Moves The Total','Ranges & Risk','Unit Costs','Scenarios'],'Expenses':['Ledger','Cards','Vendor Payments'],'Cost Report':['Report','Contingency','Wrap','Versions'],'Cash Flow & Financing':['Cash Flow','Financing','Daily Hot Costs'],'Setup':['Globals','Fringes','Charges','Accounts','Units & Tags','Theme'],'Print & Reports':[]};
// ---- the budget, level by level
await load();await s('top');await wide('top');
ok('sample estimate',(await tx('.figs')).includes('$19,482.52'));ok('over cap',(await tx('.figs')).includes('$982.52'));ok('grand total',(await tx('.grand')).includes('$19,482.52'));ok('group row has no solid bar',await ev(()=>getComputedStyle(document.querySelector('.gr')).backgroundColor)==='rgb(255, 255, 255)');
if(!ph){await p.locator('#tr-3500').scrollIntoViewIfNeeded();const y0=(await p.locator('#tr-3500').boundingBox()).y;await p.click('#tr-3500');ok('row click marks, stays',Math.abs((await p.locator('#tr-3500').boundingBox()).y-y0)<3&&await has('#tr-3500.sel'));await p.click('#tr-3500')}else await p.click('#tr-3500');ok('second click opens',(await tx('.crumb')).includes('Location Department'));
await op('#tr-3512');ok('account opens',(await tx('.crumb')).includes('Site Rentals'));await s('acct');await wide('acct');
ok('globe on a line using SD',await has('#ln-l26 .mk svg'));ok('terms chip',(await tx('#ln-l28')).includes('Terms?'));
ok('no panel until a line opens',!(await has('#dk.on')));
if(!ph){const ln=async()=>ev(()=>(document.querySelector('#dk h2')||{}).textContent||'');await p.click('#ln-l26');await w(40);ok('row click alone keeps panel closed',!(await has('#dk.on')));
 for(let i=0;i<2;i++){const y=(await p.locator('#ln-l26').boundingBox()).y;await p.keyboard.press('Meta+i');await w(60);ok('⌘I opens, row stays '+i,await has('#dk.on')&&Math.abs((await p.locator('#ln-l26').boundingBox()).y-y)<3);ok('focus stays on the sheet '+i,!/INPUT|SELECT|TEXTAREA/.test(await ev(()=>document.activeElement.tagName)));
  const a=await ln();await p.keyboard.press('ArrowDown');await w(60);const b=await ln();ok('↓ panel follows '+i,await has('#dk.on')&&b&&b!==a);await p.keyboard.press('ArrowUp');await w(60);ok('↑ back '+i,(await ln())===a);
  await p.keyboard.press('Tab');await w(40);ok('Tab goes into panel '+i,await ev(()=>!!document.activeElement.closest('#dk')));await p.keyboard.press('Escape');await w(60);ok('Esc closes, row still selected '+i,!(await has('#dk.on'))&&await has('#ln-l26.sel')&&(await tx('.crumb')).includes('Site Rentals'));
  await p.keyboard.press('Meta+i');await w(60);await p.keyboard.press('Meta+i');await w(60);ok('⌘I twice closes '+i,!(await has('#dk.on')));}
 await p.click('#ln-l27',{clickCount:2});await w(60);ok('double-click opens',await has('#dk.on'));await p.click('#ln-l28');await w(60);ok('click another line, panel follows',(await ln()).length>0&&await has('#ln-l28.sel'));await p.keyboard.press('Escape');await w(60);}
if(!ph){const y1=(await p.locator('#ln-l26').boundingBox()).y;await p.click('#dt-l26');ok('panel docks, row stays',Math.abs((await p.locator('#ln-l26').boundingBox()).y-y1)<3&&await has('#dk.on'));}else await p.click('#dt-l26');
for(const t of ['Tags','More','Money']){await p.click('#pt-'+t);ok('panel tab '+t,await has('#pt-'+t+'.on'));await wide('panel '+t);await s('panel_'+t)}
await p.selectOption('#ppy','parts');ok('in parts',await has('.parts'));await p.click('#ppre-0');ok('preset 50/50',(await tx('.parts')).includes('100%'));await p.click('#ppadd');ok('+ part',(await p.locator('.parts .pp').count())===3);await back();
// typing recalculates
if(!ph){await p.click('#c-l26-r');await p.fill('#c-l26-r','500');await w(60);ok('typing recalculates',(await tx('.figs')).includes('$20,032.52'));ok('focus kept',await ev(()=>document.activeElement.id)==='c-l26-r');await p.keyboard.press('Tab');await w(50);
 await p.click('#c-l26-a');ok('global shows its code while typing',(await p.inputValue('#c-l26-a'))==='SD');await p.keyboard.press('Escape');await p.click('#uB');await w(1000)}
// items in place (rec 16)
await load();await op('#tr-3500');await op('#tr-3512');await p.click('#it-l27');ok('break down in place',(await tx('#it-l27')).includes('1 Item'));await p.click('#sr-l27');ok('+ item',(await tx('#it-l27')).includes('2 Items'));await s('items');await wide('items');
await p.click('#it-l27');ok('items fold',!(await has('#sr-l27')));
// + between lines
await p.locator('#ln-l27').hover();if(ph)await p.click('#ln-l27',{position:{x:4,y:4}});await p.click('#pl-line-l27',{force:true});ok('add pop',await has('#addpop'));await p.click('#ap-0');await p.click('#addgo');ok('item added',await has('input[value="Site fee"]'));
await load();await op('#tr-1600');await op('#tr-1601');await p.locator('#ln-p3').hover();if(ph)await p.click('#ln-p3',{position:{x:4,y:4}});await p.click('#pl-line-p3',{force:true});ok('who?',(await tx('#addpop')).includes('Who?'));await p.click('#aw-0');await p.click('#addall');await p.click('#addgo');ok('person block added',(await p.locator('.pr').count())===3);await s('person');
// globals | fringes and the pops
await load();await p.click('#gfB');ok('globals panel',(await tx('#dk')).includes('Shoot days'));await p.fill('#gv-SD','4');await w(50);ok('global recalculates',!(await tx('.figs')).includes('$19,482.52'));await p.click('#gc-SD');ok('global highlights lines',await has('.tr.hl'));await back();if(ph)await p.click('#gfB');await p.click('#gt-F');ok('fringes tab',(await tx('#dk')).includes('Packages'));await s('gf');await back();
await load();await p.click('#asB');ok('assumptions',(await tx('#aspop')).includes('Student Film'));await p.keyboard.press('Escape');await p.click('#viewB');await p.click('#vw-fr');ok('fringes column off',!(await tx('.t2.hd')).includes('Fringes'));await p.keyboard.press('Escape');
await p.click('#cmpB');ok('compare',(await tx('#mn')).includes('Compare'));await p.click('#solveB');ok('solver docks',(await tx('#dk')).includes('Solve For Cap'));await back();
await p.click('#keysB');ok('keys',(await tx('#mdl')).includes('⇧⌘↑'));await p.click('#mx');
// keys
if(!ph){await load();await p.click('#tr-1200');await p.keyboard.press('ArrowDown');ok('↓ moves',await has('#tr-1300.sel'));await p.keyboard.press('Enter');ok('return opens',(await tx('.crumb')).includes('Continuity'));await p.keyboard.press('Escape');ok('esc up',(await tx('.crumb')).trim().startsWith('Topsheet'));
 await op('#tr-3500');await op('#tr-3512');await p.click('#ln-l26 .hd2');await p.keyboard.press('Meta+i');ok('⌘I opens details',(await tx('#dk')).includes('Orchard'));await p.keyboard.press('Escape');await p.keyboard.press('Meta+Shift+ArrowUp');ok('⇧⌘↑ topsheet',(await tx('.crumb')).trim().startsWith('Topsheet'))}
// ---- every page and sub page, every control twice
for(const m of ['s','lock','dir','blank']){for(const pg in PAGES){await load(m);if(m==='blank'&&pg==='Budget'){await s('blank_first');await wide('blank first');await crawl('blank first','#mn');continue}await page(pg);
  const subs=PAGES[pg].length?PAGES[pg]:[null];for(const t of subs){await load(m);await page(pg);if(t)await sub(t);await s(`${m}_${pg}_${t||''}`.replace(/\W+/g,'_'));await wide(`${m} ${pg} ${t||''}`);await crawl(`${m} ${pg} ${t||''}`,'#mn');if(await has('#dk.on')&&!ph)await crawl(`${m} ${pg} ${t||''} dock`,'#dk')}}
 // budget levels
 if(m!=='blank'){for(const [c,a] of [['1600','1601'],['3500','3512'],['2700','2701']]){await load(m);await op('#tr-'+c);await crawl(m+' cat '+c,'#mn');await load(m);await op('#tr-'+c);await op('#tr-'+a);await wide(m+' acct '+a);await crawl(m+' acct '+a,'#mn');
   await load(m);await op('#tr-'+c);await op('#tr-'+a);const d=p.locator('#mn [data-a=dots]').first();await d.click();for(const t of ['Money','Tags','More']){if(await has('#pt-'+t)){await p.click('#pt-'+t);await crawl(m+' panel '+a+' '+t,'#dk')}}}
  await load(m);await p.click('#gfB');await crawl(m+' globals','#dk');await load(m);await p.click('#gfB');await p.click('#gt-F');await crawl(m+' fringes','#dk')}}
// analysis sub tabs inside the cap solver
for(const t of ['Priorities','Moves','Routes']){await load();await page('Analysis');await p.click('#cs-'+t);await s('cap_'+t);await wide('cap '+t);await crawl('cap '+t,'#mn')}
await load();await page('Analysis');await p.click('#cs-Moves');await p.click('#pk-m2');ok('pick a move',(await tx('.meter')).includes('$330.00 Picked'));await p.click('#capply');ok('applied, leaves the list',!(await has('#mv-m2')));
if(!ph){await load();await page('Analysis');await p.click('#cs-Moves');await p.click('#mv-m3 b');await p.keyboard.press(' ');ok('space ticks',await p.isChecked('#pk-m3'));await p.keyboard.press('k');ok('k keeps out',!(await has('#mv-m3')))}
// incoming keys and history
await load();await page('Incoming');await p.click('#in-g1 b');if(!ph){await p.keyboard.press('a');ok('A accepts',!(await has('#in-g1')))}else{await back();await p.click('#ia-g1')}
await sub('History');ok('history row',(await tx('#mn')).includes('Night Days'));
// cash flow, financing, hot costs views
for(const v of ['InTheBank','Plan']){await load();await page('Cash Flow & Financing');await p.click('#cfv-'+v);for(const g of ['Daily','Monthly','Weekly']){await p.click('#cfg-'+g);await wide('cash '+v+' '+g)}await s('cash_'+v)}
for(const f of ['Rounds','Print']){await load();await page('Cash Flow & Financing');await sub('Financing');await p.click('#fin-'+f);await s('fin_'+f);await wide('fin '+f);await crawl('fin '+f,'#mn')}
await load();await page('Cash Flow & Financing');await sub('Daily Hot Costs');await p.selectOption('#hday','5');ok('not entered dashed',await has('.na'));
// expenses entry
await load();await page('Expenses');await p.click('#expnew');ok('new expense panel',(await tx('#dk')).includes('New Expense'));await s('exp_new');await back();
console.log(W,n-bad,'passed',bad,'failed',er);await b.close();
