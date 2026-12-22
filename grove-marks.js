/* The Grove · breakdown marks on script pages (Dec 22). The same circles, boxes, asterisks, underline and V in a diamond that Script Desk
   draws: wrap(t,cat) marks the words, draw(root) puts the shapes around them. A shape is measured in ems, so it holds at every zoom.
   ringSeg is Script Desk's own; keep the two the same. */
(function(){
  'use strict';
  const DIA=q=>`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M10 0L20 10L10 20L0 10Z' fill='${encodeURIComponent(q)}'/%3E%3Cpath d='M6.3 6.6L10 13.6L13.7 6.6' fill='none' stroke='%23fff' stroke-width='2.3'/%3E%3C/svg%3E") center/contain no-repeat`;
  const STAR='url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2010%2010%27%3E%3Cpath%20d=%27M5%200v10M.7%202.5l8.6%205M9.3%202.5L.7%207.5%27%20stroke=%27%23000%27%20stroke-width=%272%27/%3E%3C/svg%3E) center/contain no-repeat';
const RLN=(x0,y0,x1,y1)=>[x0,y0,x0+(x1-x0)/3,y0+(y1-y0)/3,x1-(x1-x0)/3,y1-(y1-y0)/3,x1,y1];
function ringSeg(k,rows,eL,eR,b){const n=rows.length,out=[],wx=k==='b'?.24:.5;rows=rows.map((q,j)=>({l:q.l-(j?wx:eL),r:q.r+(j<n-1?wx:eR),y:q.y,wl:q.l,wr:q.r}));
  // lines that meet are one outline; the ones between share one straight side
  const runs=[];rows.forEach((q,j)=>{const u=runs[runs.length-1],p=u&&u[u.length-1];if(p&&Math.min(p.r,q.r)-Math.max(p.l,q.l)>1.2)u.push(q);else runs.push([q]);});
  runs.forEach(u=>{
    if(u.length>1){for(let j=1;j<u.length;j++){if(j>1)u[j].l=u[1].l=Math.min(u[j].l,u[1].l);}const m=Math.max(...u.slice(0,-1).map(q=>q.r));u.slice(0,-1).forEach(q=>q.r=m);
      const P=[],top=q=>q.y-b,bot=q=>q.y+b;P.push([u[0].l,top(u[0])],[u[0].r,top(u[0])]);for(let j=0;j<u.length-1;j++){const y=(u[j].y+u[j+1].y)/2;P.push([u[j].r,y],[u[j+1].r,y]);}
      const z=u[u.length-1];P.push([z.r,bot(z)],[z.l,bot(z)]);for(let j=u.length-1;j>0;j--){const y=(u[j].y+u[j-1].y)/2;P.push([u[j].l,y],[u[j-1].l,y]);}
      const Q=P.filter((p,x)=>{const a=P[(x+P.length-1)%P.length],c=P[(x+1)%P.length];return Math.hypot(p[0]-c[0],p[1]-c[1])>.01&&!(Math.abs(a[0]-p[0])<.01&&Math.abs(p[0]-c[0])<.01)&&!(Math.abs(a[1]-p[1])<.01&&Math.abs(p[1]-c[1])<.01);});
      const at=(p,q,d)=>{const h=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return [p[0]+(q[0]-p[0])*d/h,p[1]+(q[1]-p[1])*d/h];},R=(p,q)=>k==='b'?0:Math.min(.62,Math.hypot(q[0]-p[0],q[1]-p[1])/2);
      const seg=[];Q.forEach((p,x)=>{const a=Q[(x+Q.length-1)%Q.length],c=Q[(x+1)%Q.length],d=Q[(x+2)%Q.length],s0=at(p,a,R(p,a)),s1=at(p,c,R(p,c)),e0=at(c,p,R(c,p));if(k!=='b'){const c0=at(p,s0,R(p,a)*.4),c1=at(p,s1,R(p,c)*.4);seg.push([...s0,...c0,...c1,...s1]);}seg.push(RLN(...s1,...e0));});out.push(seg);return;}
    const q=u[0],y=q.y;
    if(k==='b'){const S=[RLN(q.l,y+b,q.r,y+b),RLN(q.r,y+b,q.r,y-b),RLN(q.r,y-b,q.l,y-b),RLN(q.l,y-b,q.l,y+b)];out.push(S);return;}
    // a circle: bowed all the way along, only as full at its ends as the first and last letters need, so it never squares off
    const m=(q.l+q.r)/2,t=.31,full=(a,w)=>{for(let f=0;f<=1;f+=.05){const k1=.552+f*.4,k2=.552+f*.38;let ok=true;for(let z=0;z<=1;z+=.02){const p=1-z,x=a*(p*p*p+3*p*p*z+3*p*z*z*k2),h=b*(3*p*p*z*k1+3*p*z*z+z*z*z);if(x<=w){ok=h>=t;break;}}if(ok)return [k1,k2];}return [.95,.93];};
    const quart=(d,v,back)=>{const X=d>0?q.r:q.l;const a=Math.abs(X-m),[k1,k2]=full(a,Math.abs((d>0?q.wr:q.wl)-m)),c=[X,y,X,y+v*b*k1,m+d*a*k2,y+v*b,m,y+v*b];return back?[c[6],c[7],c[4],c[5],c[2],c[3],c[0],c[1]]:c;};
    const tp=[quart(-1,-1),quart(1,-1,1)],bt=[quart(1,1),quart(-1,1,1)];out.push([...tp,...bt]);});
  return out;}
const ringD=(...a)=>ringSeg(...a).map(p=>p.map((c,i)=>(i?'':`M${c[0].toFixed(3)} ${c[1].toFixed(3)}`)+`C${c.slice(2).map(v=>v.toFixed(3)).join(' ')}`).join('')).join('');
  const kind=c=>CATMARK[CATKEY[c]||catStd(c)]||'';
  // the opening and closing tag for a tagged word in the script view
  function span(c){const k=kind(c),q=CATCOL[c]||'#111111',t=esc(c);if(!k)return [`<span class="hl" style="border-color:${q};background:${q}22" title="${t}">`,'</span>'];
    if(k==='u')return [`<span class="hl" style="border-color:${q}" title="${t}">`,'</span>'];if(k==='v')return [`<span class="hl mkv" style="border-color:${q};background:${q}22" title="${t}">`,'</span>'];
    if(k==='s')return [`<span class="hl mks" title="${t}">`,'</span><i class="mk1" aria-hidden="true"></i>'];return [`<span class="hl" data-rg="${k}" title="${t}">`,'</span>']}
  function draw(root){for(const pg of (root||document).querySelectorAll('.page')){pg.querySelectorAll(':scope>svg.ring').forEach(x=>x.remove());const R=[...pg.querySelectorAll('[data-rg]')];if(!R.length)continue;
    const fs=parseFloat(getComputedStyle(pg).fontSize),cs=getComputedStyle(pg),o=pg.getBoundingClientRect();if(!o.width||!fs)continue;const lh=(parseFloat(cs.lineHeight)||fs*1.2)/fs,rg=document.createRange();let h='';
    const T=[];{const w=document.createTreeWalker(pg,4);let t;while(t=w.nextNode())T.push(t)}
    const beside=(n,d)=>{const i=T.indexOf(n);const x=T[i+d];return x?(d<0?x.data.slice(-1):x.data[0])||'':''};
    for(const sp of R){const t=sp.firstChild;if(!t||t.nodeType!==3)continue;const rows=[];for(let c=0;c<t.length;c++){if(/\s/.test(t.data[c]))continue;rg.setStart(t,c);rg.setEnd(t,c+1);const b=rg.getBoundingClientRect();if(!b.width)continue;const l=(b.left-o.left)/fs,r=(b.right-o.left)/fs,y=((b.top+b.bottom)/2-o.top)/fs,q=rows[rows.length-1];if(q&&Math.abs(q.y-y)<.5){q.l=Math.min(q.l,l);q.r=Math.max(q.r,r)}else rows.push({l,r,y})}
      if(!rows.length)continue;const k=sp.dataset.rg;let near=/\S/.test(beside(t,1));const nx=T[T.indexOf(t)+1];const m=nx&&/^[.,;:!?'"’”)]+(?=\s|$)/.exec(nx.data);if(m){rg.setStart(nx,0);rg.setEnd(nx,m[0].length);const b=rg.getBoundingClientRect(),q=rows[rows.length-1];if(Math.abs((b.top+b.bottom)/2/fs-o.top/fs-q.y)<.5){q.r=(b.right-o.left)/fs;near=false}}
      const room=n=>k==='b'?(n?.12:.24):(n?.24:.5);h+=`<svg class="ring" viewBox="0 0 1 1" aria-hidden="true"><path d="${ringD(k,rows,room(/\S/.test(beside(t,-1))),room(near),Math.min(.57,lh*.475))}"/></svg>`}
    pg.insertAdjacentHTML('beforeend',h)}}
  {const s=document.createElement('style');s.textContent=`.page{position:relative}.page>svg.ring{position:absolute;left:0;top:0;width:1em;height:1em;overflow:visible;pointer-events:none;fill:none;stroke:#111;stroke-width:.095;stroke-linecap:round;stroke-linejoin:round}
.page .hl[data-rg],.page .hl.mks{border-bottom-color:transparent;background:none}.page .hl.mks,.page .hl.mkv{position:relative}.page .hl.mks::before,.page i.mk1{content:'';position:absolute;width:.52em;height:.52em;background:#111;-webkit-mask:${STAR};mask:${STAR};pointer-events:none}.page .hl.mks::before{left:-.47em;top:.035em}.page i.mk1{margin:.035em 0 0 -.06em}
.page .hl.mkv::before{content:'';position:absolute;left:-.62em;top:-.08em;width:.7em;height:.7em;background:${DIA('#1971c2')}}`;document.head.appendChild(s)}
  // drawn after every redraw of the page they are on, and again when its width changes
  let q=0;const soon=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;if(document.querySelector('.page [data-rg]'))draw()})};
  if(typeof render==='function'){const _r=render;render=function(){const x=_r.apply(this,arguments);soon();return x}}
  addEventListener('resize',soon);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(soon);
  window.GroveMarks={span,draw,kind,soon};
})();
