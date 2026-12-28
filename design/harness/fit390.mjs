// What runs past the edge of the screen, and what a side panel hides. For every Stage C screen (Dec 28).
//   import {edge,hidden} from './fit390.mjs'
// edge(page): on what is open now, {past: things past the edge with no box of their own to slide in, slide: boxes that slide
// sideways with nothing to say so, small: text under 11 px, wide: the page itself is wider than the screen}
export const edge=(page,root='#main')=>page.evaluate(root=>{const R=[document.querySelector(root),document.getElementById('pp'),...document.querySelectorAll('#sunov,.modal,.gz-menu')].filter(x=>x&&x.getClientRects().length),W=innerWidth,past={},slide={},small={};
  const vis=x=>x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden'&&!x.closest('.sk-sr,.prpage,.prpages,.lyscope,[aria-hidden=true],.sky');
  for(const M of R)for(const x of M.querySelectorAll('*')){if(!vis(x)||x.classList.contains('sk-sr'))continue;const r=x.getBoundingClientRect();if(r.width<2||r.height<2)continue;const nm=(x.tagName+'.'+String(x.className.baseVal??x.className).split(' ')[0]).slice(0,40);
    if(r.right>W+1.5||r.left<-1.5){let b=null;for(let p=x.parentElement;p&&p!==document.body;p=p.parentElement){const o=getComputedStyle(p).overflowX;if(p!==M&&/auto|scroll|hidden|clip/.test(o)&&p.scrollWidth>p.clientWidth+1){b=p;break}}
      if(!b)past[nm]=Math.round(r.right);else if(/auto|scroll/.test(getComputedStyle(b).overflowX)&&!b.matches('.sk-wide,.more,.gz-tabs,.sk-et,.prpages')&&!b.closest('.sk-wide'))slide[(b.tagName+'.'+String(b.className).split(' ')[0])]=b.scrollWidth+'/'+b.clientWidth}
    if([...x.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())){const f=parseFloat(getComputedStyle(x).fontSize);if(f&&f<10.9&&!x.closest('.sk-gi,svg'))small[nm]=f}}
  return {past,slide,small,wide:Math.max(document.documentElement.scrollWidth-W,0)+Math.max(...R.map(m=>m.scrollWidth-m.clientWidth),0)}},root);
// what an open side panel hides: anything in the page that lies under it, or that the page had to slide to show
export const hidden=page=>page.evaluate(()=>{const P=document.querySelector('.panel.open');if(!P||!P.getClientRects().length)return {panel:0};const L=P.getBoundingClientRect().left,m=document.getElementById('main'),u={};
  for(const x of m.querySelectorAll('td,th,button,input,select,h1,h3')){if(!x.getClientRects().length||x.closest('.sk-wide,.prpage,.lyscope,.sdscroll,.rgs,.sk-sr'))continue;const r=x.getBoundingClientRect();if(r.width>2&&r.right>L+1)u[x.tagName+'.'+String(x.className).split(' ')[0]]=Math.round(r.right-L)}
  // a table in its own box still has to show every column beside the panel, unless it is a shoot of more than 12 days
  for(const b of m.querySelectorAll('.sk-wide,.sdscroll,.rgs'))if(b.getClientRects().length&&b.scrollWidth>b.clientWidth+1&&(typeof DAYS==='undefined'||Object.keys(DAYS).length<=12))u[String(b.className)]=b.scrollWidth-b.clientWidth;
  return {panel:Math.round(innerWidth-L),under:u,slides:m.scrollWidth-m.clientWidth}});
