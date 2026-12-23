import fs from 'fs';
export default async function(page,ok,shot,errs){
 const out=process.argv[2];
 await page.evaluate(()=>{window.__P=[];window.print=()=>{};GrovePrint.print=async g=>{const s=(g||(()=>{const p=prPages();return {h:p.h,sel:p.sel,opt:{bw:false}}}))();window.__P.push(s);return}});
 const go=async(tool,pg)=>{await page.evaluate(([t,p])=>GroveShell.tool(t,p),[tool,pg]);await page.waitForTimeout(1500)};
 const cap=async(name,js)=>{try{const n0=await page.evaluate(()=>window.__P.length);const r=await page.evaluate(js);await page.waitForTimeout(500);
   const s=await page.evaluate(n=>window.__P.length>n?{h:window.__P.at(-1).h,file:window.__P.at(-1).file}:null,n0);
   if(!s||!s.h){console.log('none',name);return}
   fs.writeFileSync(`${out}/${name}.html`,s.h);
   const N=await page.evaluate(async()=>{const s=window.__P.at(-1);const ps=await GrovePrint.build(s.h,s.opt||{});let d=document.getElementById('__v');if(d)d.remove();d=document.createElement('div');d.id='__v';d.style.cssText='position:fixed;inset:0;z-index:99999;background:#999;overflow:auto;display:flex;gap:12px;flex-wrap:wrap;padding:10px;align-items:flex-start';ps.slice(0,2).forEach(p=>d.appendChild(p));document.body.appendChild(d);document.getElementById('prMeasure').innerHTML='';return ps.length});
   await page.waitForTimeout(400);await page.screenshot({path:`${out}/${name}.png`});await page.evaluate(()=>document.getElementById('__v').remove());console.log('ok',name,N,s.file)}catch(e){console.log('ERR',name,String(e).slice(0,200))}};
 const tools=await page.evaluate(()=>{try{return GroveData.TOOLS?GroveData.TOOLS.map(t=>t.id):Object.keys(window).filter(k=>/^Grove/.test(k))}catch(e){return String(e)}});console.log(JSON.stringify(tools));
 await go('needs');await cap('needs','GroveNeeds.day&&GroveNeeds.printDay()');
 await go('people','Contact List');await cap('contact','GrovePeople.printCL()');
 await go('clear');await cap('clearlog','GroveClear.printLog()');await cap('pitch',"GrovePlace.print('pitch')");await cap('obl',"GrovePlace.print('obl')");
 await go('rights');await cap('chain',"GroveRights.print('sum')");await cap('idx',"GroveRights.print('idx')");
 await go('deliv');await cap('pw',"GroveDeliv.print('pw')");await cap('as',"GroveDeliv.print('as')");await cap('pk',"GroveDeliv.print('pk')");
 await go('fest');for(const k of ['plan','rs','subs','path'])await cap('fest-'+k,`GroveFest.print('${k}')`);
 await go('hat');await cap('brief','GroveHat.print()');
 await go('postsch');for(const k of ['cal','turn','drives','adr','vfx'])await cap('post-'+k,`GrovePost.print('${k}')`);
 await go('wrap');await cap('wrap-close','GroveWrap.printClose()');await cap('wrap-cast','GroveWrap.printCast()');await cap('wrap-time','GroveWrap.printTime()');
 await go('sb','Print');await cap('sb','GrovePrint.print(GroveSB._src)');
 await go('timeline','Print');await cap('tl','GrovePrint.print(GroveTL._src)');
 await go('seq','Printouts');await cap('seq','GrovePrint.print(sqPrSrc)');
 await go('sched','Print & Reports');for(const k of ['cal','bd','cast','els','sum'])await cap('sch-'+k,`prQuick('${k}',{})`);
 await go('call','Travel');await cap('driver','GroveTravel.print()');await cap('move','GroveTravel.printMove()');
}
