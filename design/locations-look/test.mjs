// every control, twice, at one size: W=1440|1280|390 node test.mjs (run from the harness folder, which has playwright-core)
import {chromium} from 'playwright-core';import fs from 'fs';
const R='/home/claude/the-grove/',V=R+'vendor/fonts/',u=f=>'data:font/ttf;base64,'+fs.readFileSync(V+f).toString('base64');
const FF=[['EB Garamond',600,'normal','EBGaramond-SemiBold'],['EB Garamond',600,'italic','EBGaramond-SemiBoldItalic'],['Lato',400,'normal','Lato-Regular'],['Lato',700,'normal','Lato-Bold']].map(([f,w,s,n])=>`@font-face{font-family:"${f}";font-weight:${w};font-style:${s};src:url(${u(n+'.ttf')})}`).join('');
const W=+(process.env.W||1440),H=+(process.env.H||{1440:900,1280:800,390:844}[W]),O=process.env.OUT||'.',ph=W<=900,nr=W<=1100;fs.mkdirSync(O,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}),c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:ph?2:1,hasTouch:ph});await c.route(/googleapis/,r=>r.fulfill({status:200,contentType:'text/css',body:FF}));
const p=await c.newPage(),er=[];p.setDefaultTimeout(5000);p.on('pageerror',e=>er.push(String(e.stack).slice(0,300)));let n=0,bad=0;const ok=(t,x)=>{n++;if(!x){bad++;console.log('FAIL',t)}},s=t=>p.screenshot({path:`${O}/${W}_${t}.png`}),w=t=>p.waitForTimeout(t),ev=(f,x)=>p.evaluate(f,x),tx=q=>p.locator(q).first().evaluate(e=>e.innerText??e.textContent),has=q=>p.locator(q).count().then(x=>x>0);
const see=async m=>{await p.goto('file://'+R+'design/locations-look/index.html');await w(200);if(m!=='s'){await p.selectOption(nr?'#phsee':'#sds',m);await w(100)}};
const page=async v=>{if(nr)await p.selectOption('#phpg',v);else await p.click('#nav-'+v.replace(/\W/g,''));await w(80)};
const tab=async v=>{await cl('#tab-'+v.replace(/\W/g,''));await w(80)};
const wide=async t=>{const x=await ev(()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth+1)o.push('page '+document.documentElement.scrollWidth);const mn=document.querySelector('#mn');if(mn.scrollWidth>mn.clientWidth+1)o.push('main '+mn.scrollWidth+'>'+mn.clientWidth);
 document.querySelectorAll('.rw,.grp,.psh,.cr,.rr2,.lkr,.tp,.pcr').forEach(e=>{if(e.offsetParent&&e.scrollWidth>e.clientWidth+2)o.push((e.id||e.className)+' '+e.scrollWidth+'>'+e.clientWidth)});return o});ok(t+' fits, no sideways scroll'+(x.length?' '+x.slice(0,3).join(' | '):''),!x.length)};
