export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const click=async(sel,n)=>{for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw x;await w(500)}}await w(400)};
  await ev(()=>GroveShell.tool('sb','Storyboard'));await w(2500);
  ok('page tabs on a phone',await ev(()=>getComputedStyle(document.querySelector('.sb-ptabs')).display==='flex'));
  ok('no sideways scroll',await ev(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
  ok('two panels across',await ev(()=>{const c=[...document.querySelectorAll('.sb-sc[data-sc="7"] .sb-card')];return c.length>1&&Math.abs(c[0].getBoundingClientRect().top-c[1].getBoundingClientRect().top)<2}));
  await shot('40-ph-grid');
  for(const p of ['Moodboard','Animatic','Key Frames','Print','Storyboard','Storyboard']){await click(`.sb-ptabs button:text-is("${p}")`);await w(p==='Print'?2500:700);ok('tab '+p,await ev(p=>page===p,p))}
  await click('.sb-sc[data-sc="7"] .sb-card .sb-open',2);await w(1500);ok('panel page',await ev(()=>!!document.querySelector('.sbe .sbd-cv')));
  ok('rail along the bottom',await ev(()=>{const r=document.querySelector('.sbd-rail').getBoundingClientRect(),f=document.querySelector('.sbd-fr').getBoundingClientRect();return r.top>f.top}));
  const n0=await ev(()=>GroveSBDraw.state().layers.reduce((n,l)=>n+l.ops.length,0));
  await click('.sbd-rail [data-t="pen"]');const b=await page.locator('.sbd-ov').boundingBox();
  await page.locator('.sbd-ov').scrollIntoViewIfNeeded();const b2=await page.locator('.sbd-ov').boundingBox();await page.mouse.move(b2.x+20,b2.y+b2.height*0.7);await page.mouse.down();await page.mouse.move(b2.x+150,b2.y+b2.height*0.9,{steps:8});await page.mouse.up();await w(400);
  ok('drew on a phone',await ev(n=>GroveSBDraw.state().layers.reduce((a,l)=>a+l.ops.length,0)===n+1,n0));
  await shot('41-ph-panel');
  await click('button:text-is("← Back to Storyboard")');ok('back',await ev(()=>!document.querySelector('.sbe')));
  await click('.sb-ptabs button:text-is("Animatic")');await w(800);await click('#sbaPl');await w(1300);await click('#sbaPl');ok('animatic plays on a phone',await ev(()=>!/^0:00 /.test(document.getElementById('sbaT').textContent)));
  await shot('42-ph-animatic');
  await ev(()=>GroveSplit.open('Storyboard','Shot List'));await w(1200);
  ok('phone split: one side and a toggle',await ev(()=>document.querySelectorAll('.spl-p:not(.off)').length===1&&!!document.querySelector('.spl-t')));
  await click('.spl-t button',1);ok('toggle to Shot List',await ev(()=>!!document.querySelector('.spl-p[data-pg="Shot List"]:not(.off)')));
  await click('.spl-t button',0);ok('and back',await ev(()=>!!document.querySelector('.spl-p[data-pg="Storyboard"]:not(.off)')));
  await shot('43-ph-split');await ev(()=>GroveSplit.close());
  console.log('PAGE ERRORS:',errs.length?errs.slice(0,8).join('\n'):'none');
};
