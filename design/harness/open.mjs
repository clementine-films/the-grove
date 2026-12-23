// open.mjs: every page with every group open: which tables are wider than their page (P23). ONLY=clear
export default async(page)=>{const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
 if(process.env.BLANK){await ev(async nyu=>{const id=await GroveData.create({title:nyu?'NYU Test':'Blank Test',settings:nyu?{school:'NYU'}:{}});await GroveShell.open(id)},process.env.NYU);await page.waitForFunction(()=>GroveShell.handle(),null,{timeout:30000});await w(2500)}
 const only=(process.env.ONLY||'seq,sb,tl,clear,rights,live,dpr,onset,needs,wrap,postsch,credits,deliv,fest').split(',');
 for(const t of only){await ev(t=>GroveShell.tool(t),t);await w(1600);const ps=await ev(()=>[...new Set([...document.querySelectorAll('#side .nav[data-p]')].map(b=>b.dataset.p))]);
  for(const p of ps.length?ps:['']){if(p)await ev(p=>go(p),p);await w(700);await ev(()=>{document.querySelectorAll('#main details:not([open])>summary').forEach(s=>s.click())});await w(700);
   const r=await ev(()=>{const O=[];const m=document.querySelector('#main');for(const e of m.querySelectorAll('*')){if(e.closest('svg'))continue;const c=getComputedStyle(e);if(/auto|scroll/.test(c.overflowX)&&e.scrollWidth>e.clientWidth+1&&e.clientWidth>0)O.push(e.tagName+'.'+String(e.className).slice(0,30)+' '+e.scrollWidth+'>'+e.clientWidth)}
     if(m.scrollWidth>m.clientWidth+1)O.push('MAIN '+m.scrollWidth+'>'+m.clientWidth);
     // cut words: a cell or heading hiding part of its text
     let cut=0,ex='';for(const e of m.querySelectorAll('td,th')){if(e.scrollWidth>e.clientWidth+2&&/hidden|clip/.test(getComputedStyle(e).overflowX)&&e.clientWidth>0){cut++;ex=ex||(e.textContent||'').trim().slice(0,30)}}if(cut)O.push('cut cells '+cut+' "'+ex+'"');return [...new Set(O)]});
   if(r.length)console.log(t,'|',p,'|',r.slice(0,6).join(' ; '))}}}
