import fs from 'fs';
export default async function(page,ok,shot,errs){
 const out=process.argv[2];
 await page.evaluate(()=>{window.__P=[];window.print=()=>{};GrovePrint.print=async g=>{const s=(g||(()=>{const p=prPages();return {h:p.h,sel:p.sel,opt:{bw:false}}}))();window.__P.push(s);return}});
 const go=async(t,p)=>{await page.evaluate(([t,p])=>GroveShell.tool(t,p),[t,p]);await page.waitForTimeout(1500)};
 const save=async(n,js)=>{try{const h=await page.evaluate(js);if(h)fs.writeFileSync(`${out}/${n}.html`,h);console.log(n,(h||'').length)}catch(e){console.log('ERR',n,String(e).slice(0,250))}};
 await go('needs','To Do');await page.evaluate(()=>{GroveNeeds.todoBy('date')});await page.waitForTimeout(500);await save('todo',"document.querySelector('#main').innerHTML");
 await go('needs','Returns');await save('returns',"document.querySelector('#main').innerHTML");
 await go('tl','Print');await save('tl',"GroveTL._src().h");await page.screenshot({path:out+'/tl-page.png'});
 await go('sb','Print');
 await go('people','Casting');
 await page.evaluate(()=>{window.__L=null;const o=GroveLook.open;GroveLook.open=(items,on,f)=>{window.__L=items;o(items,on,f)};GroveCast.print()});await page.waitForTimeout(600);
 await save('cast-items',"JSON.stringify(window.__L.map(i=>[i.k,i.l,(()=>{try{return i.fn('#bd5103')}catch(e){return String(e)}})()]))");
 await page.evaluate(()=>closeModal());
 await go('loc','Scouting');await page.evaluate(()=>{window.__L=null;GroveScout.print()});await page.waitForTimeout(600);
 await save('scout-items',"JSON.stringify(window.__L.map(i=>[i.k,i.l,(()=>{try{return i.fn('#bd5103')}catch(e){return String(e)}})()]))");
 await page.evaluate(()=>closeModal());
 await go('seq','Printouts');for(const k of ['lp','tot'])await save('seq-'+k,`(()=>{SEQ.pr.sel=['${k}'];return sqPrSrc().h})()`);
 await go('people','Contact List');await save('ppl',"document.querySelector('#main').innerText.slice(0,200)");
}
