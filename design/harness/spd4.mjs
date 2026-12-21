import fs from 'fs';
export default async function(page,ok,shot,errs){
 const cdp=await page.context().newCDPSession(page);
 await page.evaluate(()=>{window.print=()=>{window.__p=performance.now()};const ob=GrovePrint.busy;const mo=new MutationObserver(()=>{const b=document.getElementById('prBusy');if(b&&!b.hidden&&!window.__b)window.__b=performance.now()});mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']})});
 const go=async(t,p)=>{await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});await page.evaluate(([t,p])=>GroveShell.tool(t,p),[t,p]);await page.waitForTimeout(2500)};
 const T=async(n,js,prof)=>{try{await cdp.send('Emulation.setCPUThrottlingRate',{rate:+(process.env.RATE||6)});if(prof){await cdp.send('Profiler.enable');await cdp.send('Profiler.start')}
   await page.evaluate(js=>{window.__p=0;window.__b=0;window.__e='';window.__t0=performance.now();try{const r=eval(js);if(r&&r.catch)r.catch(e=>window.__e=String(e))}catch(e){window.__e=String(e)}},js);
   await page.waitForFunction(()=>window.__p||window.__e,null,{timeout:150000});let top='';
   if(prof){const {profile:P}=await cdp.send('Profiler.stop');const self={},dt=P.timeDeltas,ix=Object.fromEntries(P.nodes.map(n=>[n.id,n]));P.samples.forEach((s,i)=>{const n=ix[s].callFrame;const k=n.functionName+' '+n.url.split('/').pop()+':'+n.lineNumber;self[k]=(self[k]||0)+dt[i]/1000});top='\n    '+Object.entries(self).sort((a,b)=>b[1]-a[1]).slice(0,7).map(([k,v])=>Math.round(v)+'ms '+k).join('\n    ')}
   const q=await page.evaluate(()=>({ms:Math.round(window.__p-window.__t0),b:window.__b?Math.round(window.__b-window.__t0):'never',e:window.__e.slice(0,90),n:(document.getElementById('prbody')||{children:[]}).children.length}));
   const t=Date.now();const b=await page.pdf({preferCSSPageSize:true,printBackground:true,timeout:180000});
   console.log(`${n}: bar shows ${q.b} · ready ${q.ms} · PDF ${Date.now()-t} ms · ${q.n} pages ${q.e}${top}`)}catch(e){console.log(n,'ERR',String(e).slice(0,160))}
   const t1=await page.evaluate(async()=>{const a=performance.now();window.dispatchEvent(new Event('afterprint'));await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));return Math.round(performance.now()-a)});if(t1>300)console.log('    after printing: '+t1+' ms');await page.waitForTimeout(400)};
 await go('needs');await T('Set Needs','GroveNeeds.printDay()',1);
 await go('call');await T('Call sheet, Master',"GroveSheets.print(4,['_master'],'x')",1);await T('Call sheets, everyone',"GroveSheets.print(4,'all','x')",1);
 await go('dpr');await T('DPR','GroveDPR.print()',1);
 await go('onset');await T('On-Set packet','GroveOnset.printPacket()',1);
 await go('sched','Print & Reports');await T('Stripboard',"prQuick('strip',{})",1);
 await go('budget');await page.evaluate(()=>{const o=GroveBBPrint;try{o.preset(Object.keys({})[0])}catch(e){}});await T('Budget',"GroveBBPrint.go()",1);
}
