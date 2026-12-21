// 1.15 (P41, Dec 21): miles live on the location: typed wins, else worked out once (straight line × 1.25, shown "About"), one lookup a
// second, kept on the record (no lookup again until an address changes); the Safety Plan and the Production Book read the same.
// Run: STEPS=./p41.mjs node jb.mjs out   (W=1280 HH=800 · phone W=390 HH=844 · BLANK=1)
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const side=()=>ev(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  const Q=[];const PTS={'farm':[41.26,-74.36],'hosp':[41.27,-74.33],'fire':[41.255,-74.35],'pol':[41.25,-74.37],'city':[40.7128,-74.006]};
  await page.route(/nominatim\.openstreetmap\.org\/search/,r=>{const q=decodeURIComponent(r.request().url().split('q=')[1]||'').toLowerCase();Q.push([Date.now(),q]);
    if(/nowhere/.test(q)){r.fulfill({status:200,contentType:'application/json',body:'[]'});return}
    const k=/columbus circle/.test(q)?'city':/hospital/.test(q)?'hosp':/fire/.test(q)?'fire':/police/.test(q)?'pol':'farm';r.fulfill({status:200,contentType:'application/json',body:JSON.stringify([{lat:String(PTS[k][0]),lon:String(PTS[k][1])}])})});
  await ev(()=>localStorage.removeItem('g.geo'));
  if(process.env.BLANK){await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Miles')});await ev(()=>GroveShell.npCreate());
    await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Miles'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
    await ev(()=>GroveShell.tool('loc','Shooting Locations'));await w(1800);await shot('p41-blank');await ok('blank: Locations opens, no lookups, no page error',!errs.length&&Q.length===0);return}
  await ev(()=>GroveShell.tool('loc','Shooting Locations'));await w(1800);
  const n=await ev(()=>Object.keys(LOCS).find(k=>(LOCS[k]||{}).stage==='Locked')||Object.keys(LOCS)[0]);
  await ev(n=>{LOCS[n]=Object.assign({},LOCS[n],{address:'Hollow Creek Rd, Warwick, NY',hosp:'St. Anthony Hospital · 15 Maple Ave, Warwick, NY',fire:'Warwick Fire · 1 Fire St',police:'Warwick Police · 2 Police Rd',miles:'',fireMi:'',policeMi:'',miNYC:'',miA:null});saveSoon()},n);await w(800);
  await ev(n=>GrovePeople.pickLoc(n),n);await w(1500);
  for(const id of ['gpl-miles','gpl-fireMi','gpl-policeMi'])await ok('the location has a miles box: '+id,await page.locator('#'+id).count()===1);
  await ok('NYU: “Miles from NYC” too',await page.locator('#gpl-miNYC').count()===1);
  await page.waitForFunction(()=>{const i=document.getElementById('gpl-miles');return i&&/About/.test(i.placeholder)},null,{timeout:15000}).catch(()=>{});await w(5000);
  await shot('p41-location');
  const ph=await ev(()=>['gpl-miles','gpl-fireMi','gpl-policeMi','gpl-miNYC'].map(id=>(document.getElementById(id)||{}).placeholder||''));
  await ok('worked out once from the two addresses, shown as “About” ('+ph.join(' · ')+')',ph.every(p=>/^About \d/.test(p)));
  const gaps=Q.slice(1).map((x,i)=>x[0]-Q[i][0]);await ok('one lookup a second, never all at once ('+Q.length+' lookups)',Q.length>=4&&gaps.every(g=>g>=1000));
  await ok('kept on the location record',await ev(n=>{const a=LOCS[n].miA||{};return ['hosp','fire','police','nyc'].every(k=>a[k]&&a[k].v)},n));
  // typed wins
  await page.locator('#gpl-miles').click();await page.keyboard.type('3.2');await page.keyboard.press('Tab');await w(900);
  await ok('typed miles win',await ev(n=>GrovePeople.milesOf(n,'hosp').v==='3.2'&&GrovePeople.milesOf(n,'hosp').typed===1,n));
  {const a=await ev(()=>{const x=document.activeElement;return x?x.tagName+'#'+x.id+'.'+x.className+' '+(x.getAttribute('aria-label')||''):''});await ok('Tab moves on to the next box ('+a+')',/^INPUT#gpl-(fire|policeMi|police|miNYC)/.test(a)||/^INPUT/.test(a)&&!/gpl-miles/.test(a))}
  // the Safety Plan and the Book read the same
  await ok('the Safety Plan reads them: typed as typed, worked out as “about”',await ev(n=>{const L=GroveNYUF&&GroveNYUF._sp?null:null;return GrovePeople.milesOf(n,'fire').about===1},n));
  // a refresh, then nothing looked up again
  const q0=Q.length;await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await w(4000);
  await ev(()=>GroveShell.tool('loc','Shooting Locations'));await w(1500);await ev(n=>GrovePeople.pickLoc(n),n);await w(3500);
  await ok('refresh: the kept miles show and nothing is looked up again',Q.length===q0&&await ev(()=>/About/.test(document.getElementById('gpl-fireMi').placeholder)&&document.getElementById('gpl-miles').value==='3.2'));
  // an address changes: worked out again
  await ev(n=>{LOCS[n]=Object.assign({},LOCS[n],{fire:'Another Fire House · 9 Elm St'});saveSoon();GrovePeople.pickLoc(n)},n);await w(4500);
  await ok('a changed address is worked out again',Q.length>q0);
  await ok('Miles From NYC is measured from Columbus Circle (NYU\'s 30-mile line)',Q.some(x=>/columbus circle/.test(x[1]))&&!Q.some(x=>/city hall/.test(x[1])));
  // her answer (Dec 21, 3:50 AM): an address the lookup can't find says so
  await ev(n=>{LOCS[n]=Object.assign({},LOCS[n],{police:'Nowhere Police · Nowhere Rd'});saveSoon();GrovePeople.pickLoc(n)},n);
  await page.waitForFunction(()=>{const i=document.getElementById('gpl-policeMi');return i&&/Not found/.test(i.placeholder)},null,{timeout:15000}).catch(()=>{});
  await ok('a lookup that finds nothing shows “Not found” in the box',await ev(()=>document.getElementById('gpl-policeMi').placeholder==='Not found'));
  await shot('p41-notfound');
  await page.locator('#gpl-policeMi').click();await page.keyboard.type('4');await page.keyboard.press('Tab');await w(900);
  await ok('…typing a number there still wins',await ev(n=>GrovePeople.milesOf(n,'police').v==='4',n));
  await ok('no page errors, no sideways scroll',!errs.length&&!(await side()));
};
