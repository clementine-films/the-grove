export default async function(page,ok,shot,errs){
 await page.evaluate(()=>{window.print=()=>{window.__p=performance.now()}});
 const go=async(t,p)=>{await page.evaluate(([t,p])=>GroveShell.tool(t,p),[t,p]);await page.waitForTimeout(2500)};
 const T=async(n,js,after)=>{try{await page.evaluate(js=>{window.__p=0;window.__t0=performance.now();window.__e='';try{const r=eval(js);if(r&&r.catch)r.catch(e=>window.__e=String(e))}catch(e){window.__e=String(e)}},js);
   await page.waitForFunction(()=>window.__p||window.__e,null,{timeout:70000});const q=await page.evaluate(()=>({ms:Math.round(window.__p-window.__t0),e:window.__e.slice(0,90),n:(document.getElementById('prbody')||{children:[]}).children.length,dom:document.querySelectorAll('*').length,img:(document.querySelectorAll('#prbody img')).length}));
   const t=Date.now();const b=await page.pdf({preferCSSPageSize:true,printBackground:true,timeout:180000});console.log(`${n}: ready ${q.ms} ms · Chrome PDF ${Date.now()-t} ms · ${(b.length/1e6).toFixed(1)} MB · ${q.n} pages · ${q.img} img · ${q.dom} nodes ${q.e}`)}catch(e){console.log(n,'ERR',String(e).slice(0,120))}
   await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await page.waitForTimeout(500)};
 console.log(await page.evaluate(()=>JSON.stringify(wmCfgB())));
 await go('needs');await T('Set Needs','GroveNeeds.printDay()');
 await go('people','Contact List');await T('Contact List','GrovePeople.printCL()');
 await go('sched','Print & Reports');await T('Stripboard',"prQuick('strip',{})");await T('Breakdown Sheets',"prQuick('bd',{})");
 await page.evaluate(()=>{const w=wmCfgB();w.seal='pages';wmSave(w)});await T('Stripboard, light seal on every page',"prQuick('strip',{})");
 await page.evaluate(()=>{const w=wmCfgB();w.bw=true;wmSave(w)});await T('Stripboard, seal + B&W',"prQuick('strip',{})");
 await page.evaluate(()=>{const w=wmCfgB();w.seal='off';wmSave(w)});await T('Stripboard, B&W only',"prQuick('strip',{})");
 await page.evaluate(()=>{const w=wmCfgB();w.bw=false;wmSave(w)});
 await page.evaluate(()=>{SEQ.pr.sel=['days','lined','lp','tot']});await go('seq','Printouts');await T('Sequencer all four','GrovePrint.print(sqPrSrc)');
 await go('call');await T('Call Sheets','GroveSheets.print()');
 await go('dpr');await T('DPR','GroveDPR.print()');
 await go('onset');await T('On-Set packet','GroveOnset.printPacket()');
 await go('budget');console.log(await page.evaluate(()=>Object.keys(window).filter(k=>/BB|Budget|WBook|Wbook|PBook/i.test(k)&&window[k]&&typeof window[k]==='object').map(k=>k+':'+Object.keys(window[k]).filter(x=>/print|go$|pdf|book|zip/i.test(x)).join(',')).join(' | ')));
}
