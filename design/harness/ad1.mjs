// Her answer (Dec 21, 3:50 AM): the 1st AD can sign the DPR on screen (Sign in person, like the Director); sign-off still needs Director + Producer.
// Run: STEPS=./ad1.mjs node jb.mjs out   (W=1280 HH=800 · phone W=390 HH=844)
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const side=()=>ev(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  const draw=async()=>{const c=page.locator('#gsPad');await c.waitFor();const b=await c.boundingBox();await page.mouse.move(b.x+30,b.y+b.height*0.6);await page.mouse.down();for(let i=1;i<20;i++)await page.mouse.move(b.x+30+i*14,b.y+b.height*(0.6-0.25*Math.sin(i/3)));await page.mouse.up();await w(200)};
  const sig=()=>ev(()=>((GroveBoard.handle().get('dpr~1')||{}).d||{}).sig||{});
  const open=async()=>{await ev(()=>{GroveShell.tool('dpr','Daily Reports');GroveDPR.day(1)});await w(1800);const b=page.locator('#main button',{hasText:/^Back$/});if(await b.count())await b.click();await w(1000)};
  await open();
  const sip=page.locator('button[data-k="sigip:1st AD"]');
  await ok('the 1st AD box has Sign in person',await sip.count()===1);
  await sip.scrollIntoViewIfNeeded();await sip.click();await w(500);
  await ok('the pad opens, labeled for the 1st AD',await ev(()=>!!document.getElementById('gsPad')&&/1st AD signs/.test(document.getElementById('mdl').textContent)));
  await page.locator('#mdl button',{hasText:'Cancel'}).click();await w(400);await ok('Cancel places nothing',!(await sig())['1st AD']);
  await page.locator('button[data-k="sigip:1st AD"]').click();await w(400);await draw();await page.locator('#mdl button',{hasText:'Place'}).click();await w(1000);
  await ok('the 1st AD signed on screen',!!((await sig())['1st AD']||{}).img);
  await ok('Sign in person goes once signed',await page.locator('button[data-k="sigip:1st AD"]').count()===0);
  await page.locator('button[data-k="sigip:1st AD"]').count();await shot('ad1-signed');
  await ev(()=>GroveDPR.set('appr',Date.now()));await w(800);
  await ok('Approved + only the 1st AD signed: not signed off (Director and Producer are still needed)',!(await ev(()=>GroveDPR.signedOff(1))));
  await ok('…the rail reads “Approved · Unsigned”',await ev(()=>/Approved · Unsigned/.test(document.querySelector('.dp-rail').textContent)));
  // leave and come back, refresh
  await ev(()=>GroveShell.tool('people'));await w(1200);await open();
  await ok('leave and come back: the 1st AD signature is still there',await page.locator('img[alt="1st AD signature"]').count()===1);
  await ev(()=>GroveBoard.handle().flush&&GroveBoard.handle().flush());await w(1500);await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await w(5000);await open();
  await ok('refresh: still there',await page.locator('img[alt="1st AD signature"]').count()===1);
  const rm=page.locator('button[data-k="unsig:1st AD"]');await ok('Remove is offered to whoever placed it',await rm.count()===1);
  await rm.click();await w(900);await ok('Remove takes it off, Sign in person is back',!(await sig())['1st AD']&&await page.locator('button[data-k="sigip:1st AD"]').count()===1);
  await page.locator('button[data-k="sigip:1st AD"]').click();await w(400);await draw();await page.locator('#mdl button',{hasText:'Place'}).click();await w(1000);
  await ok('signed again (second time)',!!((await sig())['1st AD']||{}).img);
  await ok('no page errors, no sideways scroll',!errs.length&&!(await side()));
};
