// Phone (390 x 844): tap the +, tick, Add; tap ⋯, open Tags, tick a tag (panel stays), scroll it; open Globals | Fringes, open a group.
const W=ms=>new Promise(r=>setTimeout(r,ms));
export default async function(page,ok,shot,errs){
  const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>{GroveShell.tool('budget');GroveBB.tab('Budget')});await W(2500);await ev(()=>GroveBB.lvl('acct','2506'));await W(1200);
  while(await ev(()=>(GroveBB.LN().A['2506']||[]).length))await ev(()=>GroveBB.mutL(L=>{L.A['2506']=[]},1)),await W(800);
  const big=await ev(()=>{const b=[...document.querySelectorAll('#main .bb-t button')].find(x=>x.textContent.trim()==='+'&&x.checkVisibility());b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
  await page.touchscreen.tap(big[0],big[1]);await W(900);await shot('ph-1-pop');
  ok('phone: the + list opens',await ev(()=>!!document.querySelector('.bb-pop [data-k="bbadd.all"]')));
  await page.locator('.bb-pop label',{hasText:'Allowance'}).tap();await W(700);ok('phone: tapping Allowance ticks it',await ev(()=>document.querySelector('.bb-pop [data-k="bbadd.0"]').checked));
  await page.locator('.bb-pop button',{hasText:/^Add/}).tap();await W(1200);ok('phone: Add adds it',await ev(()=>(GroveBB.LN().A['2506']||[]).length===1));
  await ev(()=>GroveBB.lvl('acct','3512'));await W(1000);
  await page.locator('.bb-t button.bb-more[aria-label="More"]').nth(1).scrollIntoViewIfNeeded();await page.locator('.bb-t button.bb-more[aria-label="More"]').nth(1).tap();await W(800);
  if(await ev(()=>document.querySelector('.bb-drawer [data-sec="tags"]').getAttribute('aria-expanded')!=='true'))await page.locator('.bb-drawer [data-sec="tags"]').tap(),await W(700);
  await page.locator('.bb-drawer label',{hasText:'Deferred'}).tap();await W(800);
  ok('phone: tapping a tag ticks it and the panel stays open',await ev(()=>!!document.querySelector('.bb-drawer')&&document.querySelector('.bb-drawer input[aria-label="Deferred"]').checked));
  await shot('ph-2-panel');
  const sc=await ev(()=>{const d=document.querySelector('.bb-drawer');return [d.scrollHeight,d.clientHeight]});console.log('panel',sc);
  if(sc[0]>sc[1]){await ev(()=>document.querySelector('.bb-drawer').scrollBy(0,300));await W(300);ok('phone: the panel scrolls',await ev(()=>document.querySelector('.bb-drawer').scrollTop>0))}
  await page.locator('.bb-drawer label',{hasText:'Deferred'}).tap();await W(700);
  await page.locator('.bb-drawer button[aria-label="Close"]').tap();await W(700);
  await page.locator('.bb-bar button',{hasText:'Globals | Fringes'}).tap();await W(900);await shot('ph-3-globals');
  ok('phone: Globals | Fringes opens',await ev(()=>!!document.querySelector('.bb-side')));
  await page.locator('.bb-side summary[data-k="gs.Cast"]').tap();await W(900);ok('phone: tapping Cast opens it',await ev(()=>document.querySelector('.bb-side summary[data-k="gs.Cast"]').parentElement.open));
  await shot('ph-4-cast');
}
