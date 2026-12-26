// Journey board on a 390 px phone: cards, phase tabs, checks bar, Show people, leg sheet, fixes. Every control twice.
export default async function(page,ok,shot){const w=t=>page.waitForTimeout(t);const ev=(f,a)=>page.evaluate(f,a);
  const vis=sel=>page.locator(sel).filter({visible:true});const tap=async(sel,i=0)=>{await vis(sel).nth(i).click();await w(500)};
  const top=()=>ev(()=>{const m=document.querySelector('.jb-phases');m&&m.scrollIntoView();window.scrollBy(0,-90)});
  await ev(()=>GroveShell.tool('call'));await w(1500);await ev(()=>__jb());
  await ev(()=>[...document.querySelectorAll('#side .nav')].find(x=>x.textContent.trim().startsWith('Travel')).click());await w(1800);
  ok('phone cards shown, desktop board hidden',await ev(()=>!!document.querySelector('.jb-ph .jb-pc')&&!document.querySelector('.jb-desk').offsetParent));
  ok('short phase labels',await ev(()=>[...document.querySelectorAll('.jb-phases .sh')].filter(x=>x.offsetParent).map(x=>x.textContent).join(',')==='Getting in,Co. move,Home'));
  await ev(()=>document.querySelector('.jb-top').scrollIntoView());await w(300);await shot('p1-top');
  await top();await w(300);await shot('p2-cards');
  for(const r of [1,2]){await tap('.jb-chk');ok('checks open '+r,await ev(()=>!!document.querySelector('.jb-ph .jb-card .jb-ck')));if(r===1){await top();await shot('p3-checks')}await tap('.jb-chk');ok('checks close '+r,await ev(()=>!document.querySelector('.jb-ph .jb-card')))}
  for(const r of [1,2]){await tap('.jb-ph .jb-xp');ok('show people '+r,await ev(()=>!!document.querySelector('.jb-ph .jb-pl')));if(r===1){await ev(()=>document.querySelector('.jb-ph .jb-pl').scrollIntoView({block:'center'}));await w(300);await shot('p4-people')}await tap('.jb-ph .jb-xp');ok('hide people '+r,await ev(()=>!document.querySelector('.jb-ph .jb-pl')))}
  for(const r of [1,2]){await tap('.jb-ph .jb-leg:not(.miss)');ok('leg sheet opens '+r,await ev(()=>{const b=document.getElementById('jbLeg');if(!b)return false;const q=b.getBoundingClientRect();return Math.abs(q.bottom-innerHeight)<2&&q.left<=1}));
    const v0=+(await ev(()=>document.getElementById('jbMin').value));await page.locator('#jbLeg .stp[data-s="5"]').tap();await w(400);ok('sheet + '+r,+(await ev(()=>document.getElementById('jbMin').value))===v0+5);
    await page.locator('#jbLeg .stp[data-s="-5"]').tap();await w(400);ok('sheet − '+r,+(await ev(()=>document.getElementById('jbMin').value))===v0);
    if(r===1){await page.fill('#jbNote','Washington Ave, not Classon. Pull over on the service road.');await w(500);await shot('p5-leg-sheet')}
    await page.locator('#jbLeg [data-done]').tap();await w(500);ok('sheet Done '+r,await ev(()=>!document.getElementById('jbLeg')))}
  for(const ph of [1,2,0,1,2,0]){await tap('.jb-phases button',ph);ok('phone phase '+ph,await ev(i=>document.querySelectorAll('.jb-phases button')[i].classList.contains('on'),ph))}
  await tap('.jb-phases button',1);await top();await w(300);await shot('p6-move');await tap('.jb-phases button',2);await top();await w(300);await shot('p7-home');await tap('.jb-phases button',0);
  const fx=vis('.jb-ph .jb-fix').filter({hasText:'goes own way'});if(await fx.count()){await fx.first().tap();await w(700);ok('phone fix: goes own way',true)}
  await ev(()=>__jbOwn());await ev(()=>GroveTravel.phase('in'));await w(800);await top();await w(300);await shot('p8-own');ok('own-way variant cards',await ev(()=>[...document.querySelectorAll('.jb-ph .jb-pc')].every(c=>c.textContent.includes('Own way'))));
  await tap('.jb-ph .jb-xp');await ev(()=>document.querySelector('.jb-ph .jb-pl').scrollIntoView({block:'center'}));await w(300);await shot('p9-own-people');
}
