// a change sent but not answered when the page is refreshed is kept (Dec 24): refreshed at 8 different moments after typing
export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
 for(const ms of [0,300,650,690,705,720,760,900,920,1200]){await ev(async()=>{GroveShell.tool('budget');await GroveShell.handle().sensLoad('money')});await w(1500);await page.keyboard.press('Shift');await page.mouse.click(700,3);await w(200);
  await ev(ms=>{const h=GroveShell.handle();const f=JSON.parse(JSON.stringify(h.sens('bbf')||{}));f.qa=ms+1;h.sensPut('bbf','money',f);h.put('qa~1',{t:'qa',ar:'sched',w:['sched'],d:{v:ms+1}})},ms);await w(ms);
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&window.GroveBB,null,{timeout:60000});await w(2500);
  const r=await ev(async()=>{const h=GroveShell.handle();await h.sensLoad('money');return [(h.sens('bbf')||{}).qa,(h.get('qa~1')||{d:{}}).d.v]});ok(`refreshed ${ms} ms after: money ${r[0]}, record ${r[1]}`,r[0]===ms+1&&r[1]===ms+1)}
 // an old note never undoes something newer
 await ev(async()=>{const h=GroveShell.handle();const set=v=>{const f=JSON.parse(JSON.stringify(h.sens('bbf')||{}));f.qa=v;h.sensPut('bbf','money',f)};set(500);Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'});document.dispatchEvent(new Event('visibilitychange'));delete document.visibilityState;await new Promise(r=>setTimeout(r,2500));set(501);await new Promise(r=>setTimeout(r,3000))});
 await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await w(3000);ok('a note from the background never undoes a newer change',await ev(async()=>{const h=GroveShell.handle();await h.sensLoad('money');return h.sens('bbf').qa})===501);
 ok('no page errors '+errs.slice(0,2),!errs.length)}
