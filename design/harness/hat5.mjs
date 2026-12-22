// Producer Hat · PART 3, the decision pages (Dec 14): Open Full Page from the side panel, the full page (option grid by lane,
// Hard stop cards, day bars, the NYU level strip, the Cover money panel, Decide → rebuilt around the pick → Reopen), the
// Shared View, Send to <name> with a second signed-in account answering it (Producer Hat at Comment), the Decision Brief,
// The Squeeze Report and Print. Every control twice, leave the tool and come back, refresh. Cloud harness only.
// Run: STEPS=./hat5.mjs node jb.mjs out   (1024: W=1024 · phone: W=390 HH=844)   Blank production: BLANK=1
import {fixture} from './fx4.mjs';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const W=page.viewportSize().width;const phone=W<=700;
  const _ok=ok;let ne=0;ok=(n,c)=>{if(errs.length>ne){console.log('PAGE ERROR BEFORE: '+n+'\n'+errs.slice(ne).join('\n').slice(0,600));ne=errs.length}_ok(n,c)};
  const has=(s,p)=>(p||page).locator(s).count().then(n=>n>0);
  const click=async(sel,n,p)=>{const P=p||page;for(let k=0;k<3;k++){try{const l=P.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw new Error('click '+sel+' · '+x.message.split('\n')[0]);await P.waitForTimeout(500)}}await P.waitForTimeout(500)};
  const side=(p)=>(p||page).evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1&&(!document.getElementById('main')||document.getElementById('main').scrollWidth<=document.getElementById('main').clientWidth+1));
  const stubPrint=p=>(p||page).evaluate(()=>{window.__pc=window.__pc||0;window.print=()=>{window.__pc++;setTimeout(()=>window.dispatchEvent(new Event('afterprint')),30)}});
  const nav=async(pg)=>{await ev(p=>GroveShell.tool('hat',p),pg);await w(1500)};

  if(process.env.BLANK){
    await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Test')});await ev(()=>GroveShell.npCreate());
    await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
    for(const r of [1,2]){await nav('The Squeeze');ok('blank: The Squeeze, with Print '+r,await has('.zhd [data-a="prsq"]'));
      await nav('Decision Brief');ok('blank: Decision Brief says there’s nothing to brief '+r,await ev(()=>/Nothing to brief yet/.test(document.body.textContent)));
      await nav('The Squeeze Report');await w(2500);ok('blank: The Squeeze Report previews a clean page '+r,await ev(()=>document.querySelectorAll('#zfRepPrev .pgw').length>=1&&/None open this week/.test(document.querySelector('#zfRepPrev').textContent)))}
    await stubPrint();await click('.zhd [data-a="prsq"]');await w(1500);ok('blank: Print works',await ev(()=>window.__pc>=1));
    await shot('p3-blank');ok('blank: no page errors',errs.length===0);return}
  await fixture(page);await w(1200);
  await nav('The Squeeze');
  // ---- the side nav and the Print button
  ok('side nav has a Reports group with The Squeeze Report and Decision Brief',await ev(()=>{const t=document.querySelector('.wrap .side').textContent;return /Reports/.test(t)&&/The Squeeze Report/.test(t)&&/Decision Brief/.test(t)}));
  ok('The Squeeze has a Print button',await has('.zhd [data-a="prsq"]'));
  await stubPrint();
  await click('.zhd [data-a="prsq"]');await w(1500);await click('.zhd [data-a="prsq"]');await w(1500);
  ok('Print on The Squeeze prints (twice), and The Squeeze is still there',await ev(()=>window.__pc>=2&&!!document.querySelector('.zdc')&&!document.body.classList.contains('printing')));

  // ---- Open Full Page from the side panel (a Hard stop: Day 5 over 12 hours)
  const card=id=>`.zdc[data-id="${id}"] h3`;
  await click(card('len:5'));ok('a card opens the side panel, with Open Full Page at its top',await ev(()=>{const p=document.querySelector('.zpan');const b=p&&p.querySelector('[data-a="fp"]');return !!b&&/Open Full Page/.test(b.textContent)&&p.querySelector('.zph').firstElementChild.contains(b)}));
  await click('.zpan [data-a="fp"]');
  ok('Open Full Page: the decision fills the page, the panel closes',await ev(()=>/Day 5 is/.test((document.querySelector('.zf-dh h1')||{}).textContent||'')&&!document.querySelector('.zpan')));
  ok('Hard stop: option cards, If nothing is decided in red, the decide-by box',await ev(()=>document.querySelectorAll('.zf-cards .zf-oc').length>=2&&!!document.querySelector('.zf-nothing.r')&&!!document.querySelector('.zf-fz .big')));
  ok('day bars: every upcoming shoot day against the 12-hour line',await ev(()=>document.querySelectorAll('.zf-days .zf-dr').length>=2&&document.querySelectorAll('.zf-days .lim').length>=2));
  ok('the Fixed day count shows as a fact',await ev(()=>/Fixed/.test((document.querySelector('.zf-fixd')||{}).textContent||'')));
  ok('the recommended option carries Recommended in black, with its reason below',await ev(()=>!!document.querySelector('.zf-oc.rec .zrl')&&!!document.querySelector('.zf-rec')));
  const v5=()=>ev(()=>[...document.querySelectorAll('.zf-dr')].map(r=>r.querySelector('.v').textContent).join('|'));
  const before=await v5();
  await click('.zf-oc[data-l="B"]');await click('.zf-oc[data-l="B"]');
  ok('picking B (twice) selects it and the day bars redraw for B',await ev(()=>document.querySelector('.zf-oc.on').dataset.l==='B')&&(await v5())!==before);
  ok('the selected bar names B',await ev(()=>/Selected · B/.test(document.querySelector('.zf-bar').textContent)));
  await click('.zf-oc[data-l="A"]');
  ok('back to A',await ev(()=>document.querySelector('.zf-oc.on').dataset.l==='A'));
  // decide, then reopen, twice
  for(const k of [1,2]){
    await click('.zf-bar [data-a="go"]');await w(800);
    ok(`decided (${k}): the page rebuilds around the pick, Reopen shows, options locked`,await ev(()=>!!document.querySelector('.zf-ds')&&/Decided · A/.test(document.querySelector('.zf-ds').textContent)&&[...document.querySelectorAll('.zf-oc')].every(b=>b.disabled)&&!document.querySelector('.zf-rec')&&!document.querySelector('.zf-bar')));
    await click('.zf-ds [data-a="reo"]');await w(600);
    ok(`reopened (${k})`,await ev(()=>!document.querySelector('.zf-ds')&&!!document.querySelector('.zf-bar [data-a="go"]')));
  }
  if(!phone)await shot('p3-hardstop');
  // leave the tool and come back; refresh
  await ev(()=>GroveShell.tool('sched'));await w(1800);await ev(()=>GroveShell.tool('hat'));await w(1800);
  ok('tool left and re-entered: still on the full page',await ev(()=>/Day 5 is/.test((document.querySelector('.zf-dh h1')||{}).textContent||'')));
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000});await w(5000);await page.addScriptTag({path:'jbfix.js'});
  if(!(await has('.zf-dh'))){await ev(()=>GroveShell.tool('hat'));await w(2500)}
  ok('refresh: still on the full page, and a card still answers the first click',await has('.zf-dh'));
  await click('.zf-oc[data-l="B"]');ok('after refresh, picking works',await ev(()=>document.querySelector('.zf-oc.on').dataset.l==='B'));
  await click('[data-a="fpback"]');
  ok('‹ The Squeeze goes back to the list',await ev(()=>!document.querySelector('.zf-dh')&&!!document.querySelector('.zdc')));

  // ---- a Trade-off: the option grid by lane (cards on a phone), preview, What has to be true
  await click(card('cast:3'));await click('.zpan [data-a="fp"]');
  ok('a Trade-off opens full page',await ev(()=>/Marisol/.test(document.querySelector('.zf-dh h1').textContent)));
  if(!phone){
    ok('option grid: one column per option, a row per lane, What has to be true last',await ev(()=>{const g=document.querySelector('.zf-og');if(!g)return false;const L=[...g.querySelectorAll('.lh')].map(x=>x.textContent.trim());return g.querySelectorAll('.oh').length>=2&&L.includes('People')&&L[L.length-1]==='What has to be true'}));
    await click('.zf-og .oh[data-l="A"]');await click('.zf-og .oh[data-l="A"]');
    ok('a column header previews it (twice): the column highlights and the line under the grid names it',await ev(()=>document.querySelector('.zf-og .oh.sel').dataset.l==='A'&&/A ·/.test(document.querySelector('.zf-prev').textContent)&&document.querySelectorAll('.zf-og>div.sel').length>=3));
  }else{
    ok('phone: the options are cards with their lanes and What has to be true',await ev(()=>document.querySelectorAll('.zf-oc').length>=2&&!!document.querySelector('.zf-oc .zf-wt')));
    await click('.zf-oc[data-l="A"]');await click('.zf-oc[data-l="A"]');ok('phone: picking a card (twice)',await ev(()=>document.querySelector('.zf-oc.on').dataset.l==='A'));
  }
  ok('no sideways scroll on the full page',await side());
  if(!phone)await shot('p3-grid');else await shot('p3-phone-page');
  // ---- the Shared View
  await click('.zf-acts [data-a="fpv"][data-v="shared"]');
  ok('Shared View: their side named and outlined, hers solid black, letters between',await ev(()=>{const s=document.querySelector('.zf-sv');return !!s&&/Max Reyes/.test(s.querySelector('.hd.l').textContent)&&/Producer/.test(s.querySelector('.hd.r').textContent)&&[...s.querySelectorAll('.op')].map(x=>x.textContent).join('').startsWith('AB')}));
  ok('Entered by <her name> after talking',await ev(()=>/Entered by .+ after talking/.test(document.querySelector('.zf-sv .ent').textContent)));
  await click('.zf-sv [data-a="svl"][data-l="C"]');await click('.zf-sv [data-a="svl"][data-l="C"]');
  ok('their pick entered (twice): C marked as theirs, with the date, and selected on her side as the default',await ev(()=>/Max’s pick/.test(document.querySelector('.zf-sv .ls.pick').textContent)&&!!document.querySelector('.zf-sv .dt')&&document.querySelector('.zf-sv .rs.rpick').dataset.l==='C'));
  await click('.zf-sv .ent input');await click('.zf-sv .ent input');ok('Entered by ticks off and on again',await ev(()=>document.querySelector('.zf-sv .ent input').checked));
  await click('.zf-sv .rs[data-l="A"]');
  ok('choosing A over their creative pick asks for a reason; Decide waits for it',await ev(()=>!!document.querySelector('.zf-bar .rsn input')&&document.querySelector('.zf-bar [data-a="go"]').disabled&&/reason required/.test(document.querySelector('.zf-svb2').textContent)));
  await page.locator('.zf-bar .rsn input').fill('Two more tapes come in tonight');await w(300);
  ok('typing the reason opens Decide at once',await ev(()=>!document.querySelector('.zf-bar [data-a="go"]').disabled));
  await page.locator('.zf-bar .rsn input').dispatchEvent('change');await w(500);
  await click('.zf-bar [data-a="go"]');await w(900);
  ok('decided on the Shared View: both positions logged, an override',await ev(()=>{const s=GroveHat.squeeze();const l=s.rec.log[0];return s.rec.dec['cast:3']&&s.rec.dec['cast:3'].L==='A'&&l.ov===1&&(l.pos||[]).length===2}));
  ok('after deciding, their pick stays as their position',await ev(()=>/Max’s pick/.test(document.querySelector('.zf-sv .ls.pick').textContent)&&/Decided/.test(document.querySelector('.zf-svb2').textContent)));
  await click('.zf-ds [data-a="reo"]');ok('reopened from the Shared View',await ev(()=>!document.querySelector('.zf-ds')));
  await click('[data-a="fpv"][data-v="page"]');ok('‹ back to the decision page',await ev(()=>!document.querySelector('.zf-sv')&&!!document.querySelector('.zf-dh')));
  await click('.zf-acts [data-a="fpv"][data-v="shared"]');ok('Shared View opens a second time',await has('.zf-sv'));
  if(!phone)await shot('p3-shared');else await shot('p3-phone-shared');

  // ---- Send to Max: not a member yet → he needs adding with Producer Hat at Comment
  ok('Send: names what Max needs (he isn’t a member yet) and offers Members & Access',await ev(()=>/isn’t a member/.test(document.querySelector('.zf-snd').textContent)&&!!document.querySelector('.zf-snd [data-a="team"]')));
  // a second account: Max Reyes, signed in, added to the production with Producer Hat at Comment
  const browser=page.context().browser();const ctx2=await browser.newContext({viewport:{width:W,height:page.viewportSize().height},serviceWorkers:'block',hasTouch:phone,isMobile:phone});
  await ctx2.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});await ctx2.route(/tile\.openstreetmap|arcgisonline|nominatim|open-meteo|google\.com/,r=>r.fulfill({status:200,contentType:'text/plain',body:''}));
  const p2=await ctx2.newPage();const errs2=[];p2.on('pageerror',e=>errs2.push(String(e.stack||e)));p2.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load resource|permission|Missing or insufficient/i.test(m.text()))errs2.push(m.text())});
  await p2.goto('http://127.0.0.1:8000/');await p2.waitForFunction(()=>window.CFAccount);
  await p2.evaluate(async e=>{await CFAccount.create(e,'testtest1','Max Reyes')},`max${Date.now()}@example.com`);await p2.reload();await p2.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await p2.waitForTimeout(2000);
  const uid2=await p2.evaluate(()=>CFAccount.user().uid);
  const pid=await ev(async uid=>{const h=GroveBoard.handle();const M=Object.assign({},h.doc.members);M[uid]={n:'Max Reyes',r:'Director',a:{hat:'v'},s:{},b:true,ed:[],ow:[]};await h.update({members:M,memberIds:[...h.doc.memberIds,uid]});return h.id},uid2);await w(1200);
  await ev(()=>GroveShell.tool('hat'));await w(1500);
  ok('Max at View: Send names the access he needs (Comment)',await ev(()=>/needs Producer Hat set to Comment/.test(document.querySelector('.zf-snd').textContent)));
  await ev(async uid=>{const h=GroveBoard.handle();const M=Object.assign({},h.doc.members);M[uid]=Object.assign({},M[uid],{a:{hat:'c'}});await h.update({members:M})},uid2);await w(1200);await ev(()=>GroveShell.tool('hat'));await w(1500);
  ok('Max at Comment: Send to Max appears',await ev(()=>/Send to Max/.test(document.querySelector('.zf-snd [data-a="sndo"]').textContent)));
  await click('.zf-snd [data-a="sndo"]');await click('.zf-snd [data-a="sndo"]');ok('Send opens and closes on the second click',!(await has('.zf-sndp')));
  await click('.zf-snd [data-a="sndo"]');await page.locator('.zf-sndp input').fill('Need your call on Marisol tonight.');await w(200);
  await click('.zf-sndp [data-a="sndx"]');ok('Cancel closes it',!(await has('.zf-sndp')));
  await click('.zf-snd [data-a="sndo"]');ok('typed note kept after Cancel',await ev(()=>document.querySelector('.zf-sndp input').value==='Need your call on Marisol tonight.'));
  await click('.zf-sndp [data-a="sndgo"]');await w(1200);
  ok('sent: Sent to Max · date · Resend, Waiting on Max, logged',await ev(()=>/Sent to Max .*Resend/.test(document.querySelector('.zf-snd').textContent)&&/Waiting on Max/.test(document.querySelector('.zf-snd').textContent)&&!!GroveHat.p3.sent('cast:3')&&/Sent to Max/.test(GroveHat.squeeze().rec.log[0].ch)));
  ok('what was sent is the Decision Brief as data (no HTML), with the money and her recommendation',await ev(()=>{const S=GroveHat.p3.sent('cast:3');return S&&S.B&&S.B.opts.length>=2&&S.B.tr.length>=2&&!/<[a-z]/i.test(JSON.stringify(S.B))&&S.B.rec&&S.B.note!==''}));
  // Max opens it signed in
  await p2.evaluate(pid=>GroveShell.open(pid),pid);await p2.waitForFunction(()=>GroveShell.handle&&GroveShell.handle()&&GroveShell.handle().doc,null,{timeout:60000});await p2.waitForTimeout(4000);
  await p2.evaluate(()=>GroveShell.tool('hat','The Squeeze'));await p2.waitForTimeout(3000);
  ok('Max: Sent to You lists it on The Squeeze',await p2.evaluate(()=>{const b=document.querySelector('.zf-inbox');return !!b&&/Marisol/.test(b.textContent)&&/Waiting on you/.test(b.textContent)}));
  await click('.zf-inbox [data-a="rcv"]',0,p2);
  ok('Max: the Decision Brief, with a note from Arsh and his answer form',await p2.evaluate(()=>!!document.querySelector('.zp-sheet')&&/Need your call on Marisol/.test(document.querySelector('.zf-note').textContent)&&!!document.querySelector('.zp-resp.live [data-a="rspgo"]')&&document.querySelector('[data-a="rspgo"]').disabled));
  ok('Max: the money detail is in his brief',await p2.evaluate(()=>/Trade-Offs/.test(document.querySelector('.zp-sheet').textContent)));
  await p2.locator('.zp-resp input[data-a="rspk"][value="x"]').check();await p2.waitForTimeout(500);
  ok('Max: Something else asks what he’d do',await has('.zp-resp [data-a="rspo"]',p2));
  await p2.locator('.zp-resp input[data-a="rspk"][value="C"]').check();await p2.waitForTimeout(500);
  await p2.locator('.zp-resp [data-a="rspc"]').fill('Inés reads younger, and that works for sc 11');await p2.locator('.zp-resp [data-a="rspn"]').fill('Book her today');await p2.waitForTimeout(200);
  ok('Max: picking enables Send My Response, typed text kept',await p2.evaluate(()=>!document.querySelector('[data-a="rspgo"]').disabled&&document.querySelector('[data-a="rspc"]').value.startsWith('Inés')));
  await click('[data-a="rspgo"]',0,p2);await p2.waitForTimeout(1200);
  ok('Max: sent, shown as answered',await p2.evaluate(()=>/answered/.test(document.querySelector('.zp-resp.done').textContent)));
  await click('[data-a="rspagain"]',0,p2);ok('Max: Change my answer opens the form again',await has('.zp-resp.live',p2));
  await click('[data-a="fpback"]',0,p2);ok('Max: back to The Squeeze; it reads Answered',await p2.evaluate(()=>/Answered/.test(document.querySelector('.zf-inbox').textContent)));
  await click('.zf-inbox [data-a="rcv"]',0,p2);ok('Max: opens a second time, answered',await has('.zp-resp.done',p2));
  await p2.screenshot({path:`${process.argv[2]||'jb'}/p3-${phone?'phone-':''}director.png`});
  ok('Max: no page errors',errs2.length===0);if(errs2.length)console.log(errs2.slice(0,5).join('\n'));
  // back on Arsh's side: his answer becomes his position
  await w(2500);await ev(()=>GroveShell.tool('hat'));await w(2500);
  ok('Arsh: Max’s answer lands on the Shared View, as his pick (his own answer, not entered by her)',await ev(()=>{const r=document.querySelector('.zf-resp');const p=GroveHat.squeeze().rec.pos['cast:3'];return !!r&&/Max Reyes answered/.test(r.textContent)&&p&&p.v==='C'&&p.ent===false&&/Inés reads younger/.test(p.n)}));
  ok('Arsh: Send now reads Max answered',await ev(()=>/Max answered/.test(document.querySelector('.zf-snd').textContent)));
  await ctx2.close();

  // ---- the Cover money panel (cap): tick a line twice, the meter follows
  await click('.zf-back[data-a="fpv"]');await click('[data-a="fpback"]');await click(card('cap'));await click('.zpan [data-a="fp"]');
  ok('money: the Cover panel, amber, with its meter',await ev(()=>!!document.querySelector('.zf-mon .zf-meter')&&/Confirm the Money/.test(document.querySelector('.zf-mh').textContent)));
  const cov=()=>ev(()=>document.querySelector('.zf-meter .big').textContent);const c0=await cov();
  await click('.zf-mon input[data-a="cov"]');const c1=await cov();await click('.zf-mon input[data-a="cov"]');const c2=await cov();
  ok('ticking a line fills the meter; ticking it again empties it',c1!==c0&&c2===c0);
  if(!phone)await shot('p3-money');

  // ---- Reports · Decision Brief
  await nav('Decision Brief');
  ok('Decision Brief: picker, recommendation, reason, the six sections',await ev(()=>!!document.querySelector('.zf-dbt select')&&document.querySelectorAll('.zp-sheet h2.zp-h2').length===6));
  await page.locator('.zf-dbt select').selectOption('cast:3');await w(900);
  ok('picking a decision redraws the brief',await ev(()=>/Marisol/.test(document.querySelector('.zp-sheet .zp-ques').textContent)));
  await page.locator('.zf-dbt input[data-a="dbrc"][value="x"]').check();await w(800);
  ok('Something else asks for her own solution',await has('.zf-dbt [data-a="dbown"]'));
  await page.locator('.zf-dbt [data-a="dbown"]').fill('Hold both actors until the read');await w(200);
  ok('typing it shows on the page at once',await ev(()=>/Hold both actors/.test(document.querySelector('.zp-rec b').textContent)));
  await page.locator('.zf-dbt [data-a="dbown"]').dispatchEvent('change');await w(500);
  await page.locator('.zf-dbt [data-a="dbwhy"]').fill('Max wants a table read first.');await w(200);
  ok('her reason shows on the page as she types',await ev(()=>/table read first/.test(document.querySelector('.zp-rec p').textContent)));
  await page.locator('.zf-dbt [data-a="dbwhy"]').dispatchEvent('change');await w(600);
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000});await w(5000);await page.addScriptTag({path:'jbfix.js'});
  if(!(await has('.zf-dbt'))){await nav('Decision Brief')}
  ok('refresh: the brief kept her own solution and reason',await ev(()=>/Hold both actors/.test(document.querySelector('.zp-rec b').textContent)&&/table read first/.test(document.querySelector('.zp-rec p').textContent)));
  await click('.zf-dbt [data-a="dbv"][data-k="link"]');await click('.zf-dbt [data-a="dbv"][data-k="link"]');
  ok('What Max Sees: his answer shows in his section',await ev(()=>/answered/.test((document.querySelector('.zp-resp.done')||{}).textContent||'')));
  await click('.zf-dbt [data-a="dbv"][data-k="print"]');ok('Printed Page: boxes and lines to answer on paper',await has('.zp-cbx'));
  await stubPrint();const pc0=await ev(()=>window.__pc||0);await click('.zf-dbt [data-a="dbprint"]');await w(1500);await click('.zf-dbt [data-a="dbprint"]');await w(1500);
  ok('Print the brief (twice)',await ev(n=>window.__pc>=n+2&&!document.body.classList.contains('printing'),pc0));
  if(!phone)await shot('p3-brief');else await shot('p3-phone-brief');
  ok('no sideways scroll on the Decision Brief',await side());
  await click('.zf-dbt [data-a="dbopen"]');ok('Open the Decision › goes to its full page',await ev(()=>/Marisol/.test((document.querySelector('.zf-dh h1')||{}).textContent||'')));
  await click('.zf-acts [data-a="godb"]');ok('Decision Brief › from the full page opens its brief',await ev(()=>/Marisol/.test((document.querySelector('.zp-sheet .zp-ques')||{}).textContent||'')));

  // ---- Reports · The Squeeze Report
  await nav('The Squeeze Report');await w(2500);
  const pages=()=>ev(()=>document.querySelectorAll('#zfRepPrev .pgw').length);
  const n1=await pages();ok('The Squeeze Report: summary pages in the preview',n1>=1&&await ev(()=>/The Squeeze/.test(document.querySelector('#zfRepPrev').textContent)&&/Open Decisions/.test(document.querySelector('#zfRepPrev').textContent)&&/Reserves/.test(document.querySelector('#zfRepPrev').textContent)));
  await click('[data-a="repm"][data-k="1"]');await w(2500);await click('[data-a="repm"][data-k="1"]');await w(2500);const n2=await pages();
  ok('Summary + Detail Pages adds the detail pages (twice)',n2>n1&&await ev(()=>/Detail · Open Decisions/.test(document.querySelector('#zfRepPrev').textContent)));
  await click('[data-a="repm"][data-k="0"]');await w(2500);ok('back to Summary Only',(await pages())===n1);
  await stubPrint();const pc1=await ev(()=>window.__pc||0);await click('.zhd [data-a="prsq"]');await w(1500);
  ok('Print the report; it records when it was printed',await ev(n=>window.__pc>n&&+GroveHat.squeeze().rec.repAt>0,pc1));
  if(!phone)await shot('p3-report');else await shot('p3-phone-report');
  ok('no sideways scroll on the report',await side());
  await ev(()=>GroveShell.tool('sched'));await w(1500);await nav('The Squeeze Report');await w(2500);ok('report left and re-entered',(await pages())>=1);

  // ---- a decision from the Decision Log opens full page and comes back to the log
  await nav('Decision Log');
  if(await has('.zle .zleh')){await click('.zle .zleh');if(await has('.zlx [data-a="open"]')){await click('.zlx [data-a="open"]');await click('.zpan [data-a="fp"]');
    ok('Decision Log → Open Full Page → ‹ Decision Log',await ev(()=>/Decision Log/.test(document.querySelector('[data-a="fpback"]').textContent)));await click('[data-a="fpback"]');ok('back on the Decision Log',await has('#zloglist'))}}
  await nav('The Squeeze');ok('The Squeeze list again',await has('.zdc'));
  ok('no page errors',errs.length===0);
}