const words=async t=>{const x=await ev(()=>document.body.innerText);ok(t+': no em dashes on screen',!x.includes('—'));ok(t+': no helper sentences',!/(come from|is a real place|never print|chosen in Call Sheets|keeps its own assignment|walk-through with)/i.test(x))};
const SKIP=['pg','tool','cdel','odel','tdel','lockgo','ncgo','esgo','printgo','newc','newop','newtech','phadd','phdel','fdel','ndel','ldel','pwdel','areadel','avdel','home','lclose','oclose','back','openrep','opentech','place','lopen','lsel','osel','tab','keys','prev','stage','lock','esets','photo'];
const MOVES=/^(psh-|g-|fg-|fl-|fit-|fr-|pk-|prB|prBW|prAll|prCr|lkf|st-|lc-|bk-|fb-|fo-|keysB|splitB|ts-|tw-|nf-|fd-|ch-|ls-|mbk)/;
const crawl=async(t,scope)=>{const q=`${scope} [data-a], ${scope} select[data-c], ${scope} input[type=checkbox][data-c]`;
 const L0=await ev(([q,sk])=>[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length&&!e.disabled&&!sk.includes(e.dataset.a)).length,[q,SKIP]);let did=0;
 for(let i=0;i<L0;i++)for(let k=0;k<2;k++){const r=await ev(([q,i,sk])=>{const L=[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length&&!e.disabled&&!sk.includes(e.dataset.a)),e=L[i];if(!e)return null;const id=e.id,y=e.getBoundingClientRect().top;
   if(e.tagName==='SELECT'){if(['see','page','avk','lto'].includes(e.dataset.c))return ['skip',0];const j=[...e.options].findIndex(o=>!o.selected&&!o.disabled);if(j>=0){e.selectedIndex=j;e.dispatchEvent(new Event('change',{bubbles:true}))}}
   else if(e.tagName==='INPUT')e.click();else e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
   const z=id&&document.getElementById(id);const moved=z&&z.getClientRects().length&&!z.closest('.pop,#mdl')?Math.round(z.getBoundingClientRect().top-y):0;
   if(document.getElementById('mdl').classList.contains('on')){const x=document.getElementById('mx');x&&x.click()}return [id||e.dataset.a||e.dataset.c,moved]},[q,i,SKIP]);
  if(r&&r[0]!=='skip'){did++;ok(`${t} ${r[0]} #${k+1} stays put (${r[1]})`,Math.abs(r[1])<3||ph||MOVES.test(r[0]))}}
 ok(`${t}: ${did} clicks`,did>0);await ev(()=>document.getElementById('un').classList.remove('on'))};
const cl=async q=>{if(ph&&await ev(q=>{const e=document.querySelector(q);return !!(e&&!e.closest('#dk,#mdl')&&document.getElementById('dk').classList.contains('on'))},q)){await p.keyboard.press('Escape');await w(60)}await p.click(q)};
const twice=async(q,t,chk)=>{for(const k of [1,2]){await cl(q);await w(80);ok(`${t} #${k}`,await chk(k))}};
const undoB=async()=>{await cl(ph?'#un button':'#uB');await w(80)};

