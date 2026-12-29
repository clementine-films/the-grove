// Producer Hat · PART 5, the after-wrap phone mode (Dec 15): mock screen 13's third phone. Once the last started shoot day's
// DPR is in, Producer Hat on a phone opens straight to Tonight's Calls (black ground): the open decisions due before the next
// call, options to tap, Decide (the same log entry as desktop), Reopen, Apply in Scenarios, Open Full Page ‹ back, The Squeeze ›
// and its "Tonight's Calls ›" button, Checked for Tomorrow (crew and cast rest from the DPR against the next call sheet),
// leave the tool and come back, every way in, refresh, the window closing. Every control twice. Cloud harness only.
// Run: STEPS=./hat7.mjs node jb.mjs out   (phone: W=390 HH=844 · 1024: W=1024)   Blank production: BLANK=1
import {fixture} from './fx4.mjs';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const W=page.viewportSize().width;const phone=W<=700;
  const _ok=ok;let ne=0;ok=(n,c)=>{if(errs.length>ne){console.log('PAGE ERROR BEFORE: '+n+'\n'+errs.slice(ne).join('\n').slice(0,700));ne=errs.length}_ok(n,c)};
  const click=async(sel,n)=>{for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw new Error('click '+sel+' · '+x.message.split('\n')[0]);await w(500)}}await w(500)};
  const has=s=>page.locator(s).count().then(n=>n>0);const cnt=s=>page.locator(s).count();
  const side=()=>ev(()=>document.documentElement.scrollWidth<=window.innerWidth+1);
  const pg=()=>ev(()=>page);const AW='Tonight’s Calls';
  const card=id=>`.zaw-c[data-zaw="${id}"]`;
  const rec=()=>ev(()=>JSON.parse(JSON.stringify(GroveHat.squeeze().rec)));
  const enter=async how=>{await ev(()=>GroveShell.tool('sched'));await w(1500);await ev(how);await w(2200)};

  if(process.env.BLANK){
    await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Test')});await ev(()=>GroveShell.npCreate());
    await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
    for(const k of [1,2]){await enter(()=>GroveHat.openSqueeze());ok(`blank: no after-wrap window (${k})`,await ev(()=>GroveHat.aw()===null));ok(`blank: Producer Hat opens on The Squeeze (${k})`,await pg()==='The Squeeze');
      ok(`blank: no Tonight’s Calls button (${k})`,!(await has('.zaw-btn')))}
    await enter(()=>GroveShell.tool('hat'));ok('blank: tool with no page → The Squeeze',await pg()==='The Squeeze');
    ok('blank: no sideways scroll',await side());await shot('blank');return}

  await fixture(page);
  // ---------- before the DPR is in: nothing changes
  ok('before the DPR: no window',await ev(()=>GroveHat.aw()===null));
  await enter(()=>GroveHat.openSqueeze());ok('before the DPR: opens on The Squeeze',await pg()==='The Squeeze');ok('before the DPR: no Tonight’s Calls button',!(await has('.zaw-btn')));
  // ---------- Day 4's DPR comes in
  await ev(()=>{GroveBoard.handle().put('dpr~4',{t:'dpr',ar:'dpr',w:['dpr'],d:{appr:Date.now(),notes:''}})});await w(1500);
  const A=await ev(()=>GroveHat.aw());ok('DPR in: window is open on Day 4 → Day 5',!!A&&A.w==='4'&&A.nx==='5');
  ok('window ends at Day 5’s call',!!A&&A.end===A.nc&&A.nc===await ev(()=>{const d=new Date(DAYS['5'].iso+'T00:00:00');return d.getTime()+(DAYS['5'].call)*6e4}));
  for(const k of [1,2]){await enter(()=>GroveHat.openSqueeze());
    ok(`${phone?'phone':'desktop'}: header button opens ${phone?AW:'The Squeeze'} (${k})`,await pg()===(phone?AW:'The Squeeze'))}
  if(!phone){ // desktop: reached from The Squeeze's black button
    ok('desktop: The Squeeze shows Tonight’s Calls ›',await has('.zaw-btn'));
    for(const k of [1,2]){await click('.zaw-btn');ok(`desktop: Tonight’s Calls › opens it (${k})`,await pg()===AW);await click('.zaw-x');ok(`desktop: The Squeeze › goes back (${k})`,await pg()==='The Squeeze')}
    await click('.zaw-btn')}
  ok('black ground on the page',await ev(()=>getComputedStyle(document.getElementById('main')).backgroundColor==='rgb(17, 17, 17)'));
  ok('title',(await page.locator('.zaw-hd>b').textContent())===AW);
  ok('Day line: Day 4 wrapped … · DPR in ✓',/^Day 4 wrapped \d{1,2}:\d\d (AM|PM) · DPR in ✓$/.test((await page.locator('.zaw-d').textContent()).trim()));
  const ids=await ev(()=>[...document.querySelectorAll('.zaw-c[data-zaw]')].map(x=>x.dataset.zaw));
  const exp=await ev(hz=>GroveHat.squeeze().decisions.filter(d=>!d.dec&&!d.snz&&d.by!=null&&d.by<=hz).map(d=>d.id),A.hz);
  ok('every open decision due before Day 5’s call is a card, nothing else',ids.length===exp.length&&exp.every(i=>ids.includes(i)));
  ok('count badge = open cards',(await page.locator('.zaw-n').textContent()).trim()===String(ids.length));
  ok('Hard stop first',ids[0]&&(await ev(id=>GroveHat.squeeze().decisions.find(d=>d.id===id).k,ids[0]))==='gate');
  ok('Day 5 is a card with "By Call · 7:00 AM"',ids.includes('len:5')&&/By Call · 7:00 AM/.test(await page.locator(card('len:5')+' .zaw-cd').textContent()));
  ok('an option is marked Recommended',await has(card('len:5')+' .zaw-o em.r'));
  ok('the recommended option starts selected',await ev(s=>{const o=document.querySelector(s+' .zaw-o.on');return !!o&&!!o.querySelector('em.r')},card('len:5')));
  await shot('aw1-open');
  // ---------- tap options (twice)
  for(const k of [1,2]){await click(card('len:5')+' .zaw-o',1);ok(`tap B selects it (${k})`,await ev(s=>document.querySelectorAll(s+' .zaw-o')[1].classList.contains('on'),card('len:5')));
    ok(`B waits on Max’s view (${k})`,await ev(s=>{const g=document.querySelector(s+' .zaw-go');return g.disabled&&/Waiting on Max/.test(g.textContent)},card('len:5')))}
  for(const k of [1,2]){await click(card('len:5')+' .zaw-o',0);ok(`tap A selects it (${k})`,await ev(s=>document.querySelectorAll(s+' .zaw-o')[0].classList.contains('on'),card('len:5')));
    ok(`A can be decided (${k})`,await ev(s=>{const g=document.querySelector(s+' .zaw-go');return !g.disabled&&/^Decide A/.test(g.textContent)},card('len:5')))}
  // ---------- Decide → the same log entry as desktop → Reopen (twice)
  for(const k of [1,2]){const n0=(await rec()).log.length;await click(card('len:5')+' .zaw-go');const r=await rec();
    ok(`Decide writes the decision (${k})`,r.dec['len:5']&&r.dec['len:5'].L==='A');
    ok(`Decide writes one log entry, as desktop does (${k})`,r.log.length===n0+1&&/^A · /.test(r.log[0].ch)&&/^Day 5 is \d+ hr/.test(r.log[0].t)&&r.log[0].why);
    ok(`the card turns ✓ Decided (${k})`,await has('.zaw-c.dn')&&/✓ Decided · A/.test(await page.locator('.zaw-c.dn .zaw-ok').first().textContent()));
    /* GS63 (Dec 29): decided still counts until it's applied */ok(`count badge waits until it’s applied (${k})`,(await page.locator('.zaw-n').textContent()).trim()===String(ids.length)&&/Not Applied/.test(await page.locator('.zaw-c.dn .zaw-ok').first().textContent()));
    ok(`Apply in Scenarios › on the decided card (${k})`,await has('.zaw-c.dn [data-a="apl"]'));
    if(k===1){await shot('aw2-decided')}
    await click('.zaw-c.dn [data-a="reo"]');const r2=await rec();ok(`Reopen undoes it and logs it (${k})`,!r2.dec['len:5']&&r2.log[0].ch==='Reopened');ok(`card is open again (${k})`,await has(card('len:5'))&&!(await has('.zaw-c.dn')))}
  // decide it for the rest of the run, then Apply in Scenarios opens the option as a scenario
  await click(card('len:5')+' .zaw-go');
  await click('.zaw-c.dn [data-a="apl"]');await w(800);ok('Apply in Scenarios › opens the option in Scenarios',await pg()==='Scenarios'&&await has('#gScn'));
  ok('…with its move in the stack',await ev(()=>{const s=GroveScn.state();return JSON.stringify(s.scn||s.cur||'').includes('12')}));
  await ev(()=>{GroveScn.clear()});await w(400);
  await enter(()=>GroveHat.openSqueeze());ok('back from Scenarios: opens Tonight’s Calls again'+(phone?'':' (desktop: The Squeeze)'),await pg()===(phone?AW:'The Squeeze'));if(!phone)await click('.zaw-btn');
  ok('the decided card stays (decided after the DPR)',await has('.zaw-c.dn'));
  // ---------- Open Full Page › and back (twice)
  const id2=ids.find(i=>i!=='len:5');
  for(const k of [1,2]){await click(card(id2)+' .zaw-l');ok(`Open Full Page › opens the full page (${k})`,await pg()==='The Squeeze'&&await has('.zf-back'));
    ok(`back reads ‹ Tonight’s Calls (${k})`,(await page.locator('.zf-back').first().textContent())==='‹ '+AW);
    await click('.zf-back');ok(`‹ Tonight’s Calls goes back (${k})`,await pg()===AW&&await has(card(id2)))}
  // ---------- The Squeeze › and back (twice)
  for(const k of [1,2]){await click('.zaw-x');ok(`The Squeeze › (${k})`,await pg()==='The Squeeze'&&await has('.zaw-btn'));
    ok(`its button counts tonight’s open calls (${k})`,(await page.locator('.zaw-btn').textContent()).includes('· '+(ids.length)));
    await click('.zaw-btn');ok(`Tonight’s Calls › comes back (${k})`,await pg()===AW)}
  // ---------- closing it closes it for the rest of the window on this device (Dec 15, her condition on 13); the black button reopens it
  for(const k of [1,2]){await click('.zaw-cl');ok(`✕ closes Tonight’s Calls (${k})`,await pg()==='The Squeeze');
    await enter(()=>GroveHat.openSqueeze());ok(`closed: opening Producer Hat stays on The Squeeze (${k})`,await pg()==='The Squeeze');
    await enter(()=>GroveShell.tool('hat'));ok(`closed: the tool with no page stays on The Squeeze (${k})`,await pg()==='The Squeeze');
    await click('.zaw-btn');ok(`the black button reopens it (${k})`,await pg()===AW);
    await enter(()=>GroveHat.openSqueeze());ok(`reopened: opening Producer Hat goes back to it${phone?'':' (desktop: The Squeeze)'} (${k})`,await pg()===(phone?AW:'The Squeeze'));if(!phone)await click('.zaw-btn')}
  // ---------- Checked for Tomorrow
  ok('Checked for Tomorrow is there',await has('.zaw-k'));
  const kt=await page.locator('.zaw-k').textContent();ok('crew call holds line',/Day 5 crew call \d{1,2}:\d\d (AM|PM) holds · .* rest after last person out, needs 10 hr/.test(kt));
  ok('a cast rest line per cast member on both days',await ev(()=>document.querySelectorAll('.zaw-k p').length)>=2&&/rest before the .* call · needs 12 hr/.test(kt));
  ok('all fine: no Call Sheets link',!(await has('.zaw-k [data-a="awcall"]')));
  // the DPR's last person out runs late → crew rest breaks
  await ev(()=>{const h=GroveBoard.handle();const r=h.get('dpr~4');const d=JSON.parse(JSON.stringify(r.d));d.t=Object.assign({},d.t,{out:23*60+30,wrap:23*60});h.put('dpr~4',{t:'dpr',ar:'dpr',w:['dpr'],d})});await w(1200);
  await enter(()=>GroveHat.openSqueeze());if(!phone)await click('.zaw-btn');
  ok('late wrap shows in the Day line',/Day 4 wrapped 11:00 PM/.test(await page.locator('.zaw-d').textContent()));
  ok('crew rest breaks: ✕ line',await has('.zaw-k p.bad')&&/leaves 7 hr 30 min rest after last person out · needs 10 hr/.test(await page.locator('.zaw-k').textContent()));
  await shot('aw3-checks');
  for(const k of [1,2]){await click('.zaw-k [data-a="awcall"]');await w(1200);ok(`Open Day 5 in Call Sheets › (${k})`,await ev(()=>GroveBoard.tool()==='call'));
    await enter(()=>GroveHat.openSqueeze());if(!phone)await click('.zaw-btn');ok(`back on Tonight’s Calls (${k})`,await pg()===AW)}
  // ---------- every way in
  await enter(()=>GroveShell.tool('hat'));ok('tool with no page → '+(phone?AW:'The Squeeze'),await pg()===(phone?AW:'The Squeeze'));
  await enter(()=>GroveShell.tool('hat','Decision Log'));ok('asking for Decision Log keeps Decision Log',await pg()==='Decision Log');
  await enter(()=>GroveShell.tool('hat','Producer’s Brief'));ok('asking for the Brief keeps the Brief',await pg()==='Producer’s Brief');
  // ---------- refresh on the page
  await enter(()=>GroveHat.openSqueeze());if(!phone)await click('.zaw-btn');
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle()&&GroveShell.handle().doc,null,{timeout:60000});await w(4000);
  if(phone)ok('refresh: back on Tonight’s Calls',await pg()===AW&&await has('.zaw-hd'));
  else{ok('refresh: desktop lands on The Squeeze',await pg()==='The Squeeze');await click('.zaw-btn')}
  ok('refresh: the decision is still decided',await has('.zaw-c.dn'));
  await click('.zaw-c.dn [data-a="reo"]');ok('Reopen after refresh',await has(card('len:5')));await click(card('len:5')+' .zaw-go');ok('Decide after refresh',(await rec()).dec['len:5']&&await has('.zaw-c.dn'));
  ok('no sideways scroll',await side());
  // scroll the page: the header stays on top, nothing shows above it
  await ev(()=>{main.scrollTop=600});await w(300);ok('sticky header sits at the top while scrolling',await ev(()=>{const r=document.querySelector('.zaw-hd').getBoundingClientRect();return Math.abs(r.top-document.getElementById('main').getBoundingClientRect().top)<2}));
  await shot('aw4-scrolled');await ev(()=>{main.scrollTop=0});
  // ---------- other tools aren't black
  await ev(()=>GroveShell.tool('call'));await w(1500);ok('Call Sheets keeps its own ground',await ev(()=>getComputedStyle(document.getElementById('main')).backgroundColor!=='rgb(17, 17, 17)'));
  // ---------- the window closes when the DPR is taken back
  await ev(()=>{GroveBoard.handle().put('dpr~4',{t:'dpr',ar:'dpr',w:['dpr'],d:{notes:''}})});await w(1200);
  ok('DPR not in: window closed',await ev(()=>GroveHat.aw()===null));
  for(const k of [1,2]){await enter(()=>GroveHat.openSqueeze());ok(`window closed: opens on The Squeeze (${k})`,await pg()==='The Squeeze'&&!(await has('.zaw-btn')))}
};
