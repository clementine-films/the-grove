// Her answer (Dec 21, 3:50 AM; Shoot Day 57): Producer Hat reads the Day Tracker. On Status, a day the tracker is running shows its
// shots done and how far behind / ahead it is, in the Schedule & Shots row; the cell's panel says the same.
// Run: STEPS=./hattrk.mjs node jb.mjs out   (W=1280 HH=800 · phone W=390 HH=844)
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const side=()=>ev(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  await ev(()=>GroveShell.tool('live','Today'));await w(2500);
  // the day is under way: the first two shots done (as the 1st AD taps Done)
  await ev(()=>{const k=document.querySelector('.lv-day')?+document.querySelector('.lv-day').value:4;for(let i=0;i<2;i++){const M=GroveLive.model(k);const r=M.rows.find(r=>!r.ban&&r.state!=='done'&&r.state!=='gone');if(r)GroveLive.done(+k,r.k)}});await w(2000);
  const d=await ev(()=>Object.keys(DAYS).find(k=>window.GroveLive&&GroveLive.has(k)&&(()=>{const M=GroveLive.model(k);return M&&(M.done||M.cur)})()));
  await ok('the sample has a day the Day Tracker is running: Day '+d,!!d);
  const M=await ev(d=>{const M=GroveLive.model(d);return {done:M.done,count:M.count,behind:M.behind}},d);
  const sq=async()=>{await ev(()=>GroveShell.tool('hat'));await w(1800);await ev(()=>go('The Squeeze'));await w(1200);await page.locator('[data-a="tab"][data-k="s"]').click();await w(700);
    if(await page.locator('[data-a="gm"][data-k="days"]').count()){await page.locator('[data-a="gm"][data-k="days"]').click();await w(700)}};
  await sq();
  const cellTxt=()=>ev(d=>{const ai=[...document.querySelectorAll('.zrg .rh')].findIndex(x=>/Schedule & Shots/.test(x.textContent));const c=document.querySelector(`.zcell[data-id$=":${ai}:${d}"]`);return c?c.textContent:''},d);
  let t=await cellTxt();const want=`${M.done} of ${M.count} shot`;
  await ok(`Status › Schedule & Shots on Day ${d} reads the tracker: “${t}” (tracker: ${M.done}/${M.count}, ${M.behind} min)`,t.includes(want)&&(M.behind>=5?/behind/.test(t):/ahead|On time/.test(t)));
  await shot('hattrk-status');
  const sel=await ev(d=>{const ai=[...document.querySelectorAll('.zrg .rh')].findIndex(x=>/Schedule & Shots/.test(x.textContent));return `.zcell[data-id$=":${ai}:${d}"]`},d);
  for(const r of [1,2]){await page.locator(sel).click();await w(700);await ok('the cell opens its panel with the same line '+r,await ev(w=>!!document.querySelector('.zpan')&&document.querySelector('.zpan').textContent.includes(w),want));await shot('hattrk-panel');const x=page.locator('.zpan .x');if(await x.count()){await x.click();await w(400)}}
  // the tracker moves on: one more shot done → the cell follows
  await ev(d=>{const M=GroveLive.model(d);const r=M.rows.find(r=>!r.ban&&r.state!=='done'&&r.state!=='gone');if(r)GroveLive.done(+d,r.k)},d);await w(1500);
  const M2=await ev(d=>{const M=GroveLive.model(d);return {done:M.done,count:M.count}},d);
  await sq();t=await cellTxt();await ok(`after another shot is marked done, the cell follows (${M2.done} of ${M2.count}): “${t}”`,t.includes(`${M2.done} of ${M2.count} shot`)&&M2.done===M.done+1);
  await ev(()=>GroveShell.tool('people'));await w(1000);await sq();await ok('leave and come back: still there',(await cellTxt()).includes(`${M2.done} of`));
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await w(5000);await sq();await ok('refresh: still there',(await cellTxt()).includes(`of ${M2.count} shot`));
  await ok('no page errors, no sideways scroll',!errs.length&&!(await side()));
};
