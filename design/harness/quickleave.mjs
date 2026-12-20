// a change made just before switching tools is saved, not held back as something the opening page worked out
export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
 await ev(()=>GroveShell.tool('seq','Equipment'));await w(1200);await ev(()=>{SEQ.gear.items.qq={dept:'Sound',name:'Boom pole',q:1,days:{},src:'hand'};render()});await w(3500);
 let n=2;for(const [t,ms] of [['onset',0],['needs',150],['call',300],['sched',400]]){n++;await ev(()=>GroveShell.tool('seq','Equipment'));await w(3000);const c=page.locator('[id="eqc_qq_q"]');await c.click();await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type(String(n));await page.keyboard.press('Tab');await w(ms);await ev(t=>GroveShell.tool(t),t);await w(2500);
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&typeof SEQ!=='undefined',null,{timeout:60000});await w(4000);ok(`left for ${t} after ${ms} ms: kept after a refresh`,await ev(()=>GroveShell.handle().get('gear').d.items.qq.q)===n)}
 ok('no page errors',!errs.length)}
