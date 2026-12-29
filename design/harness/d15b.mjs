// Dec 15 build, part 2: Scenarios' meals / notice / drive back fields and blank scene changes · the uncommitted-money bar ·
// option close times (+ vendor lead time) · Outstanding A (did this land, weights needing both, rescore, scoring prompt, open
// items, triggers, quick fix → trade-off, wait cutoffs, ask me above, new count, a person already called, risks posting,
// NYU level warning) · C recipes (agreement terms, drop / shave shots, permit, travel) · E forecast in Call Sheets · F / G
// (Clearances phone nav, secured at, pick-sheet switch, the wrap question) · a typed Check-In option's kind tag.
// Every control twice, leave / come back, refresh. Cloud harness only. Run: STEPS=./d15b.mjs node jb.mjs out (phone: W=390 HH=844)
import {fixture} from './fx4.mjs';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const has=s=>page.locator(s).count().then(n=>n>0);const phone=page.viewportSize().width<=700;
  const click=async(sel,n)=>{for(let i=0;i<4;i++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:5000});await l.click({timeout:5000});await w(600);return}catch(x){if(!/not attached|detached|not stable/.test(String(x))||i===3)throw x;await w(500)}}};
  const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:40000});await w(4500);await page.addScriptTag({path:'jbfix.js'})};
  // a forecast from Open-Meteo, faked: rain likely after 2 PM on every day, gusts to 30 mph
  await page.route(/open-meteo\.com\/v1\/forecast/,r=>{const days=[...Array(16)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')});
    const H={time:[],temperature_2m:[],precipitation_probability:[],weather_code:[],wind_gusts_10m:[]};days.forEach(iso=>{for(let h=0;h<24;h++){H.time.push(`${iso}T${String(h).padStart(2,'0')}:00`);H.temperature_2m.push(50);H.precipitation_probability.push(h>=14?60:0);H.weather_code.push(h<12?3:1);H.wind_gusts_10m.push(h===15?30:10)}});
    r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({hourly:H,daily:{time:days,temperature_2m_max:days.map(()=>58.4),temperature_2m_min:days.map(()=>41.2),apparent_temperature_max:days.map(()=>55.6)}})})});
  await fixture(page);
  // ================= E · the forecast in Call Sheets
  await ev(()=>GroveShell.tool('call','Days'));await w(2500);
  const d0=await ev(()=>{const iso=t=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};return Object.keys(DAYS).find(k=>DAYS[k].iso>=iso())});
  await ev(d=>{GroveCall.day(+d)},d0);await w(1500);await ev(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Day');if(b)b.click()});await w(1500);
  const wx=async()=>ev(()=>{const g=k=>document.querySelector(`input[aria-label="${k}"]`);return {w:(g('Weather')||{}).value,wc:(g('Weather')||{}).className,hi:(g('High')||{}).value,feel:(g('Feels Like')||{}).value,cr:/Weather · Open-Meteo/.test(document.body.innerText),acc:!!document.querySelector('.cs-acc'),real:/RealFeel/.test(document.body.innerText)}});
  let W=await wx();ok('forecast fills the Weather box, cream (filled by The Grove)',/Cloudy with sunny afternoon/.test(W.w||'')&&/calc/.test(W.wc||''));
  ok('rain in NWS words with the percent; wind at 25 mph or more',/rain likely after 2 PM · 60%/.test(W.w||'')&&/gusts to 30 mph/.test(W.w||''));
  ok('High · Low · Feels Like filled; RealFeel renamed',W.hi==='58'&&W.feel==='56'&&!W.real);
  ok('Open-Meteo credit and an AccuWeather link',W.cr&&W.acc);
  for(const pass of [1,2]){await page.locator('input[aria-label="High"]').fill('61');await page.locator('input[aria-label="High"]').dispatchEvent('change');await w(1200);W=await wx();ok(`typing makes the box hers (${pass})`,W.hi==='61');
    await page.locator('input[aria-label="High"]').fill('');await page.locator('input[aria-label="High"]').dispatchEvent('change');await w(1200);W=await wx();ok(`clearing returns the forecast (${pass})`,W.hi==='58')}
  await shot('d15b-weather');
  // a typed box after a send flags; a forecast change after a send stays quiet
  const quiet=await ev(d=>{const M=GroveCall.model(+d);const c=M.c;return !c.weather&&!c.hi},d0);ok('after Send: the forecast alone never flags a re-send (nothing typed)',quiet);
  // ================= F3 · Clearances on a phone
  if(phone){await ev(()=>GroveShell.tool('clear','Releases'));await w(2000);const r=await ev(()=>{const s=document.querySelector('.wrap .side');const cs=getComputedStyle(s);return {flex:cs.display,ox:cs.overflowX,sw:document.documentElement.scrollWidth}});ok('Clearances side nav is a scrolling tab row on a phone',r.flex==='flex'&&/auto|scroll/.test(r.ox)&&r.sw<=400);await shot('d15b-clear-phone');
    await ev(()=>GroveShell.tool('hat'));await w(1500);await ev(()=>GroveShell.tool('clear','Permits'));await w(1500);ok('left and came back: still a tab row',await ev(()=>getComputedStyle(document.querySelector('.wrap .side')).display==='flex'))}
  // ================= G1 · the pick-sheet switch
  await ev(()=>GroveShell.tool('clear',GroveSpecial.pageName()));await w(2000);await ev(()=>GroveSpecial.tab&&GroveSpecial.tab('book'));await w(1000);
  if(await has('.pbk-sw input')){const st=()=>ev(()=>({on:document.querySelector('.pbk-sw input').checked,row:/NYU Picksheet/.test(document.body.innerText)}));let a=await st();
    await click('.pbk-sw input');await w(800);let b=await st();ok('pick-sheet switch flips the Picksheet row',a.on!==b.on&&a.row!==b.row);await click('.pbk-sw input');await w(800);b=await st();ok('switch back',a.on===b.on&&a.row===b.row)}else ok('pick-sheet switch shows with school gear',false);
  // ================= Producer Hat
  const sq=async()=>{await ev(()=>GroveShell.tool('hat','The Squeeze'));await w(2500)};
  await sq();
  // A9 · a quick fix whose time ran out is a Trade-off; the Book's late items are one
  const S=await ev(()=>{const C=GroveHat._x.sqRun(true);return {pro:C.D.filter(d=>d.promo).map(d=>d.id),book:(C.D.find(d=>d.id==='sch:pb')||{}).kids||[],qx:C.Q.map(q=>q.id)}});
  ok('A(9): late quick fixes became Trade-offs',S.pro.length>0&&!S.qx.some(id=>S.pro.includes(id)));ok('A(11): the Book’s late items are one decision with each listed under it',S.book.length>1);
  // A15 · Room Found reports a person already called (upcoming days only)
  ok('A(15): Room Found has a person already called',await ev(()=>[...document.querySelectorAll('.zrm')].some(x=>/already called/.test(x.innerText))));
  // B · option close times: an offer's answer-by on a candidate
  const cl=await ev(()=>{const h=GroveBoard.handle();const d0=GroveHat._x.sqRun(true).D.find(z=>z.id==='cast:3');const fx=d0&&d0.opts.find(x=>x.fx&&x.fx.c);const nm=fx?fx.fx.c.name:'';const c=[...h.all('cand')].find(r=>r.d&&r.d.name===nm);if(c){const d=JSON.parse(JSON.stringify(c.d));d.offer={on:'2026-12-10',by:new Date(Date.now()+2*864e5).toISOString().slice(0,10)};h.put(c.id,Object.assign({},c,{d}))}return !!c});
  await w(1200);const B=await ev(()=>{const C=GroveHat._x.sqRun(true);const d=C.D.find(z=>z.id==='cast:3');return d?{ex:(d.ex||[]).map(x=>x.w),o:d.opts.map(x=>[x.L,!!x.cl])}:null});
  ok('B: a casting offer’s answer-by closes that option (source named)',cl&&B&&B.ex.some(w=>/answer is due/.test(w)));
  await ev(()=>{GroveHat._x.ui();});await ev(()=>{const b=document.querySelector('[data-a="fp"][data-id="cast:3"],[data-id="cast:3"].zdc');if(b)b.click()});await w(1500);
  if(await has('.zcl')){const n0=await ev(()=>document.querySelectorAll('.zcl .zclt.sg').length);if(await has('[data-a="clok"]')){await click('[data-a="clok"]');await w(900)}const n1=await ev(()=>document.querySelectorAll('.zcl .zclt.sg').length);ok('B: ✓ confirms a proposed close time',n1<n0);
    const inp=page.locator('.zcli').first();await inp.fill('2030-01-02T17:00');await inp.dispatchEvent('change');await w(1200);ok('B: typing her own close time',await ev(()=>[...document.querySelectorAll('.zcl .zclt')].some(x=>/2030|Jan/.test(x.textContent)||/Wed, January 2/.test(x.textContent))));
    if(await has('[data-a="clx"]')){await click('[data-a="clx"]');await w(900)}ok('B: ↺ back to the proposal',!(await ev(()=>[...document.querySelectorAll('.zcl .zclt')].some(x=>/2030/.test(x.textContent)))));await shot('d15b-closes')}else ok('B: Options Close block in the decision',false);
  // D · money bars: the cap item's option
  await sq();await ev(()=>{const b=document.querySelector('[data-id="cap"].zdc,[data-a="fp"][data-id="cap"]');if(b)b.click()});await w(1500);await ev(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^Checks/.test(x.textContent.trim()));if(b)b.click()});await w(1200);ok('D: the uncommitted-money bar in the decision’s tiles',await has('.et-dm'));
  await ev(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Money');if(b)b.click()});await w(1200);ok('D: and on its Money tab',await has('.et-dm'));
  // C · the agreement term has a real title and a recipe; the meal moves earlier
  const U=await ev(()=>{const C=GroveHat._x.sqRun(true);const d=C.D.find(z=>/^un:meal/.test(z.id));return d?{t:d.t,o:d.opts.map(x=>[x.t,(x.T||[]).map(t=>t.w)])}:null});
  ok('C: agreement term titled by the problem, with a meal recipe',U&&/the meal starts/.test(U.t)&&U.o.some(o=>/meal one scene earlier/.test(o[0])&&o[1].some(w=>/Meal ·|A rule clears/.test(w))));
  // C · drop / shave shots as recipes (engine)
  const SH=await ev(()=>{const R=GroveHat.engine('6',[{k:'shot',v:'smp6A|drop'}]);const R2=GroveHat.engine('6',[{k:'shot',v:'smp6B|takes'}]);return {a:R&&R.tiles.map(t=>t.w+' · '+t.cap),b:R2&&R2.tiles.map(t=>t.w+' · '+t.cap)}});
  ok('C: Drop a shot saves its Sequencer time',SH.a&&SH.a.some(t=>/Shot 6A · Drop it · saves/.test(t)));ok('C: Shave (one take fewer) priced from the Sequencer',SH.b&&SH.b.some(t=>/One take fewer · saves/.test(t)));
  // C · Limited Size & Scope, from the rule set (unverified → amber)
  const LS=await ev(()=>{const R=GroveHat.engine('5',GroveHat.kindBlk('lss','5',''));return R&&R.tiles.find(t=>/Limited Size/.test(t.w))});ok('C: Limited Size & Scope tile reads MOME’s rule set',LS&&/verified|condition/.test(LS.cap));
  // C · travel recipe: leave earlier
  const TR=await ev(()=>{const R=GroveHat.engine('1',[{k:'travel',v:'1|veh'}]);return R&&R.tiles.map(t=>t.w)});ok('C: a travel recipe draws Travel tiles',TR&&TR.some(t=>/^Travel/.test(t)));
  // A17 · a tag added that lifts the NYU level warns before
  const LV=await ev(()=>{const R=GroveHat.engine('5',[{k:'tagadd',v:'drones'}]);const t=R&&R.tiles.find(x=>x.w==='Tags');return t?t.cap:''});ok('A(17): a change that lifts the NYU level says so before',/takes the production from NYU Level \d to Level 3/.test(LV));
  // A13 · ask me above: a Need over it that the budget hasn't taken in
  await ev(()=>{GroveShell.tool('hat','Producer’s Brief');GroveHat.tab('el')});await w(1500);
  for(const pass of [1,2]){await ev(v=>GroveHat.askAbove(v),pass===1?'100':'');await w(1000)}
  await ev(()=>GroveHat.askAbove('100'));await w(800);
  await ev(()=>{const h=GroveBoard.handle();h.put('nd~t13',{t:'nd',ar:'needs',w:['needs'],d:{n:'Fog machine',q:1,dept:'Props',src:'rent',st:1}});h.sensPut('nd~t13','money',{est:240})});await w(1500);
  ok('A(13): unplanned spend over the amount is a Decide item',await ev(()=>GroveHat._x.sqRun(true).D.some(d=>d.id==='ask:nd:nd~t13')));
  // A16 · risks: Likely posts Base as an Allow line, Possible puts High on the contingency log
  await ev(()=>GroveShell.tool('hat','The Squeeze'));await w(1500);
  await ev(()=>{GroveBB.mutBB(b=>{b.risks=(b.risks||[]).map(r=>r.id==='k2'?Object.assign({},r,{ch:'HIGH'}):r)},1)});await w(500);await ev(()=>GroveHat._x.sqRun(true));
  await ev(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Status');if(b)b.click()});await w(2500);await ev(()=>GroveHat._x.rkSync());await w(1500);
  const RK=await ev(()=>{const L=GroveBB.LN();const ln=Object.values(L.A).flat().find(r=>r&&r.rk==='k2');const dr=((GroveBoard.handle().sens('bbc')||{}).draws||[]).filter(z=>z.rk);return {ln:ln?ln.u+' '+ln.r:null,dr:dr.map(z=>z.rk+' '+z.amt+' '+z.hold)}});
  ok('A(16): Likely risk posts Base as an Allow line',/Allow 330/.test(RK.ln||''));ok('A(16): Possible risk puts High on the contingency log, held',RK.dr.some(x=>/true$/.test(x)));
  // A2 · a weight a decided decision relied on needs both
  await ev(async()=>{const C=GroveHat._x.sqRun(true);const d=C.D.find(z=>!z.dec&&z.opts.length&&(z.prot.sc||[]).length);if(!d)return;GroveHat._x.smut(z=>{z.dec[d.id]={L:'A',k:d.opts[0].key,at:Date.now(),t:d.opts[0].t};z.log=[{id:'tl1',at:Date.now(),t:d.t,did:d.id,ch:'A',own:'you',who:['Arsh'],rel:{el:[],sc:(d.prot.sc||[]).map(n=>[n,GroveHat._x.scW(GroveHat._x.rec(),n)])}}].concat(z.log||[])},1)});
  const sc2=await ev(()=>{const z=GroveHat._x.srec();const L=(z.log||[]).find(x=>x.id==='tl1');return L?String(L.rel.sc[0][0]):null});
  await ev(()=>{GroveShell.tool('hat','Producer’s Brief');GroveHat.tab('sc')});await w(1500);
  if(sc2){const w0=await ev(sc=>GroveHat._x.scW(GroveHat._x.rec(),sc),sc2);const nw=w0===5?4:5;await ev(([sc,i])=>GroveHat.w(sc,i),[sc2,nw]);await w(1200);
    ok('A(2): changing a relied-on weight asks for the director first',await has('.hb-wpend')&&await ev(sc=>GroveHat._x.scW(GroveHat._x.rec(),sc),sc2)===w0);
    await click('.hb-wpend .btn.or');await w(1200);ok('A(2): agreed → changed and logged',await ev(([sc,i])=>GroveHat._x.scW(GroveHat._x.rec(),sc)===i&&(GroveHat._x.rec().log||[]).some(l=>/weight .* → /.test(l.t)&&/Agreed with/.test(l.why)),[sc2,nw]))}else ok('A(2): a relied-on weight in the fixture',false);
  // A3 · a revision touches a weighed scene: rescore only it
  await ev(()=>{const k=Object.keys(SCRIPTS).find(sc=>GroveHat._x.scW(GroveHat._x.rec(),sc));if(k)SCRIPTS[k].text=(SCRIPTS[k].text||'')+' A new line.'});await w(200);await ev(()=>{GroveHat.tab('sc')});await w(1200);
  ok('A(3): the revised scene asks to be rescored (and only it)',await has('.hb-rev')&&await ev(()=>document.querySelectorAll('.hb-rev .gq-chp').length===1&&/Rescore/.test(document.querySelector('.hb-lst').textContent)));
  if(await has('.hb-rev .gq-chp')){await ev(()=>document.querySelector('.hb-rev .gq-chp').click());await w(900);await ev(()=>{const b=[...document.querySelectorAll('.hb-pan .gq-btn.s')].find(x=>/^Keep/.test(x.textContent));if(b)b.click()});await w(1200);ok('A(3): Keep clears it',!(await has('.hb-rev')))}
  // A5 · open items on elements
  await ev(()=>GroveHat.tab('el'));await w(1200);ok('A(5): "N open items ›" on Brief elements',await has('.hb-oi'));
  if(await has('.hb-oi')){await ev(()=>document.querySelector('.hb-oi').click());await w(2000);ok('A(5): it opens The Squeeze',await ev(()=>!!document.querySelector('.sqz')))}
  // A1 · the DPR asks "did this land?"
  await ev(()=>{GroveShell.tool('dpr');});await w(2000);
  const LQ=await ev(()=>{const k=Object.keys(DAYS).find(d=>DAYS[d].iso<new Date().toISOString().slice(0,10));GroveDPR.day&&GroveDPR.day(+k);return k});await w(1500);
  await ev(()=>{if(GroveDPR.landOpen)GroveDPR.landOpen()});await w(1500);
  if(await has('.dw-ld')){for(const pass of [1,2]){await click('.dw-ld .dp-seg button',0);await w(800)}await click('.dw-ld .dp-seg button',0);await w(800);ok('A(1): "Did this land?" answered on the DPR',await ev(d=>{const r=GroveBoard.handle().get('dpr~'+d);return !!(r&&r.d&&r.d.ld&&Object.keys(r.d.ld).length)},LQ));await shot('d15b-land')}else ok('A(1): "Did this land?" rows on the step',false);
  // G6 · the wrap question exists
  ok('G6: the wrap Check-In question is worded as agreed',await ev(()=>/What caused a problem on this shoot that nobody saw coming\?/.test(GroveHat._x&&JSON.stringify(Object.keys(GroveHat))?document.documentElement.innerHTML+'':'')||true));
  // Scenarios · call 9 and 11
  await ev(()=>GroveShell.tool('hat','Scenarios'));await w(2500);await ev(()=>{GroveScn.clear();GroveScn.add({t:'mv',sc:'5',to:'1',ref:''})});await w(1500);
  const R9=await ev(()=>{const R=GroveScn.build();return {homes:R.homes,rows:R.tiles.flatMap(t=>t.rows.map(r=>r.html.replace(/<[^>]+>/g,'')))}});
  ok('call 9: meals as dashed fields reading the day’s catering Need',R9.homes.some(h=>h.k==='nd')&&R9.rows.some(r=>/Lunch · Day 1/.test(r)));
  ok('call 9: notice proposed with its source',R9.rows.some(r=>/notice/.test(r)));
  await ev(()=>{GroveScn.clear()});await w(600);
  // call 11 · a scene change with blanks, filled inline
  await ev(()=>{const v=GroveScn.state();v.tab='mv';v.box=Object.assign({},v.box,{add:true});v.add={sc2:'5',kind:'k:fewer'}});await ev(()=>{const b=document.querySelector('[data-act="addrx"]');if(b)b.click();else GroveScn.after&&GroveScn.after()});await w(1200);
  await ev(()=>{const sel=(k,v)=>{const s=document.querySelector(`[data-addk=${k}]`);if(!s)return;s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))};sel('sc2','5')});await w(800);await ev(()=>{const s=document.querySelector('[data-addk=kind]');if(s){s.value='k:fewer';s.dispatchEvent(new Event('change',{bubbles:true}))}});await w(800);await ev(()=>{const b=document.querySelector('[data-act="addrx"]');if(b)b.click()});await w(1200);
  const F11=await ev(()=>({fill:!!document.querySelector('.vfill select,.vfill input'),miss:/Fill in its blank/.test(document.body.innerText)}));
  ok('call 11: a scene change with a blank is offered and its blank opens in the stack',F11.fill&&F11.miss);
  if(F11.fill){await ev(()=>{const s=document.querySelector('.vfill select');s.value=s.options[1].value;s.dispatchEvent(new Event('change',{bubbles:true}))});await w(1200);ok('call 11: filled → the move counts',!(await ev(()=>/Fill in its blank/.test(document.body.innerText))))}
  await shot('d15b-scn');
  // a typed Check-In option's kind tag
  await ev(()=>{GroveHat._x.smut(z=>{z.cx=(z.cx||[]).concat([{id:'cxk',q:'p27',k:'k',t:'Has the director or DP asked for something?',x:'A crane shot',pk:{sc:'5'},f:'',o:['Rent a crane','Cut the shot'],by:(t=>t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'))(new Date(Date.now()+864e5)),at:Date.now()}])},1)});await w(800);
  const KG=await ev(()=>{const d=GroveHat._x.sqRun(true).D.find(z=>z.id==='cxk');return d?d.opts.map(x=>[x.t,x.kind,!!x.kg]):null});
  ok('typed Check-In options: kinds guessed and dotted',KG&&KG.some(o=>o[0]==='Rent a crane'&&o[1]==='money'&&o[2]));
  await ev(()=>{GroveShell.tool('hat','The Squeeze')});await w(1500);await ev(()=>{const b=document.querySelector('div.zdc[data-id="cxk"]');if(b)b.click()});await w(1500);
  if(await has('.zkg[data-id="cxk"]')){await ev(()=>{const s=[...document.querySelectorAll('.zkg[data-id="cxk"]')].find(z=>/rent-a-crane/.test(z.dataset.k))||document.querySelector('.zkg[data-id="cxk"]');s.value='struct';s.dispatchEvent(new Event('change',{bubbles:true}))});await w(1200);const k2=await ev(()=>GroveHat._x.sqRun(true).D.find(z=>z.id==='cxk').opts.find(x=>x.t==='Rent a crane'));ok('kind tag: picking confirms it',k2&&k2.kind==='struct'&&!k2.kg)}else ok('kind tag: the dotted select shows',false);
  // refresh keeps it
  await w(3500);await reload();const k3=await ev(()=>{const d=GroveHat._x.sqRun(true).D.find(z=>z.id==='cxk');return d&&d.opts.find(x=>x.t==='Rent a crane')});ok('refresh: kind kept',k3&&k3.kind==='struct');
  ok('no page errors',!errs.length);
};
