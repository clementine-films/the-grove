// a second signed-in person on the same production. const max=await second(page,ok,{a,ed,owner})
export async function second(page,o={}){
  const vp=page.viewportSize(),phone=vp.width<=700;const ctx=await page.context().browser().newContext({viewport:vp,serviceWorkers:'block',hasTouch:phone||!!o.touch,isMobile:phone});
  await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});await ctx.route(/tile\.openstreetmap|arcgisonline|nominatim|open-meteo|google\.com/,r=>r.fulfill({status:200,contentType:'text/plain',body:''}));
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e.stack||e)));
  await p.goto(page.url().split('#')[0]);await p.waitForFunction(()=>window.CFAccount);
  const uid=await p.evaluate(async e=>{await CFAccount.create(e,'testtest1','Max Reyes');return CFAccount.user().uid},`max${Date.now()}@example.com`);
  const pid=await page.evaluate(async([uid,o])=>{const h=GroveShell.handle();const all=GroveData.TOOLS.map(t=>t.id);const a=o.a||Object.fromEntries(all.map(t=>[t,'e']));const ed=o.ed||Object.keys(a).filter(k=>a[k]==='e');
    const M=Object.assign({},h.doc.members);M[uid]={n:'Max Reyes',r:o.r||'Director',a,s:o.s||{money:'e',pay:'e',contact:'e'},b:true,ed,ow:[]};const u={members:M,memberIds:[...h.doc.memberIds,uid]};if(o.owner)u.owners=[...h.doc.owners,uid];await h.update(u);return h.id},[uid,o]);
  await p.reload();await p.waitForFunction(()=>window.GroveShell&&window.GroveHome,null,{timeout:30000});await p.waitForTimeout(2000);
  await p.evaluate(id=>GroveShell.open(id),pid);await p.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await p.waitForTimeout(2500);
  return {p,ctx,errs,uid,pid}}
