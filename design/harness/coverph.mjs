export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const click=async(sel)=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();await l.click();await w(600)};
  await ev(()=>GroveShell.tool('sched','Schedule'));await w(2500);await ev(()=>{schTab='Board';render()});await w(600);
  await click('#main tr.dh[data-day="2"]');
  ok('panel open',await ev(()=>!!document.getElementById('cvSec')));
  await click('#cvSec button:text-is("Pick scenes")');await shot('p1-picker');
  await click('#cvSec .cv-pk label:has(.t:text-matches("^Sc 12 ")) input');await click('#cvSec .cv-pk label:has(.t:text-matches("^Sc 12 ")) input');
  ok('toggle twice = off',await ev(()=>!DAYS[2].cover));
  await click('#cvSec .cv-pk label:has(.t:text-matches("^Sc 12 ")) input');await click('#cvSec button:text-is("Done")');
  ok('set on phone',await ev(()=>(DAYS[2].cover||[]).length===1));
  await shot('p2-set');
  await ev(()=>{selDay=null;render()});await w(500);
  await ev(()=>document.querySelector('#main tr.dh[data-day="2"]').scrollIntoView({block:'start'}));await w(400);
  console.log(await ev(()=>{const m=document.querySelector('#main tr.dh[data-day="2"] .cvmk');const r=m.getBoundingClientRect();return JSON.stringify([r.x,r.right,innerWidth,getComputedStyle(m).order])}));ok('mark sits right after the date on phone',await ev(()=>{const h=document.querySelector('#main tr.dh[data-day="2"]');const m=h.querySelector('.cvmk'),d=h.querySelector('.dt');const a=m.getBoundingClientRect(),b=d.getBoundingClientRect();return a.left>=b.right&&a.left-b.right<30}));
  await shot('p3-header');
  await click('#main tr.dh[data-day="2"] .cvmk');ok('mark tap opens panel',await ev(()=>selDay===2));await shot('p4-panel');
}