for(const [m,nm] of [['s','The Sample'],['view','Leo Marsh · 1st AD (View Only)'],['blank','A Blank Production']]){await see(m);
 if(m==='blank'){ok('blank: No Locations Locked Yet',(await tx('#mn')).includes('No Locations Locked Yet'));await s('blank-locs');await wide('blank Shooting Locations');await words('blank');
  await cl('#em-sc');await w(80);ok('blank: Open Scouting goes there',(await tx('#mn')).includes('No Sets Yet'));await s('blank-scout');
  await cl('#em-cand');await w(80);ok('blank: New Candidate window',await has('#ncN'));await p.fill('#ncN','Mill House');await cl('#ncGo');await w(100);ok('blank: the candidate opens its report',await ev(()=>document.getElementById('rName').value==='Mill House'));
  await page('Scouting');await w(60);ok('blank: No Set Yet lists it',(await tx('#mn')).includes('No Set Yet'));
  await tab('Tech Scouts');ok('blank: No Tech Scouts Yet',(await tx('#mn')).includes('No Tech Scouts Yet'));await tab('Fix List');ok('blank: empty Fix List',(await tx('#mn .fig')).includes('0'));await wide('blank Fix List');
  await page('Set Operations');ok('blank: No Places Yet',(await tx('#mn')).includes('No Places Yet'));await cl('#em-op');await w(80);ok('blank: a new place waits for a name',!(await has('#mn .lst.op')));await p.fill('#oName','Bushwick Crew Meet');await p.locator('#oName').press('Tab');await w(80);ok('blank: named place joins the list',(await tx('#mn')).includes('Bushwick Crew Meet'));await crawl(nm+' Set Operations','#mn');continue}
 if(m==='view'){ok('view: no New Location',!(await has('#newLoc')));await cl('#l-FarmStand');await w(80);ok('view: panel has no boxes',!(await has('#dk input,#dk select,#dk textarea')));ok('view: values as plain text',(await tx('#dk')).includes('Pull-off beside the stand'));await s('view-panel');await crawl(nm+' panel','#dk');
  await page('Scouting');await cl('#s-FARMHOUSEKITCHEN');await w(80);ok('view: no Lock on the place',!(await has('[id^=lk-]')));await cl('#cn-scands2');await w(80);ok('view: report has no boxes',!(await has('#mn input:not([type=search]),#mn select.stt')));await s('view-report');
  await tab('Fix List');ok('view: Fix List read only',!(await has('#mn .lst select')));await s('view-fix');await page('Set Operations');ok('view: no New Place',!(await has('#newOp')));continue}
 // ---------------- the sample
 await s('locs');await wide(nm+' Shooting Locations');await words('Shooting Locations');
 ok('only locked places (rec 69)',await ev(()=>[...document.querySelectorAll('.lst.lc .rw:not(.sr)')].length===3));ok('backup under its set (4.5)',(await tx('#l-Farmhouse')).includes('Backup · Pine Hill house'));ok('paperwork on the row',(await tx('#l-FarmStand')).includes('Release Sent')&&(await tx('#l-FarmStand')).includes('Permit Approved'));
 await twice('#g-still','Still Being Scouted folds',async k=>(await has('.rw.sr'))===(k===1));await cl('#g-still');await w(60);ok('Still Being Scouted lists On Hold and Dropped',(await tx('#mn')).includes('Pine Hill house')&&(await tx('#mn')).includes('Applewood guesthouse'));
 const y0=await ev(()=>document.getElementById('l-FarmStand').getBoundingClientRect().top);await cl('#l-FarmStand');await w(80);ok('panel opens docked',await ev(()=>document.getElementById('lName').value==='Farm Stand'));if(!ph)ok('the clicked row never moves',Math.abs(y0-await ev(()=>document.getElementById('l-FarmStand').getBoundingClientRect().top))<3);
 await s('loc-panel');await wide(nm+' with panel');ok('On The Schedule first, open',(await tx('#ps-sched')).includes('Sc 5'));ok('On The Call Sheet open',await has('#lf-hosp'));ok('Paperwork folded with one value',(await tx('#psh-paper')).includes('Release Sent'));
 for(const k of ['paper','power','av','fixes','scout','photos','more','notes'])await twice('#psh-'+k,'section '+k+' opens and folds',async i=>i===1?await has('#ps-'+k+' .psb'):!(await has('#ps-'+k+' .psb')));
 await cl('#psh-av');await w(60);ok('availability limit listed',(await tx('#ps-av')).includes('Stand opens to customers'));await cl('#psh-av');await w(60);
 await p.fill('#lf-holding','The stand’s back room');await p.locator('#lf-holding').press('Enter');await w(80);ok('Return saves and moves down',await ev(()=>document.activeElement&&document.activeElement.id==='lf-bath'));ok('saved',await ev(()=>document.getElementById('lf-holding').value.startsWith('The stand')));
 await p.selectOption('#bk-FARMSTAND','t');await w(80);ok('a backup can be another place',await has('#bkn-FARMSTAND'));await p.fill('#bkn-FARMSTAND','Warwick Farm Market');await p.locator('#bkn-FARMSTAND').press('Tab');await w(80);ok('backup shows on the row',(await tx('#l-FarmStand')).includes('Backup · Warwick Farm Market'));await undoB();await undoB();
 await crawl(nm+' location panel','#dk');
 if(!ph){await p.keyboard.press('Escape');await w(60);ok('Esc closes, keeps the cursor',!(await has('#dk.on'))&&await has('#l-FarmStand.cur'));await ev(()=>document.activeElement.blur());await p.keyboard.press('ArrowUp');await w(60);await p.keyboard.press('Enter');await w(80);ok('↑ then Return opens Farmhouse',await ev(()=>document.getElementById('lName').value==='Farmhouse'));
  await p.keyboard.press('Escape');await p.keyboard.press('/');ok('/ searches',await ev(()=>document.activeElement.id==='q'));await p.keyboard.type('orchard');await w(80);ok('search filters',(await ev(()=>document.querySelectorAll('.lst.lc .rw:not(.sr)').length))===1);await p.fill('#q','');await w(60);await p.locator('#q').blur()}
 else await p.keyboard.press('Escape');
 await crawl(nm+' Shooting Locations','#mn');
 // ---- Scouting
 await page('Scouting');await s('sets');await wide(nm+' Sets To Find');await words('Scouting');ok('figures',(await tx('#mn .fig')).includes('Sets'));ok('sets in Courier',await ev(()=>getComputedStyle(document.querySelector('.lst.st .rw b')).fontFamily.includes('Courier')));
 await cl('#s-FARMHOUSEKITCHEN');await w(80);ok('a set opens its place',(await tx('#mn')).includes('Applewood guesthouse'));await s('place');await wide(nm+' place');
 await twice('#fr-4-scands2','free day cycles',async k=>(await tx('#fr-4-scands2')).includes(k===1?'No':'Not Asked'));await undoB();await undoB();
 await crawl(nm+' place','#mn');
 await cl('#cn-scands2');await w(80);ok('candidate name opens its report',(await tx('#mn')).includes('Who Came'));await s('report');await wide(nm+' report');
 await twice('#g-around','group folds',async k=>k===1?await has('#ln-scands2-around0'):!(await has('#ln-scands2-around0')));
 await p.fill('#la-look','Barn door frames the wide');await p.locator('#la-look').press('Enter');await w(80);ok('Return adds a line',(await tx('#mn')).includes('Lines')&&await ev(()=>[...document.querySelectorAll('#mn input')].some(i=>i.value==='Barn door frames the wide')));ok('focus stays in Add A Line',await ev(()=>document.activeElement.id==='la-look'));
 await cl('#fl-Problems');await w(60);ok('Problems filter',!(await has('#ln-scands2-look0')));await cl('#fl-All');await w(60);
 await cl('#rSets');await w(80);ok('Change Sets window',await has('#es-FARMHOUSEPORCH'));await cl('#esX');await w(60);
 await cl('#rPh');await w(80);await cl('#phAdd');await w(80);ok('a photo added',(await tx('#rPh')).includes('1'));await cl('#mx');await w(60);await undoB();
 await crawl(nm+' report','#mn');
 // Lock (rec 71)
 await cl('#rLock');await w(80);ok('Lock shows Now and After',(await tx('#mdl')).includes('After Locking')&&(await tx('#mdl')).includes('Now'));ok('a different value offers Use The Scout’s or Keep The Location’s',await has('#lc-address-k'));await s('lock');await wide(nm+' Lock');
 ok('Rename To is the default',await has('#ln-s.on'));await twice('#ln-k','Keep Farmhouse',async()=>(await tx('#mdl .lkr .af')).includes('Farmhouse'));await cl('#ln-s');await w(60);await twice('#lc-address-k','Keep The Location’s',async()=>(await tx('#mdl')).includes('Hollow Creek farmhouse, Warwick, NY'));await cl('#lkGo');await w(100);
 ok('locked: the location takes the scouted name',(await tx('#mn')).includes('Locked · Pine Hill House'));ok('address kept, one location',await ev(()=>_m.S.L['Pine Hill House'].address==='Hollow Creek farmhouse, Warwick, NY'&&!_m.S.L.Farmhouse));await page('Shooting Locations');ok('Shooting Locations shows the new name with its sets',(await tx('#mn')).includes('Pine Hill House')&&(await tx('#mn')).includes('FARMHOUSE – PORCH'));await page('Scouting');ok('the other candidate On Hold',await ev(()=>_m.S.C.find(c=>c.id==='scand~s1').stage==='On Hold'));
 await tab('Fix List');ok('its problems reach the Fix List',(await tx('#mn')).includes('No room big enough for the meal'));await undoB();ok('Undo takes the lock back',await ev(()=>_m.S.C.find(c=>c.id==='scand~s2').stage==='On Hold'));await tab('Fix List');
 // Fix List (rec 72)
 await s('fix');await wide(nm+' Fix List');ok('fixes grouped by day',(await tx('#mn')).includes('Day 4 · Mon, Dec 21'));ok('duplicates merged (PL37)',await ev(()=>[...document.querySelectorAll('.lst.fx .rw b,.lst.fx .rw input.b')].filter(e=>/Porch circuit/.test(e.textContent||e.value)).length===1));
 if(!ph){await p.locator('#fd-ascoutcfgf1, [id^=fd-af1]').first().focus().catch(()=>{});await ev(()=>{const r=document.querySelector('.lst.fx .rw[data-k^="a|"]');r&&r.focus()});await p.keyboard.press('Alt+ArrowRight');await w(80);ok('⌥→ moves the fix a day later',(await tx('#fg-5')).includes('2')||await ev(()=>_m.S.FX[0].by==='Day 5'));await p.keyboard.press('Alt+ArrowLeft');await w(80);ok('⌥← moves it back',await ev(()=>_m.S.FX[0].by==='Day 4'));
  await ev(()=>{const r=document.querySelector('.lst.fx .rw[data-k^="a|"]');r&&r.focus()});await p.keyboard.press(' ');await w(80);ok('Space ticks it done',await ev(()=>_m.S.FX[0].done));await undoB()}
 await p.selectOption('[id^=fb-rscands1]','Day 3');await w(80);ok('By is a day picker',(await tx('#mn')).includes('Day 3 · Sun, Dec 20'));await undoB();
 await p.fill('#fa-none','Ask the stand for a sign cover');await p.locator('#fa-none').press('Enter');await w(80);ok('Return adds a fix',(await tx('#mn')).includes('Ask the stand for a sign cover')||await ev(()=>[...document.querySelectorAll('#mn input')].some(i=>i.value==='Ask the stand for a sign cover')));await undoB();
 await crawl(nm+' Fix List','#mn');
 // Tech Scouts
 await tab('Tech Scouts');await s('tech');await wide(nm+' Tech Scouts');await twice('#ts-tscouts2','a tech scout opens',async()=>await ev(()=>document.getElementById('tLoc').value==='Farm Stand'));
 await twice('#g-who','Who Came folds',async k=>k===1?await has('#tw-ppo1'):!(await has('#tw-ppo1')));
 await p.fill('#na-Sound','Generator 100 ft from set');await p.locator('#na-Sound').press('Enter');await w(80);ok('Return adds a note',await ev(()=>[...document.querySelectorAll('#mn input')].some(i=>i.value==='Generator 100 ft from set')));await undoB();
 await crawl(nm+' Tech Scouts','#mn');
 // print
 await cl('#prB');await w(60);ok('Print menu',await has('#prPop'));await cl('#pk-fix');await w(60);await cl('#prGo');await w(80);ok('preview of the Fix List',(await tx('#mdl')).includes('Fix List'));await s('print');await cl('#mx');await w(60);
 // Set Operations
 await page('Set Operations');await s('ops');await wide(nm+' Set Operations');await words('Set Operations');ok('groups in Title Case',(await tx('#mn')).includes('Crew Meet')&&!(await tx('#mn')).includes('CREW MEET'));
 await cl('#o-opbase');await w(80);ok('place panel',await ev(()=>document.getElementById('oName').value==='Orchard Basecamp'));await crawl(nm+' place panel','#dk');
 await cl('#newOp');await w(80);ok('a new place waits for a name',(await ev(()=>_m.S.ops.filter(o=>o.name).length))===2);await p.keyboard.press('Escape');await w(60);ok('unnamed place drops on close',(await ev(()=>_m.S.ops.length))===2);
 await crawl(nm+' Set Operations','#mn');
 // keys window
 await cl('#keysB');await w(60);ok('keys window',(await tx('#mdl')).includes('⌥← ⌥→'));ok('no number keys',!/⌘\d|\b[1-9]\b then/.test(await tx('#mdl')));await cl('#mx');
}
console.log(`${W}: ${n-bad} / ${n} passed`+(er.length?'\nPAGE ERRORS\n'+[...new Set(er)].join('\n'):''));await b.close();
