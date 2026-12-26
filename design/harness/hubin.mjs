// Stage B (4): GS26, the account answering "nobody" for a moment · a shot day's recorded wrap on its card · Sign Out shows Sign In at once.
// CLOCK=12 STEPS=./hubin.mjs node jb.mjs out
export default async function(page,ok,shot,errs){const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
 await page.mouse.click(3,400);
 await ev(()=>{GroveDPR.open(1)});await w(1800);await ev(()=>{const h=GroveShell.handle();const d=JSON.parse(JSON.stringify(h.get('dpr~1').d));d.t=Object.assign({},d.t,{wrap:855});h.put('dpr~1',{t:'dpr',ar:'dpr',w:['dpr'],d})});await w(500);
 const open=async p=>{await p.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&!GroveShell.landing(),null,{timeout:40000});await p.waitForTimeout(1200)};
 await ev(()=>GroveShell.stage('phys'));await w(1300);const c=await ev(()=>document.querySelector('button.sp-d[data-day="1"]').innerText);ok('HB5 a shot day’s card says when it wrapped',/Wrapped 2:15 PM/.test(c)&&/DPR Started/.test(c)&&!/Call Sheet/.test(c));await shot('wrapped');
 // the login screen, watched on every frame
 const WATCH=()=>{window.__s=[];const t=()=>{const r=(g=>g&&!g.hidden?g:null)(document.getElementById('gLogin'));if(r)window.__s.push(r.classList.contains('gl-wait')?'black':'signin');requestAnimationFrame(t)};document.addEventListener('DOMContentLoaded',t)};
 const nobody=ms=>{window.__ms=ms;const iv=setInterval(()=>{if(window.CFAccount&&!CFAccount.__w){const o=CFAccount.onChange.bind(CFAccount);CFAccount.__w=1;CFAccount.onChange=async cb=>{cb(null);setTimeout(()=>o(cb),ms)}}},1)};
 await page.addInitScript(WATCH);await page.addInitScript(nobody,700);
 await page.reload();await open(page);const s=await ev(()=>[...new Set(window.__s)]);ok('GS26 “nobody” for a moment: black, never Sign In, and the page it was on',s.includes('black')&&!s.includes('signin')&&await ev(()=>GroveShell.view()==='stage'));if(s.includes('signin'))console.log('##',s);
 // and once more, inside the site
 await ev(()=>{window.__s=[]});await page.reload();await open(page);ok('GS26 again',!(await ev(()=>window.__s.includes('signin'))));
 // signing out on purpose
 await ev(()=>{window.__s=[];window.__t=performance.now();return GroveShell.signOut()});await page.waitForFunction(()=>window.__s.includes('signin'),null,{timeout:8000});ok('Sign Out shows Sign In straight away',await ev(()=>performance.now()-window.__t<1400));await shot('out');
 await page.reload();await page.waitForFunction(()=>window.__s.includes('signin'),null,{timeout:8000});ok('signed out: Sign In on the next open too',true);
}
