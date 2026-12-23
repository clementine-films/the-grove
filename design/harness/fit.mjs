// fit.mjs: every page of every tool: what scrolls sideways, what the header and menu take. SHOT=1 keeps pictures. ONLY=onset,dpr
import fs from 'fs';
export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);const out=[];
 const nyu=process.env.NYU;
 if(process.env.BLANK){await ev(async nyu=>{const id=await GroveData.create({title:nyu?'NYU Test':'Blank Test',settings:nyu?{school:'NYU'}:{}});await GroveShell.open(id)},nyu);await page.waitForFunction(()=>GroveShell.handle(),null,{timeout:30000});await w(2500)}
 const measure=()=>ev(()=>{const W=innerWidth,H=innerHeight;const vis=e=>{const r=e.getBoundingClientRect();const c=getComputedStyle(e);return r.width>2&&r.height>2&&c.visibility!=='hidden'&&c.display!=='none'};
   const nm=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/).slice(0,3).join('.'):'');
   const R={doc:document.documentElement.scrollWidth-W,scroll:[],off:[]};
   for(const e of document.querySelectorAll('body *')){if(e.closest('svg')||!vis(e))continue;const c=getComputedStyle(e);
     if(/auto|scroll/.test(c.overflowX)&&e.scrollWidth>e.clientWidth+2)R.scroll.push(nm(e)+' '+e.scrollWidth+'>'+e.clientWidth);
     const r=e.getBoundingClientRect();if(r.right>W+3&&r.left<W&&!e.closest('[data-seen]')){let p=e.parentElement,cl=false;while(p&&p!==document.body){if(/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)){cl=true;break}p=p.parentElement}if(!cl&&R.off.length<3)R.off.push(nm(e)+' +'+Math.round(r.right-W))}}
   const m=document.querySelector('#main');const h=m&&m.querySelector('h1');const side=document.querySelector('#side');
   R.top=h&&vis(h)?Math.round(h.getBoundingClientRect().top+scrollY):null;R.side=side&&vis(side)?Math.round(side.getBoundingClientRect().width)+'x'+Math.round(side.getBoundingClientRect().height):'';
   R.main=m?Math.round(m.getBoundingClientRect().left)+'+'+Math.round(m.getBoundingClientRect().width):'';R.h=document.documentElement.scrollHeight;return R});
 const tools=await ev(()=>GroveData.TOOLS.filter(t=>t.live!==false&&!t.part).map(t=>t.id));const only=(process.env.ONLY||'').split(',').filter(Boolean);
 for(const t of tools){if(only.length&&!only.includes(t))continue;
   try{await ev(t=>GroveShell.tool(t),t);await w(1800)}catch(e){console.log('cant',t,String(e).slice(0,100));continue}
   const ps=await ev(()=>[...new Set([...document.querySelectorAll('#side .nav[data-p],#side [data-p]')].map(b=>b.dataset.p))]);
   for(const p of (ps.length?ps:[''])){if(p)await ev(p=>go(p),p);await w(p?900:300);const m=await measure();
     console.log(`${t} | ${p} | doc ${m.doc} top ${m.top} side ${m.side} main ${m.main}${m.scroll.length?' | SCROLL '+m.scroll.slice(0,5).join(' ; '):''}${m.off.length?' | OFF '+m.off.join(' ; '):''}`);
     if(process.env.SHOT)await shot(t+'-'+(p||'main').replace(/[^\w]+/g,'_'))}}
 console.log('errors',errs.length)};
