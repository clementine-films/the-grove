// every print's pages before and after a change to the print code: same count, same text on each page (OUT = folder; run once per PORT)
import fs from 'fs';
export default async function(page,ok,shot,errs){const out=process.argv[2];const R={};
 await page.evaluate(()=>{window.print=()=>{window.__P=[...document.querySelectorAll('#prbody>.pgx')].map(p=>{const q=p.cloneNode(true);q.querySelectorAll('style').forEach(s=>s.remove());return q.textContent.replace(/\s+/g,' ').trim()});window.__done=1}});
 const go=async(t,p)=>{await page.evaluate(([t,p])=>GroveShell.tool(t,p),[t,p]);await page.waitForTimeout(1800)};
 const T=async(n,js)=>{await page.evaluate(js=>{window.__done=0;window.__P=null;window.__t0=performance.now();window.__err='';try{const r=eval(js);if(r&&r.catch)r.catch(e=>window.__err=String(e))}catch(e){window.__err=String(e)}},js);
  try{await page.waitForFunction(()=>window.__done||window.__err,null,{timeout:60000})}catch(e){console.log(n,'TIMEOUT');return}
  const e=await page.evaluate(()=>window.__err);if(e){console.log(n,'ERR',e.slice(0,140));return}R[n]=await page.evaluate(()=>window.__P);
  if(process.env.SHOTS&&process.env.SHOTS.split(',').includes(n)){await page.emulateMedia({media:'print'});const b=await page.pdf({preferCSSPageSize:true,printBackground:true});fs.writeFileSync(`${out}/${n}.pdf`,b);await page.emulateMedia({media:null})}
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await page.waitForTimeout(450)};
 const bw=v=>page.evaluate(v=>{const w=wmCfgB();w.bw=v;wmSave(w)},v);
 for(const [f,v] of (process.env.BWONLY?[['bw-',true]]:[['',false],['bw-',true]])){await bw(v);
 await go('needs');await T(f+'needs','GroveNeeds.printDay()');await go('people','Contact List');await T(f+'contact','GrovePeople.printCL()');
 await go('clear');await T(f+'clear','GroveClear.printLog()');await go('rights');await T(f+'rights',"GroveRights.print('idx')");
 await go('wrap');await T(f+'close','GroveWrap.printClose()');await T(f+'time','GroveWrap.printTime()');await T(f+'wbook','GroveWBook.pdf()');
 await go('hat');await T(f+'brief','GroveHat.print()');await go('postsch');await T(f+'turn',"GrovePost.print('turn')");
 await go('tl','Print');await T(f+'timeline','GrovePrint.print(GroveTL._src)');
 await go('seq','Printouts');await page.evaluate(()=>{SEQ.pr.sel=['days','lined','lp','tot']});await T(f+'seq','GrovePrint.print(sqPrSrc)');
 await go('sched','Print & Reports');for(const k of ['strip','sum','ds','dood','cal','bd','cast','els'])await T(f+'sch-'+k,`prQuick('${k}',{})`);
 await go('call');await T(f+'master',"GroveSheets.print(4,['_master'],'x')");await T(f+'sheets',"GroveSheets.print(4,'all','x')");
 await go('dpr');await T(f+'dpr','GroveDPR.print()');await go('onset');await T(f+'packet','GroveOnset.printPacket()');await T(f+'binder','GroveOnset.binder()');await T(f+'sides','GroveSides.print()');
 await go('budget');for(const q of ['Topsheet','Detail'])await page.evaluate(()=>{});await T(f+'budget','GroveBBPrint.go()')}
 await bw(false);fs.writeFileSync(out+'/pages.json',JSON.stringify(R));console.log(Object.entries(R).map(([k,v])=>k+':'+v.length).join(' '))}
