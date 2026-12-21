export default async function(page,ok,shot,errs){
 await page.evaluate(()=>{window.print=()=>{window.__p=performance.now()}});
 const go=async(t,p)=>{await page.evaluate(([t,p])=>GroveShell.tool(t,p),[t,p]);await page.waitForTimeout(2500)};
 const T=async(n,js,after)=>{try{await page.evaluate(js=>{window.__p=0;window.__t0=performance.now();window.__e='';try{const r=eval(js);if(r&&r.catch)r.catch(e=>window.__e=String(e))}catch(e){window.__e=String(e)}},js);
   await page.waitForFunction(()=>window.__p||window.__e,null,{timeout:70000});const q=await page.evaluate(()=>({ms:Math.round(window.__p-window.__t0),e:window.__e.slice(0,90),n:(document.getElementById('prbody')||{children:[]}).children.length,dom:document.querySelectorAll('*').length,img:(document.querySelectorAll('#prbody img')).length}));
   const t=Date.now();const b=await page.pdf({preferCSSPageSize:true,printBackground:true,timeout:180000});console.log(`${n}: ready ${q.ms} ms · Chrome PDF ${Date.now()-t} ms · ${(b.length/1e6).toFixed(1)} MB · ${q.n} pages · ${q.img} img · ${q.dom} nodes ${q.e}`)}catch(e){console.log(n,'ERR',String(e).slice(0,120))}
   await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await page.waitForTimeout(500)};
 console.log(await page.evaluate(()=>JSON.stringify(wmCfgB())));
 await go('seq','Printouts');await page.evaluate(()=>{SEQ.pr.sel=['days','lined','lp','tot']});await T('Sequencer all four','GrovePrint.print(sqPrSrc)');
 await go('call');await T('Call Sheets','GroveSheets.print()');
 await go('dpr');await T('DPR','GroveDPR.print()');
 await go('onset');await T('On-Set packet','GroveOnset.printPacket()');
 await go('budget');console.log(await page.evaluate(()=>Object.keys(window).filter(k=>/BB|Budget|WBook|Wbook|PBook/i.test(k)&&window[k]&&typeof window[k]==='object').map(k=>k+':'+Object.keys(window[k]).filter(x=>/print|go$|pdf|book|zip/i.test(x)).join(',')).join(' | ')));
 await page.evaluate(()=>{const w=wmCfgB();w.bw=true;wmSave(w)});
 await go('call');await T('Call Sheets B&W','GroveSheets.print()');await go('onset');await T('On-Set packet B&W','GroveOnset.printPacket()');
 await page.evaluate(()=>{const w=wmCfgB();w.bw=false;wmSave(w)});
 await go('budget','Print & Reports');await page.waitForTimeout(1500);console.log('budget page',await page.evaluate(()=>document.querySelector('#main').innerText.replace(/\n/g,' | ').slice(0,500)));
 await T('Budget print',"[...document.querySelectorAll('.bbpr .bb-btn.o')][0].click()");
 await go('wrap');await page.waitForTimeout(500);console.log(await page.evaluate(()=>Object.keys(window).filter(k=>/Book/i.test(k)).join(',')));
 await T('Wrap Book',"(window.GroveWBook||window.GroveWrapBook||window.GroveWbook).pdf()");
}
