// 1.10 (P17, Dec 21): the same count reads the same in every tool. Credits badge = the Credit List's two counts; one release count
// (Releases, Rights, Delivery, Wrap); the Locations badge = the Fix List; the Producer Hat header = Decide's open decisions;
// a DPR is signed off only with Approved AND the Director's and Producer's signatures (rail, stage badge, Wrap).
// Run: STEPS=./p17.mjs node jb.mjs out   (W=1280 HH=800 · phone W=390 HH=844 · BLANK=1)
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);
  const side=()=>ev(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  const badge=async(st,name)=>{await ev(s=>GroveShell.stage(s),st);await w(1800);return ev(n=>{const t=[...document.querySelectorAll('.sp-t')].find(x=>(x.querySelector('.sp-n')||{}).textContent===n);if(!t)return null;const b=t.querySelector('.sp-bg');return b?+b.textContent:0},name)};
  const num=s=>{const m=/(\d+)/.exec(s||'');return m?+m[1]:null};
  if(process.env.BLANK){await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Counts')});await ev(()=>GroveShell.npCreate());
    await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Counts'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
    for(const [t,p] of [['credits','Credit List'],['clear','Releases'],['loc','Scouting'],['dpr','Daily Reports'],['rights','Chain'],['wrap','Close-Out']]){await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await w(1700);await shot('p17-blank-'+t)}
    await ok('blank: every page opens with no page error',!errs.length);await ok('blank: no sideways scroll',!(await side()));
    await ok('blank: no counts on the stage badges for empty tools',(await badge('post','Credits'))===0);return}

  // ===== Credits: the badge is the Credit List's two numbers added
  await ev(()=>GroveShell.tool('credits','Credit List'));await w(2000);
  const cr=await ev(()=>[...document.querySelectorAll('.cr-bad')].map(x=>x.textContent));await shot('p17-credits');
  const crSum=cr.reduce((s,t)=>s+(num(t)||0),0);
  await ok('Credit List shows what needs something and what was promised but isn’t in ('+cr.join(' · ')+')',cr.length>=1);
  await ok('the Credits stage badge = those two added ('+crSum+')',(await badge('post','Credits'))===crSum);
  await ev(()=>GroveShell.tool('credits','Credit List'));await w(1500);
  if(cr.some(t=>/promised/.test(t))){await page.locator('.cr-bad:has-text("promised")').click();await w(900);await ok('clicking “promised, not in yet” opens Promised',await ev(()=>/Promised/.test((document.querySelector('button.nav.on')||document.querySelector('.cr-ptabs .on')).textContent)));
    await page.locator(page.viewportSize().width<700?'.cr-ptabs button:text-is("Credit List")':'button.nav[data-p="Credit List"]').click();await w(700);await page.locator('.cr-bad:has-text("promised")').click();await w(700);await ok('…and again',await ev(()=>/Promised/.test((document.querySelector('button.nav.on')||document.querySelector('.cr-ptabs .on')).textContent)))}
  // ===== one release count
  await ev(()=>GroveShell.tool('clear','Releases'));await w(2000);await shot('p17-releases');
  const K=await ev(()=>GroveClear.relCount(['Cast','Featured Extras','Background']));const KA=await ev(()=>GroveClear.relCount());
  await ok('Releases summary reads “S of N signed” (no “to sign” for the total)',await ev(()=>/\d+ of \d+\s*signed/.test(document.querySelector('.cl-sum').textContent)&&!/to sign/.test(document.querySelector('.cl-sum').textContent)));
  await ok('every group header reads “S of N signed”',await ev(()=>[...document.querySelectorAll('details.cl-g summary .cnt')].filter(x=>x.textContent!=='0').every(x=>/^\d+ of \d+ signed$/.test(x.textContent)||/^\d+$/.test(x.textContent))));
  await ok('page + Production Book = all releases',await ev(KA=>{const t=document.querySelector('.cl-sum').textContent;const m=[...t.matchAll(/(\d+) of (\d+)/g)].map(x=>+x[2]);return m.reduce((a,b)=>a+b,0)===KA.n},KA));
  await ev(()=>GroveShell.tool('rights','Chain'));await w(2000);await shot('p17-rights');
  const rt=await ev(()=>{const g=[...document.querySelectorAll('summary,.rt-h,h3,b')].map(x=>x.parentElement.textContent).find(t=>/\d+ of \d+ signed/.test(t)&&/Cast/.test(t));return g||document.querySelector('#main').textContent.match(/\d+ of \d+ signed[^·]*(· \d+ covered by a posted crowd notice)?/)?.[0]||''});
  await ok(`Rights › Cast uses the same count (${K.signed} of ${K.n} signed)`,new RegExp(K.signed+' of '+K.n+' signed').test(rt));
  await ev(()=>GroveShell.tool('deliv','Paperwork'));await w(2200);await shot('p17-delivery');
  await ok(`Delivery says the same ${K.signed} of ${K.n} releases signed, clearances apart`,await ev(K=>new RegExp(K.signed+' of '+K.n+' releases signed').test(document.querySelector('#main').textContent),K));
  await ev(()=>GroveShell.tool('wrap'));await w(2000);
  await ok(`Wrap › Signatures counts what is left (${KA.left})`,await ev(KA=>{const s=[...document.querySelectorAll('summary')].find(x=>/Signatures/.test(x.textContent));return !s||new RegExp('^'+KA.left+' to sign','i').test(s.querySelector('.cnt,span:last-child')?s.textContent.replace(/^.*Signatures/,'').trim():'')},KA));
  // ===== the Fix List and the Locations badge
  await ev(()=>GroveShell.tool('loc','Scouting'));await w(1800);await ev(()=>GroveScout.view('Fix List'));await w(1200);
  const todo=await ev(()=>{const s=[...document.querySelectorAll('.cl-sum span')].find(x=>/to do/.test(x.textContent));return s?+s.querySelector('b').textContent:null});
  await ok('Fix List to-do = GroveScout.fixDue() ('+todo+')',todo===await ev(()=>GroveScout.fixDue()));
  await ok('the Locations stage badge = the Fix List’s to do',(await badge('pre','Locations'))===todo);
  // ===== Producer Hat header = Decide's open decisions (Later included)
  await ev(()=>GroveShell.tool('hat'));await w(2500);await ev(()=>GroveHat.openSqueeze&&GroveHat.openSqueeze());await w(2500);
  const hd=await ev(()=>{const b=document.querySelector('.gstg .hat .hct');return b?+b.textContent:0});await ev(()=>go('The Squeeze Report'));await w(2500);await shot('p17-report');const dc=await ev(()=>{const t=document.querySelector('#main').textContent.match(/(\d+) open decisions?/);return t?+t[1]:-1});
  await ok(`Producer Hat header (${hd}) = The Squeeze Report’s open decisions (${dc}), Later ones counted`,hd===dc);
  await ok('…and = the engine’s count',hd===await ev(()=>GroveHat.count()));
  // ===== DPR sign-off
  await ev(()=>GroveShell.tool('dpr','Daily Reports'));await w(2200);
  const rail=await ev(()=>[...document.querySelectorAll('.dp-rail button i')].map(x=>x.textContent));await shot('p17-dpr');
  const st=await ev(()=>{const h=GroveShell.handle();const out={};for(const r of h.all().filter(r=>/^dpr~\d+$/.test(r.id)))out[r.id.slice(4)]={a:!!r.d.appr,s:Object.keys(r.d.sig||{})};return out});
  await ok('the rail says Approved only for a day signed off ('+rail.join(', ')+')',Object.entries(st).every(([d,v])=>{const t=rail[+d-1];return v.a?(GroveOK(v)?t==='Approved':t==='Approved · Unsigned'):true}));
  function GroveOK(v){return v.s.includes('Director')&&v.s.includes('Producer')}
  const sigOff=await ev(()=>Object.keys(DAYS).filter(d=>GroveDPR.signedOff(d)));const past=await ev(()=>{const t=new Date().toISOString().slice(0,10);return Object.keys(DAYS).filter(d=>{const i=(DAYS[d]||{}).iso||'';return i&&i<t})});
  const b=await badge('phys','DPRs');await ok(`the DPRs stage badge counts past days not signed off (${b})`,b===past.filter(d=>!sigOff.includes(d)).length);
  await ok('no page errors, no sideways scroll',!errs.length&&!(await side()));
};
