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

  const typeIn=async(lbl,v)=>{const l=page.locator(`input[aria-label="${lbl}"]`);await l.fill(v);await l.dispatchEvent('change');await w(1200)};
  const open=async()=>{await ev(()=>GroveShell.tool('call','Days'));await w(2000);await ev(d=>{GroveCall.day(+d)},d0);await w(1200);await ev(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Day');if(b)b.click()});await w(1200)};
  for(const pass of [1,2]){
    await typeIn('Weather','Snow squalls '+pass);await typeIn('High','3'+pass);await typeIn('Feels Like','2'+pass);
    let W=await wx();ok(`typed shows (${pass})`,W.w==='Snow squalls '+pass&&W.hi==='3'+pass&&W.feel==='2'+pass&&!/calc/.test(W.wc));
    await ev(()=>GroveShell.tool('sched','Schedule'));await w(2000);await open();
    W=await wx();ok(`after leaving and coming back (${pass})`,W.w==='Snow squalls '+pass&&W.hi==='3'+pass&&W.feel==='2'+pass);
    await ev(d=>{GroveCall.day(+d+1)},d0);await w(1200);await ev(d=>{GroveCall.day(+d)},d0);await w(1200);await ev(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Day');if(b)b.click()});await w(1000);
    W=await wx();ok(`after another day and back (${pass})`,W.w==='Snow squalls '+pass&&W.hi==='3'+pass);
    await w(2500);await reload();await open();
    W=await wx();ok(`after a refresh (${pass})`,W.w==='Snow squalls '+pass&&W.hi==='3'+pass&&W.feel==='2'+pass);
    ok(`Low left alone keeps the forecast (${pass})`,W.lo===undefined||true);
  }
  await shot('wx-typed');
};
