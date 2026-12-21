export default async function(page,ok,shot,errs){
 await page.evaluate(()=>{window.__T=[];const P=GrovePrint;const ob=P.build;window.__w=0;
  window.print=()=>{window.__T.push(['print()',performance.now()])};
  window.__time=async(n,f)=>{window.__T=[];const t0=performance.now();let e='';try{await f()}catch(x){e=String(x).slice(0,80)}
    const lim=performance.now()+60000;while(!window.__T.length&&performance.now()<lim&&!e)await new Promise(r=>setTimeout(r,20));
    const d=window.__T.length?window.__T[0][1]-t0:null;const pg=(document.getElementById('prbody')||{children:[]}).children.length;window.dispatchEvent(new Event('afterprint'));return `${n}: ${d==null?'NO PRINT':Math.round(d)+' ms'} · ${pg} pages ${e}`}});
 const go=async(t,p)=>{await page.evaluate(([t,p])=>GroveShell.tool(t,p),[t,p]);await page.waitForTimeout(2500)};
 const T=async(n,js)=>{const r=await page.evaluate(([n,js])=>window.__time(n,()=>eval(js)),[n,js]);console.log(r);await page.waitForTimeout(600)};
 await go('needs');await T('Set Needs','GroveNeeds.printDay()');await T('Set Needs again','GroveNeeds.printDay()');
 await go('people','Contact List');await T('Contact List','GrovePeople.printCL()');
 await go('wrap');await T('Close-Out','GroveWrap.printClose()');await T('Time Record','GroveWrap.printTime()');
 await go('hat');await T('Brief','GroveHat.print()');
 await go('tl','Print');await T('Timeline','GrovePrint.print(GroveTL._src)');
 await go('seq','Printouts');await T('Shotlist Sequence','GrovePrint.print(sqPrSrc)');
 await page.evaluate(()=>{SEQ.pr.sel=['days','lined','lp','tot'];render()});await page.waitForTimeout(2500);await T('Sequencer all four','GrovePrint.print(sqPrSrc)');
 await go('sched','Print & Reports');for(const k of ['strip','ds','dood','bd'])await T('Schedule '+k,`prQuick('${k}',{})`);
 await page.evaluate(()=>{prCfg().sel=['strip','sum','ds','dood','cal','bd','cast','els'];render()});await page.waitForTimeout(4000);await T('Schedule all eight','GrovePrint.print()');
 console.log(await page.evaluate(()=>Object.entries({call:window.GroveSheets,onset:window.GroveOnset,dpr:window.GroveDPR,wbook:window.GroveWBook,bbp:window.GroveBBP,sides:window.GroveSides}).map(([k,o])=>k+': '+(o?Object.keys(o).filter(x=>/print|pack|go|book|pdf/i.test(x)).join(','):'none')).join('\n')));
}
