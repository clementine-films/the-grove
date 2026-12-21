// every control, twice, at one size: W=1440|1280|390 node test.mjs (run from the harness folder, which has playwright-core)
import {chromium} from 'playwright-core';import fs from 'fs';
const R='/home/claude/the-grove/',V=R+'vendor/fonts/',u=f=>'data:font/ttf;base64,'+fs.readFileSync(V+f).toString('base64');
const FF=[['EB Garamond',600,'normal','EBGaramond-SemiBold'],['EB Garamond',600,'italic','EBGaramond-SemiBoldItalic'],['Lato',400,'normal','Lato-Regular'],['Lato',700,'normal','Lato-Bold']].map(([f,w,s,n])=>`@font-face{font-family:"${f}";font-weight:${w};font-style:${s};src:url(${u(n+'.ttf')})}`).join('');
const W=+(process.env.W||1440),H=+(process.env.H||{1440:900,1280:800,390:844}[W]),O=process.env.OUT||'.',ph=W<=900,nr=W<=1100;fs.mkdirSync(O,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}),c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:ph?2:1,hasTouch:ph});await c.route(/googleapis/,r=>r.fulfill({status:200,contentType:'text/css',body:FF}));
const p=await c.newPage(),er=[];p.setDefaultTimeout(5000);p.on('pageerror',e=>er.push(String(e.stack).slice(0,300)));let n=0,bad=0;const ok=(t,x)=>{n++;if(!x){bad++;console.log('FAIL',t)}},s=t=>p.screenshot({path:`${O}/${W}_${t}.png`}),w=t=>p.waitForTimeout(t),ev=(f,x)=>p.evaluate(f,x),tx=q=>p.locator(q).first().evaluate(e=>e.innerText??e.textContent),has=q=>p.locator(q).count().then(x=>x>0);
const see=async m=>{await p.goto('file://'+R+'design/people-look/index.html');await w(200);if(m!=='s'){await p.selectOption(nr?'#phsee':'#sds',m);await w(100)}};
const page=async v=>{if(nr)await p.selectOption('#phpg',v);else await p.click('#nav-'+v.replace(/\W/g,''));await w(80)};
const wide=async t=>{const x=await ev(()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth+1)o.push('page '+document.documentElement.scrollWidth);const mn=document.querySelector('#mn');if(mn.scrollWidth>mn.clientWidth+1)o.push('main '+mn.scrollWidth+'>'+mn.clientWidth);
 document.querySelectorAll('.rw,.band,.grp,.psh,.fact,.rvr,.tp').forEach(e=>{if(e.offsetParent&&e.scrollWidth>e.clientWidth+2)o.push((e.id||e.className)+' '+e.scrollWidth+'>'+e.clientWidth)});return o});ok(t+' fits, no sideways scroll'+(x.length?' '+x.slice(0,3).join(' | '):''),!x.length)};
const SKIP=['pg','see','pdel','roledel','avdel','qdel','dirgo','pastego','rsave','rall','rskip','rvclose','close','tool','upload'];
const MOVES=/^(psh-|qs-|pf|iv-|ik-|tab-|addB|prB|lookB|mNew|mDir|mPaste|em-|r-|cl-|cln-|srn-|dep-|pPhoto|pUnphoto|pRoleAdd|pAlso|stH|stA|pMinor|ru-|rvOther|audSz|prBW|prCr|fpv|fdl|keysB|splitB|mbk|rv-|pdf-|ss-)/;
const crawl=async(t,scope)=>{const q=`${scope} [data-a], ${scope} select[data-c], ${scope} input[type=checkbox][data-c]`;
 const L0=await ev(([q,sk])=>[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length&&!e.disabled&&!sk.includes(e.dataset.a)).length,[q,SKIP]);let did=0;
 for(let i=0;i<L0;i++)for(let k=0;k<2;k++){const r=await ev(([q,i,sk])=>{const L=[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length&&!e.disabled&&!sk.includes(e.dataset.a)),e=L[i];if(!e)return null;const id=e.id,y=e.getBoundingClientRect().top;
   if(e.tagName==='SELECT'){if(['see','page','avk'].includes(e.dataset.c))return ['skip',0];const j=[...e.options].findIndex(o=>!o.selected&&!o.disabled);if(j>=0){e.selectedIndex=j;e.dispatchEvent(new Event('change',{bubbles:true}))}}
   else if(e.tagName==='INPUT')e.click();else e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
   const z=id&&document.getElementById(id);const moved=z&&z.getClientRects().length&&!z.closest('.pop,#mdl')?Math.round(z.getBoundingClientRect().top-y):0;
   if(document.getElementById('mdl').classList.contains('on')){const x=document.getElementById('mx');x&&x.click()}return [id||e.dataset.a||e.dataset.c,moved]},[q,i,SKIP]);
  if(r&&r[0]!=='skip'){did++;ok(`${t} ${r[0]} #${k+1} stays put (${r[1]})`,Math.abs(r[1])<3||ph||MOVES.test(r[0]))}}
 ok(`${t}: ${did} clicks`,did>0);await ev(()=>document.getElementById('un').classList.remove('on'))};
