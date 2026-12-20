// Dec 18: a save coming back, or a teammate's change, never moves a page. Every page of every tool, scrolled partway.
export default async function(page,ok,shot,errs){const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
 const nav=await ev(()=>{const o=[];for(const t of ['sched','seq','budget','tl','people','loc','clear','call','live','dpr','onset','needs','wrap','post','credits','rights','deliv','fest','sb','hat','music','slate'])try{GroveShell.tool(t);if(GroveBoard.tool()!==t)continue;for(const g of NAV)for(const p of g[1])o.push([t,p])}catch(e){}return o});console.log('pages',nav.length);
 let moved=0,tested=0;
 for(const [t,p] of nav){try{await ev(([t,p])=>GroveShell.tool(t,p),[t,p])}catch(e){console.log('open',t,p,String(e).slice(0,100));continue}await w(700);
  const r=await ev(async()=>{const el=[...document.querySelectorAll('.wrap,.wrap *')].concat(document.scrollingElement).filter(x=>x.scrollHeight>x.clientHeight+80&&x.clientHeight>120&&(x===document.scrollingElement||/(auto|scroll)/.test(getComputedStyle(x).overflowY)));
    for(const x of el)x.scrollTop=Math.round((x.scrollHeight-x.clientHeight)*.6);await new Promise(r=>setTimeout(r,400));
    const name=x=>x===document.scrollingElement?'page':x.id?'#'+x.id:x.tagName+'.'+String(x.className).split(' ')[0];
    const T=el.map(x=>[name(x),x.scrollTop,x.id||'',x]);
    // what is in the middle of the screen, by its words
    const mid=()=>{const e=document.elementFromPoint(innerWidth*.6,innerHeight*.6);return e?[(e.closest('tr,section,li,div')||e).textContent.trim().replace(/\d+:\d\d(:\d\d)?\s?[AP]M/g,'').slice(0,40)/* a clock ticking over isn't a move */,Math.round(e.getBoundingClientRect().top)]:['',0]};
    const a=mid(),tr=[];let on=true;const t0=performance.now();const tick=()=>{if(!on)return;tr.push([Math.round(performance.now()-t0),scrollY,...mid()]);requestAnimationFrame(tick)};
    GroveBoard.refresh();tr.push([0,scrollY,...mid()]);requestAnimationFrame(tick);await new Promise(r=>setTimeout(r,900));on=false;
    const off=tr.filter(x=>x[2]!==a[0]||Math.abs(x[3]-a[1])>1);const end=tr[tr.length-1],slip=T.filter(x=>x[3].isConnected&&Math.abs(x[3].scrollTop-x[1])>1).length;return {n:el.length,a,flash:off.length,bad:slip||(end[2]!==a[0]||Math.abs(end[3]-a[1])>1?1:0),first:off[0],last:tr[tr.length-1],y:scrollY,frames:tr.length}});
  if(r.n)tested++;if(r.bad){moved++;console.log(t,'·',p,JSON.stringify(r).slice(0,420))}}
 console.log('scrollable',tested,'moved',moved);ok('no page moves',!moved);ok('no page errors',!errs.length);if(errs.length)console.log([...new Set(errs)].join('\n').slice(0,900))}
