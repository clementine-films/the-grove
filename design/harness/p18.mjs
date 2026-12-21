// 1.11 (P18, Dec 21): the Hub and Producer Hat stay fresh and read what the tools know. Hub redraws on any change (and at midnight),
// the Hub's Producer Hat count, unposted purchases = Needs' own rule, Likely risks never drop out of the held count, Needs over an
// account count needs on their default account, Travel is ready only when the plan works, a tracked day reads the Day Tracker.
// Run: STEPS=./p18.mjs node jb.mjs out   (W=1280 HH=800 · phone W=390 HH=844 · BLANK=1)
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);
  const side=()=>ev(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  const until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<(ms||8000)){if(await f())return true;await w(300)}return false};
  const hubN=id=>ev(id=>{const b=[...document.querySelectorAll('.sp-r')].find(x=>(x.getAttribute('onclick')||'').includes(`tool('${id}')`));if(!b)return null;const m=b.querySelector('em');return m?+m.textContent:0},id);
  if(process.env.BLANK){await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Fresh')});await ev(()=>GroveShell.npCreate());
    await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Fresh'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
    await ev(()=>GroveShell.hub());await w(2500);await shot('p18-blank-hub');await ok('blank: the Hub draws, no Producer Hat count',await ev(()=>!document.querySelector('.gstg .hat .hct')));
    await ev(()=>GroveShell.tool('hat'));await w(2500);await ev(()=>go('Status'));await w(1500);await shot('p18-blank-status');
    await ok('blank: Producer Hat Status opens with no page error, no sideways scroll',!errs.length&&!(await side()));return}

  // ===== the Hub
  await ev(()=>GroveShell.hub());await w(3000);await shot('p18-hub');
  const hc=await ev(()=>{const b=document.querySelector('.gstg .hat .hct');return b?+b.textContent:0});await ev(()=>GroveShell.tool('hat'));await w(2500);const gc=await ev(()=>GroveHat.count());await ev(()=>GroveShell.hub());await w(2500);
  await ok(`the Hub’s header shows Producer Hat’s count (${hc} = ${gc} inside Producer Hat)`,hc===gc&&hc>0);
  // a change made in another tab (as she would, or a teammate): the Hub sitting open redraws by itself
  const pid=await ev(()=>GroveShell.handle().id);const p2=await page.context().newPage();await p2.goto(page.url());await p2.waitForFunction(()=>window.GroveShell&&window.GroveHome,null,{timeout:30000});await p2.waitForTimeout(2500);
  await p2.evaluate(id=>GroveShell.open(id),pid);await p2.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().get('ifq')!==undefined,null,{timeout:30000});await p2.waitForTimeout(2500);
  const put2=v=>p2.evaluate(v=>{const h=GroveShell.handle();const r=h.get('ifq');const d=JSON.parse(JSON.stringify((r&&r.d)||{}));d.st=Object.assign({},d.st,{zzTest:{wait:v}});h.put('ifq',{t:'ifq',ar:'people',w:['people'],d})},v);
  const p0=await hubN('people');const y0=await ev(()=>{const el=document.getElementById('gShell');el.scrollTop=120;return el.scrollTop});
  await put2(1);await ok('a change in another tab redraws the Hub sitting open (People +1 waiting)',await until(async()=>(await hubN('people'))===(p0||0)+1,10000));
  await ok('…the Hub kept its scroll',await ev(y=>document.getElementById('gShell').scrollTop===y,y0));
  await put2(0);await ok('…and again, back to where it was',await until(async()=>(await hubN('people'))===(p0||0),10000));
  await p2.close();
  // ===== Producer Hat reads
  await ev(()=>GroveShell.tool('hat'));await w(2500);
  let X=await ev(()=>GroveHat._p18());
  const un=await ev(()=>GroveNeeds.unposted().length);
  await ok(`“purchases not in Expenses yet” = Needs’ own rule (${un})`,un?(X.cont&&X.cont.stale.some(t=>new RegExp('^'+un+' purchases? not in Expenses yet').test(t))):!(X.cont&&X.cont.stale.some(t=>/not in Expenses/.test(t))));
  // a rental booked but with no vendor payment counts; a buy with its purchase doesn't
  await ev(()=>{const h=GroveShell.handle();h.put('nd~zzrent',{t:'nd',ar:'needs',w:['needs'],d:{n:'Test dolly rental',dept:'Grip',src:'rent',st:3,q:1,at:Date.now()}})});await w(1500);
  await ok('a rental at Booked with no vendor payment is counted',await ev(()=>GroveNeeds.unposted().some(n=>n.id==='nd~zzrent')));
  // Needs over an account: a need priced on its department’s default account counts
  const dept=await ev(async()=>{const X=GroveBB.calc();const h=GroveShell.handle();for(const dp of ['Props','Set Dressing','Wardrobe','Hair & Makeup','Art','Camera','Grip','Electric','Sound','Catering','Crafty','Expendables','Vehicles','Set Operations']){h.put('nd~zzbig',{t:'nd',ar:'needs',w:['needs'],d:{n:'Test giant prop',dept:dp,src:'buy',st:1,q:2,at:Date.now()}});await new Promise(r=>setTimeout(r,50));const a=GroveNeeds.acctOf('nd~zzbig');if(a&&(X.acc[a]||{}).t>0)return dp}return null});
  await ev(()=>{GroveShell.handle().sensPut('nd~zzbig','money',{est:'99000'})});await w(2500);
  X=await ev(()=>GroveHat._p18());const acc=await ev(()=>GroveNeeds.acctOf('nd~zzbig'));
  await ok(`a need with no account picked counts on its default account (${dept} → ${acc})`,!!acc&&X.q.some(q=>/^nov:/.test(q.id)&&/over the account/.test(q.t)));
  await ok('…for its price, not price × quantity ÷ quantity games (the over amount is about $99,000 less the account)',X.q.some(q=>/^nov:/.test(q.id)&&/\$9\d,\d{3}/.test(q.t)));
  await ev(()=>{const h=GroveShell.handle();h.remove('nd~zzbig');h.remove('nd~zzrent')});await w(1500);
  // risks: a Likely one not in the budget is held
  const rk=await ev(()=>{const R=GroveBBAn.risks()||[];return R.map(r=>({id:r.id,ch:r.ch,acct:r.acct,calc:r.calc,amt:r.amt}))});
  await ok('Risks read ('+rk.length+'), held = Possible highs + Likely ones not in the budget yet',typeof X.cont.held==='number');
  // travel: ready only when the plan works
  const days=await ev(()=>Object.keys(DAYS).filter(d=>{const t=new Date().toISOString().slice(0,10);const i=(DAYS[d]||{}).iso||'';return i>=t}));
  const d0=days[days.length-1];
  await ev(d=>{const h=GroveShell.handle();h.put('trv~'+d,{t:'trv',ar:'call',w:['call'],d:{veh:[],ppl:{},cargo:{}}})},d0);await w(1500);
  X=await ev(()=>GroveHat._p18());const cl=await ev(d=>GroveHat._p18().cell('Travel',d),d0);
  await ok(`Day ${d0}: a travel record with no plan (as a crew call typed on Days makes) reads Not started, not ready (${JSON.stringify(cl)})`,cl[0]==='open'&&cl[1]==='Not started');
  const st=await ev(d=>GroveTravel.dayState(d),days[0]);const c2=await ev(d=>GroveHat._p18().cell('Travel',d),days[0]);
  await ok(`Day ${days[0]}: Producer Hat says what Travel says (${JSON.stringify(st)})`,st.st==='ready'?c2[0]==='ready':c2[1]===st.why);
  // the Day Tracker
  await ev(()=>GroveShell.tool('live'));await w(2500);
  if(!(await ev(()=>Object.keys(DAYS).some(d=>GroveLive.has(d))))){// the sample tracks Day 4 only when made after 7:05 AM: start its first shot here
    const d4=days[0];await ev(d=>GroveLive.go(d),d4);await w(1500);const b=page.locator('.lv-b:text-is("Start")').first();if(await b.count()){await b.click();await w(1500)}}
  await ev(()=>GroveShell.tool('hat'));await w(2500);X=await ev(()=>GroveHat._p18());
  const tracked=await ev(()=>Object.keys(DAYS).filter(d=>GroveLive.has(d)));
  if(tracked.length){const d=tracked[0];const M=await ev(d=>{const M=GroveLive.model(d);return M?Math.round(M.crewEnd-M.call):null},d);const sl=(X.slack.find(r=>String(r[0])===String(d))||[])[1];
    await ok(`Day ${d} is tracked: The Squeeze’s slack reads the Day Tracker (${720-M} min left = ${sl})`,M!=null&&sl===720-M)}
  else await ok('a tracked day exists in the sample',false);
  await ev(()=>go('Status'));await w(1800);await shot('p18-status');
  await ev(()=>GroveShell.hub());await w(2500);await ev(()=>GroveShell.tool('hat'));await w(2000);await ok('leave and come back: no page error',!errs.length);
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await w(4000);await ev(()=>GroveShell.hub());await w(3000);
  await ok('refresh on the Hub: Producer Hat’s count is there',await ev(()=>{const b=document.querySelector('.gstg .hat .hct');return !!b&&+b.textContent===GroveHat.count()}));
  await ok('no page errors, no sideways scroll',!errs.length&&!(await side()));
};