const cl=async q=>{if(ph&&await ev(q=>{const e=document.querySelector(q);return !!(e&&!e.closest('#dk,#mdl')&&document.getElementById('dk').classList.contains('on'))},q)){await p.keyboard.press('Escape');await w(60)}await p.click(q)};
const T=async q=>(await p.locator(q).count())?tx(q):'';
const DK=ph?'#dk':'#dk';
const STATES=[['s','The Sample'],['dual','A Dual Role'],['view','Leo Marsh · 1st AD'],['names','Ada Quinn · Production Designer'],['blank','A Blank Production']];
for(const [m,nm] of STATES){await see(m);await s(m+'-roster');await wide(nm+' Roster');
 if(m==='blank'){ok('blank: No Cast Yet',(await tx('#mn')).includes('No Cast Yet'));await cl('#tab-crew');await w(60);ok('blank: No Crew Yet',(await tx('#mn')).includes('No Crew Yet'));await s('blank-crew');
  await cl('#em-newp');await w(80);ok('blank: New Person opens the panel',await has('#pName'));ok('nothing joins the list before a name',!(await has('#mn .lst.crew')));await p.fill('#pName','Rae Holt');await p.locator('#pName').press('Tab');await w(80);await p.selectOption('#pr-d0','CAMERA');await w(80);ok('named person joins the list',(await tx('#mn')).includes('Rae Holt'));
  await page('Contact List');ok('blank Contact List lists her',(await tx('#mn')).includes('Rae Holt'));await page('Info Forms');await cl('#iv-SentReturned');await w(60);ok('blank Info Forms cast empty',(await tx('#mn')).includes('No Cast Named Yet'));await wide('blank Info Forms');await crawl(nm+' Info Forms','#mn');continue}
 if(m==='dual'){ok('dual: 4 characters, 3 actors',(await tx('#mn .fig')).includes('Characters')&&(await tx('#mn .fig')).includes('Actors'));ok('both rows name Tess',(await tx('#r-ppc4')).includes('Tess Albright')&&(await tx('#r-ppc4')).includes('Dual Role'));
  await cl('#r-ppc4 .who');await w(80);ok('a character row opens the actor',await ev(()=>document.getElementById('pName').value==='Tess Albright'));ok('both rows lit',await has('#r-ppc1.on')&&await has('#r-ppc4.on'));
  if(!(await has('#pl-ch-4'))){await cl('#psh-role');await w(60)}ok('Also Plays lists Older June',await ev(()=>document.getElementById('pl-ch-4').value==='Older June'));ok('twin scenes with the double',(await tx('#ps-role .twin')).includes('Sc 6')&&(await tx('#ps-role .twin')).includes('Cara Voss'));
  ok('working days counted once',(await tx('#r-ppc1')).includes('Days 1–5'));await s('dual-panel');await wide(nm+' panel');
  await cl('#pl-x-4');await w(80);ok('✕ leaves Older June uncast',(await tx('#r-ppc4')).includes('Not Cast Yet'));await p.selectOption('#pPlay','pp~c4');await w(80);ok('+ Also Plays gives it back',(await tx('#r-ppc4')).includes('Tess Albright'));
  await cl('#tw-dbl');await w(80);ok('the double opens',await ev(()=>document.getElementById('pName').value==='Cara Voss'));ok('Double For Tess',await ev(()=>document.getElementById('pf-dbl').value==='pp~c1'));await crawl(nm+' double panel','#dk');
  await cl('#addB');await w(60);await cl('#mDbl');await w(80);if(!(await has('#pf-dbl'))&&await has('#psh-role')){await cl('#psh-role');await w(60)}ok('New Double opens empty',await has('#pf-dbl'));await p.fill('#pName','Rio Banks');await p.locator('#pName').press('Tab');await w(80);await p.selectOption('#pf-dbl','pp~c2');await w(80);ok('the new double joins under Doubles',(await tx('#mn')).includes('Rio Banks'));
  await cl('#r-ppc1 .who');await w(80);await crawl(nm+' actor panel','#dk');await crawl(nm+' cast list','#mn');
  await page('Contact List');ok('Contact List: one line for Tess',(await tx('#mn')).includes('1 · June / 4 · Older June'));ok('Doubles group',(await tx('#mn')).includes('Doubles'));await s('dual-contact');
  await page('Info Forms');await cl('#ik-cast');await w(60);await cl('#iv-SentReturned');await w(60);ok('one info form for Tess',(await tx('#mn')).includes('June / Older June'));continue}
 if(m==='view'){ok('view only: no Add',!(await has('#addB')));ok('view only: no grips',!(await has('#mn .grip')));await cl('#r-ppc1 .who');await w(80);ok('view only: panel has no inputs',!(await has('#dk input,#dk select')));ok('view only: values as plain text',(await tx('#dk')).includes('SAG-AFTRA Member'));await s('view-panel');await crawl(nm+' panel','#dk');
  await page('Info Forms');ok('view only: no question boxes',!(await has('#mn input.qf')));await page('Contact List');ok('view only sees cells',(await tx('#mn')).includes('(917) 555-0142'));continue}
 if(m==='names'){ok('names only: no Cell column',!(await tx('#mn')).includes('(917)'));await cl('#r-ppc1 .who');await w(80);ok('names only: no Contact section',!(await has('#ps-contact')));await page('Contact List');ok('Contact List without phones',!(await tx('#mn')).includes('(917)'));ok('no Production Staff Only badge',!(await tx('#mn')).includes('Production Staff Only'));await wide(nm+' Contact List');continue}
 // ---- the sample
 ok('cast list',(await tx('#mn')).includes('Tess Albright'));ok('cast IDs',(await tx('#r-ppc3')).includes('3'));
 const y0=await ev(()=>document.getElementById('r-ppc1').getBoundingClientRect().top);await cl('#r-ppc1 .who');await w(80);ok('panel opens docked',await ev(()=>document.getElementById('pName').value==='Tess Albright'));if(!ph)ok('the clicked row never moves',Math.abs(y0-await ev(()=>document.getElementById('r-ppc1').getBoundingClientRect().top))<3);
 await wide(nm+' Roster with panel');await s('cast-panel');
 ok('Credit Name field (rec 63)',await has('#pf-credit'));ok('no Minor section for an adult (rec 7)',!(await has('#ps-minor')));ok('conflict listed',(await tx('#ps-av')).includes('Theater show nights'));
 await cl('#pMinor');await w(80);ok('Under 18 shows the Minor section',await has('#ps-minor'));ok('Minor tag on the row',(await tx('#r-ppc1')).includes('Minor'));await cl('#pMinor');await w(80);ok('back to 18 or over',!(await has('#ps-minor')));
 await p.fill('#pf-credit','Tess M. Albright');await p.locator('#pf-credit').press('Tab');await w(80);await cl('#psh-cst');await w(60);ok('Casting section opens',(await tx('#ps-cst')).includes('Choice 1'));
 await cl('#psh-role');await w(60);ok('Cast section folds and shows one value',(await tx('#psh-role')).includes('SAG-AFTRA Member'));await cl('#psh-role');await w(60);
 // Availability add
 await p.fill('#avD','2026-12-19');await p.fill('#avN','Callback for a play');await cl('#avAdd');await w(80);ok('conflict added',(await tx('#ps-av')).includes('Callback for a play'));await cl(ph?'#un button':'#uB');await w(80);ok('undo removes it',!(await tx('#ps-av')).includes('Callback for a play'));
 if(!ph){await p.keyboard.press('Escape');await w(60);await cl('#r-ppc2 .who');await w(60);await p.keyboard.press('ArrowDown');await w(60);ok('↓ moves to the next person',await ev(()=>document.getElementById('pName').value==='Luz Cardenas'));await p.keyboard.press('Alt+ArrowUp');await w(80);ok('⌥↑ renumbers Marisol to 2',(await tx('#r-ppc3')).trim().startsWith('2')||(await tx('#r-ppc3')).includes('2'));await p.keyboard.press('Meta+z');await w(80);ok('⌘Z puts her back at 3',(await tx('#r-ppc3')).includes('3'))}
 await p.fill('#pf-ck','1');await p.locator('#pf-ck').press('Tab');await w(80);await p.keyboard.press('Meta+z');await w(60);
 await crawl(nm+' cast panel','#dk');await crawl(nm+' cast list','#mn');
 // tabs
 for(const t of ['dp','bg','crew']){await cl('#tab-'+t);await w(80);await wide(nm+' '+t);await s('tab-'+t);if(t==='bg')ok('Background from Casting',(await tx('#mn')).includes('Milo Reyes'))}
 await cl('#tab-crew');await w(60);ok('crew bands',(await tx('#mn')).includes('Production'));ok('deal memos figure',(await tx('#mn .fig')).includes('Deal Memos Not Signed'));
 await cl('#r-ppo5-0 .who');await w(80);ok('crew panel',(await tx('#dk')).includes('Paperwork'));ok('Deal Memo links to its home',(await tx('#pMemo')).includes('Open'));ok('crew working days',(await tx('#ps-prod')).includes('Days 1–5'));
 if(!(await has('#pRoleAdd'))){await s('dbg-norole');console.log('DBG',await ev(()=>[document.getElementById('dk').innerText.slice(0,200),!!document.getElementById('r-ppo5-0')]));if(await has('#psh-role'))await cl('#psh-role');await w(60)}
 await cl('#pRoleAdd');await w(80);await p.selectOption('#pr-d1','CAMERA');await w(60);await p.fill('#pr-t1','Steadicam Operator');await p.locator('#pr-t1').press('Tab');await w(80);ok('second role shows on the list under Camera',(await tx('#mn')).includes('Steadicam Operator'));
 await cl('#pr-x1');await w(80);ok('role removed',!(await tx('#mn')).includes('Steadicam Operator'));
 await cl('#stA');await w(60);ok('Address mode',await has('#pf-addr'));await cl('#stH');await w(60);
 // Kai: off Day 3 in Call Sheets
 const kai=await ev(()=>document.querySelector('[data-id] b')&&[...document.querySelectorAll('.rw')].find(r=>r.innerText.includes('Kai Moreno')).dataset.id);await cl(`[data-id="${kai}"] .who`);await w(80);await cl('#psh-prod');await w(60);ok('Kai off Day 3 (PL8)',(await tx('#ps-prod')).includes('Off Day 3'));
 if(!ph){await cl('#dep-CAMERA');await w(60);await p.keyboard.press('Alt+ArrowUp');await w(80);const o=await ev(()=>[...document.querySelectorAll('.band .g')].map(e=>e.textContent));ok('⌥↑ moves Camera above Props',o.indexOf('Camera')<o.indexOf('Props'));await p.keyboard.press('Meta+z');await w(60);await p.keyboard.press('Escape')}
 await cl('#pX').catch(()=>{});await w(60);
 // remove + undo
 const mo=await ev(()=>[...document.querySelectorAll('.rw')].find(r=>r.innerText.includes('Mo Diallo')).dataset.id);await cl(`[data-id="${mo}"] .who`);await w(80);await cl('#pDel');await w(80);ok('removed at once',!(await tx('#mn')).includes('Mo Diallo'));await cl('#un button');await w(80);ok('Undo bar brings him back',(await tx('#mn')).includes('Mo Diallo'));
 // new person: nothing saved until named
 await cl('#addB');await w(60);await cl('#mNew');await w(80);ok('new person panel',await has('#pName'));const cnt=await tx('#tab-crew');await cl('#pX');await w(80);ok('closing an unnamed person leaves nothing (PL9)',(await tx('#tab-crew'))===cnt);
 await cl('#addB');await w(60);await cl('#mNew');await w(80);await p.fill('#pName','Rae Holt');await p.locator('#pName').press('Tab');await w(80);ok('a named person joins',(await tx('#tab-crew')).includes('22'));
 // paste
 await cl('#addB');await w(60);await cl('#mPaste');await w(80);await p.fill('#pasteT','Jo Park, Grip, GRIP\nEli Moss, Gaffer');await w(80);ok('paste preview',(await tx('#mdl')).includes('Eli Moss'));await cl('#mAdd');await w(80);ok('pasted people added',(await tx('#mn')).includes('Jo Park'));await s('crew-pasted');
 // from People & Vendors (cast: each their own character)
 await cl('#tab-cast');await w(60);await cl('#addB');await w(60);await cl('#mDir');await w(80);ok('a cast character is never offered: recast in Casting',(await tx('#mdl')).includes('Every Character Has An Actor')&&await has('#mCasting'));await cl('#mx');await w(60);
 await cl('#tab-crew');await w(60);await cl('#r-ppo5-0 .who');await w(80);await crawl(nm+' crew panel','#dk');
 await cl('#tab-crew');await w(60);await crawl(nm+' crew list','#mn');
 // Contact List
 await page('Contact List');await wide(nm+' Contact List');ok('Background on the Contact List (PL41)',(await tx('#mn')).includes('Milo Reyes'));ok('groups in Title Case',(await tx('#mn')).includes('Hair & Makeup'));ok('no badge',!(await tx('#mn')).includes('Production Staff Only'));ok('no em dashes on screen',!(await ev(()=>document.body.innerText.includes('—'))));await s('contact');
 await cl('#cln-ppc1');await w(80);ok('a name opens the same panel',await ev(()=>document.getElementById('pName').value==='Tess Albright'));await cl('#pX');await w(60);
 await cl('#prB');await w(60);await cl('#prGo');await w(80);ok('print preview',(await tx('#mdl')).includes('Contact List'));ok('print groups plain Title Case',(await tx('#mdl .prp')).includes('Production'));await s('contact-print');await cl('#pvBW');await w(60);ok('black and white',await has('.prp.bw'));await cl('#mx');await w(60);
 await crawl(nm+' Contact List','#mn');
 // Info Forms
 await page('Info Forms');await wide(nm+' Info Forms');await s('info-q');ok('Questions: Contact section',await ev(()=>[...document.querySelectorAll('#mn input.qf')].some(i=>i.value==='Full Legal Name')));
 await p.fill('#qa-castContact','Instagram');await p.press('#qa-castContact','Enter');await w(80);ok('question added',await ev(()=>[...document.querySelectorAll('#mn input.qf')].some(i=>i.value==='Instagram')));await p.keyboard.press('Meta+z').catch(()=>{});
 await cl('#lookB');await w(60);ok('Look menu',await has('#thC'));await cl('#lookB');await w(60);
 await cl('#fpv');await w(80);ok('form preview',(await tx('#mdl')).includes('Cast Information Form'));await s('info-preview');await cl('#mx');await w(60);
 await crawl(nm+' Info Forms Questions','#mn');
 await cl('#ik-cast');await w(60);await cl('#iv-SentReturned');await w(80);await wide(nm+' Sent & Returned');ok('sorted: Not Sent before Returned',await ev(()=>{const t=document.querySelector('.lst.snt').innerText;return t.indexOf('Gil Ostrow')<t.indexOf('Tess Albright')}));
 await cl('#up-ppc3');await w(80);ok('upload: review docks',await has('#dk #rSave'));await s('info-review');await wide(nm+' review');
 await cl('#ru-1-0');await w(60);await cl('#rSave');await w(80);ok('saved: review closes',!(await has('#rSave')));ok('Luz no longer waiting',!(await tx('#mn')).includes('Review'));
 await page('Roster');await cl('#tab-cast');await w(60);await cl('#r-ppc3 .who');await w(80);if(!(await has('#pf-credit')))await cl('#psh-role');await w(60);ok('Credit Name reached the Roster',await ev(()=>document.getElementById('pf-credit').value==='Luz María Cárdenas'));ok('Keep left Pronouns',await ev(()=>document.getElementById('pf-pron').value===''));
 await page('Info Forms');await cl('#ik-cast');await w(60);await cl('#iv-SentReturned');await w(60);await cl('#up-ppdregular');await w(80);await p.keyboard.press('Meta+Enter');await w(80);ok('⌘Return uses all',!(await has('#rSave')));
 await cl('#ik-crew');await w(80);ok('crew Sent & Returned',(await tx('#mn')).includes('Max Reyes'));await crawl(nm+' Sent & Returned','#mn');
 await cl('#ik-aud');await w(80);ok('Audition: Sizes switch',await has('#audSz'));await cl('#audSz');await w(60);ok('Sizes adds Wardrobe',(await tx('#mn')).includes('Wardrobe'));await crawl(nm+' Audition','#mn');
 if(!ph){// keys (K14, K43 to K51, C8, K25)
  await page('Roster');await cl('#tab-crew');await w(60);await p.keyboard.press('Escape');await w(60);await ev(()=>document.activeElement.blur());
  await p.keyboard.press('/');await w(40);ok('/ focuses Search',await ev(()=>document.activeElement.id==='q'));await ev(()=>document.activeElement.blur());
  await p.keyboard.press('ArrowDown');await w(60);ok('↓ puts a visible cursor on a row',await has('.rw.cur'));await p.keyboard.press('ArrowDown');await w(60);const cu=await ev(()=>document.querySelector('.rw.cur').dataset.id);
  await p.keyboard.press('Enter');await w(80);ok('Return opens the row under the cursor',await ev(c=>document.querySelector('.rw.on')&&document.querySelector('.rw.on').dataset.id===c,cu));
  await p.keyboard.press('Escape');await w(60);ok('Esc closes, cursor stays on the row',await ev(c=>!!document.querySelector('.rw.cur[data-id="'+c+'"]'),cu));
  await p.keyboard.press('Meta+i');await w(80);ok('⌘I opens it',await has('#dk.on'));
  await ev(()=>document.getElementById('pf-pref')&&document.getElementById('pf-pref').focus());if(await ev(()=>document.activeElement.id==='pf-pref')){await p.keyboard.type('Ivy');await p.keyboard.press('Enter');await w(80);ok('Return in a field saves and moves on',await ev(()=>document.activeElement.id==='pf-pron'));ok('the value saved',await ev(()=>document.getElementById('pf-pref').value==='Ivy'))}
  await p.keyboard.press('Escape');await w(60);await ev(()=>document.activeElement.blur());const nm0=await tx('#mn');
  await p.keyboard.press('Meta+Backspace');await w(80);ok('⌘Delete removes the crew member',(await tx('#mn')).length<nm0.length);await p.keyboard.press('Meta+z');await w(80);ok('⌘Z brings them back',(await tx('#mn')).length===nm0.length);
  await p.keyboard.press('Meta+Enter');await w(80);ok('⌘Return on Crew starts a new person',await ev(()=>document.activeElement.id==='pName'));await p.keyboard.press('Escape');await w(60);
  await p.keyboard.press('g');await p.keyboard.press('l');await w(80);ok('G then L opens Contact List',(await tx('.tp h1'))==='Contact List');
  await p.keyboard.press('g');await p.keyboard.press('i');await w(80);ok('G then I opens Info Forms',(await tx('.tp h1'))==='Info Forms');
  await cl('#ik-cast');await w(60);await cl('#iv-Questions');await w(60);
  await p.click('#qf-castContact-1');await p.keyboard.press('Enter');await w(60);ok('Return in a question moves down the column',await ev(()=>document.activeElement.id==='qf-castContact-2'));
  await p.keyboard.press('Alt+ArrowUp');await w(80);ok('⌥↑ moves the question up',await ev(()=>document.getElementById('qf-castContact-1').value==='Pronouns'));await p.keyboard.press('Meta+z');await w(60);
  const qn=await ev(()=>document.querySelectorAll('[id^=qf-castContact]').length);await p.click('#qf-castContact-6');await p.keyboard.press('Meta+Enter');await w(80);ok('⌘Return adds a question below',await ev(()=>document.activeElement.id==='qf-castContact-7'&&document.activeElement.value===''));
  await p.keyboard.press('Meta+Backspace');await w(80);ok('⌘Delete removes it',await ev(n=>document.querySelectorAll('[id^=qf-castContact]').length===n&&document.getElementById('qf-castContact-6').value.startsWith('Address'),qn));
  await page('Contact List');await cl('#prB');await w(60);await cl('#prGo');await w(80);ok('the print uses the Credit Name',(await tx('#mdl .prp')).includes('Tess M. Albright'));await cl('#mx');await w(60);
  await ev(()=>document.activeElement.blur());await p.keyboard.press('g');await p.keyboard.press('r');await w(80);ok('G then R opens Roster',(await tx('.tp h1'))==='Roster')}
 await cl('#keysB');await w(60);ok('keys window',(await tx('#mdl')).includes('⌥↑ ⌥↓'));await cl('#mx');
}
console.log(`${n-bad} / ${n} passed`+(bad?` · ${bad} FAILED`:''));if(er.length)console.log('PAGE ERRORS\n'+[...new Set(er)].slice(0,10).join('\n'));await b.close();
