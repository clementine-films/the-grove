import fs from 'fs';
export default async(page,ok,shot,errs)=>{
 await page.evaluate(()=>GroveShell.stage('phys'));await page.waitForTimeout(1500);
 const cards=await page.evaluate(()=>[...document.querySelectorAll('.sp-d')].map(c=>c.innerText.replace(/\n+/g,'|')));
 const post=await page.evaluate(()=>{GroveShell.stage('post');return document.querySelector('#gShell main').innerText});
 await page.evaluate(()=>GroveShell.tool('sched'));await page.waitForTimeout(2500);
 const rec=await page.evaluate(()=>{const H=GroveShell.handle();const o={};for(const r of H.all()){(o[r.t]=o[r.t]||[]).push({id:r.id,d:r.d})}
  const c={};for(const k in o)c[k]=o[k].length;
  return {types:c,scenes:(o.scene||[]).map(x=>({k:x.d.k,s:x.d.s})),cast:(o.cast||[]).map(x=>x.d),board:(o.board||[{}])[0].d,el:(o.el||o.elem||[]).slice(0,3),sched:(o.sched||[]).map(x=>Object.keys(x.d||{})),SC:((o.sched||[{d:{}}])[0].d||{}).SC,pp:(o.pp||[]).map(x=>[x.id,x.d.name,x.d.title,x.d.dept]).slice(0,40),loc:(o.loc||[]).map(x=>x.d.k),elg:typeof EL!=='undefined'?Object.values(EL).map(e=>[e.cat||e.c,e.name||e.n,(e.sc||[]).length,Object.keys(e).join()]).slice(0,200):null}});
 await page.evaluate(()=>GroveShell.tool('tl'));await page.waitForTimeout(1500);
 const tl=await page.evaluate(()=>{const f=GroveTL.items||GroveTL._items;return f?f().map(x=>({id:x.id,name:x.name,d:x.d,d2:x.d2,def:x.def,stage:x.stage,imp:x.imp,firm:x.firm,own:x.own,done:x.done,late:x.late,ro:x.ro,src:x.src,win:x.win})):Object.keys(GroveTL)});
 fs.writeFileSync('data-'+process.env.TAG+'.json',JSON.stringify({cards,post,rec,tl},null,1));};
