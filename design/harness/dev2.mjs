// a second device on the same account (or another person's): its own browser storage, the same clock
export async function device(page,o={}){const b=page.context().browser();const vp=o.vp||{width:1440,height:900};const ctx=await b.newContext({viewport:vp,serviceWorkers:'block',hasTouch:vp.width<700,isMobile:vp.width<700});
 const off=await page.evaluate(()=>Date.now())-Date.now();
 await ctx.addInitScript(off=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true};if(Math.abs(off)>5000){const D=Date;const N=function(...a){return new.target?(a.length?new D(...a):new D(D.now()+off)):new D(D.now()+off).toString()};N.prototype=D.prototype;N.now=()=>D.now()+off;N.parse=D.parse;N.UTC=D.UTC;window.Date=N}},off);
 await ctx.route(/tile\.openstreetmap|arcgisonline|nominatim|open-meteo|google\.com|fonts\.googleapis/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
 const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e.stack||e).slice(0,400)));const email=o.email||await page.evaluate(()=>CFAccount.user().email);await p.goto(o.base||page.url().split('#')[0]);await p.waitForFunction(()=>window.CFAccount);
 if(o.create)await p.evaluate(async([e,n])=>{await CFAccount.create(e,'testtest1',n)},[email,o.create]);else await p.evaluate(async e=>{await CFAccount.init();await CFAccount.signIn(e,'testtest1')},email);
 await p.reload();await p.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:60000});await p.waitForTimeout(2500);
 p.open=async id=>{await p.evaluate(id=>GroveShell.open(id),id);await p.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc,null,{timeout:60000});await p.waitForTimeout(3500);await p.mouse.click(5,300)};p.end=()=>ctx.close();return p}
