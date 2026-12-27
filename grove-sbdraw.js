/* The Grove · Storyboard · the panel drawing (agreed Dec 11, 11:27–11:30 AM).
   A panel is drawn on three layers: Photo Underneath · Sketch · Ink. Each layer is a list of drawing steps (ops) that are
   played back in order, so a drawing is small to keep, can be undone step by step, and earlier drawings can be restored.
     stroke {k:'s', t:'pen'|'pencil'|'marker'|'eraser', c, w, p:[x,y,pressure 0–100, …]}
     shape  {k:'line'|'box'|'ell', c, w, a:[x1,y1,x2,y2]}
     fill   {k:'f', c, x, y}                     fill bucket: the area around (x,y) bounded by this layer's lines
     figure {k:'fig', f:'stand'|'sit'|'walk', v:'front'|'side'|'back', x, y (feet), h, c, w}
     move   {k:'x', r:[x,y,w,h], m:[a,b,c,d,e,f]} part of the layer moved / scaled / rotated; del:true clears it
     mirror {k:'m'}                              the layer flipped left to right
     image  {k:'img', id, r:[x,y,w,h]}          an uploaded drawing or photo
   Coordinates are in the panel's own pixels: 1600 wide, height from the production's aspect ratio.
   The movement arrow is not a layer: panel.arrow = {k:'subj', a:[x1,y1,x2,y2]} (0–1 of the frame) or {k:'cam', d:angle}.
   Pressure comes from Apple Pencil / tablets (pointer pressure); a mouse draws at a steady half pressure. */
(function(){
  'use strict';
  const W=1600;
  const size=ar=>({w:W,h:Math.round(W/(+ar||1.85))});
  const LAYERS=[['photo','Photo Underneath',0.5],['sketch','Sketch',1],['ink','Ink',1]];
  const blankLayers=()=>LAYERS.map(([k,n,op])=>({k,vis:true,op,ops:[]}));
  const COLORS=[['#111111','Black'],['#555555','Dark gray'],['#8c8c8c','Gray'],['#bfbfbf','Light gray'],['#bd5103','Burnt orange'],['#c62828','Red'],['#1f5fa8','Blue'],['#2e7d32','Green'],['#ffffff','White']];
  const SIZES=[3,6,12,24];

  // ---------- images (decoded once per id)
  const IMG=new Map();
  function loadImg(id){if(!id)return Promise.resolve(null);const c=IMG.get(id);if(c)return c.p;
    const src=window.GroveSB?GroveSB.src(id):'';const o={el:null};o.p=new Promise(res=>{if(!src){res(null);return}const im=new Image();im.onload=()=>{o.el=im;res(im)};im.onerror=()=>res(null);im.src=src});IMG.set(id,o);return o.p}
  const imgNow=id=>{const c=IMG.get(id);return c&&c.el};
  function idsIn(layers){const s=new Set();for(const L of layers||[])for(const o of L.ops||[])if(o.k==='img'&&o.id)s.add(o.id);return [...s]}
  const ready=layers=>Promise.all(idsIn(layers).map(loadImg));
  // a new version of an image under the same id (the panel picture) must be decoded again
  const forget=id=>IMG.delete(id);

  // ---------- pencil grain: one fixed noise tile, so a drawing always plays back the same
  let GRAIN=null;
  function grain(ctx){if(!GRAIN){const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');const d=x.createImageData(96,96);let s=1234567;
      for(let i=0;i<d.data.length;i+=4){s=(s*1103515245+12345)&0x7fffffff;const v=s/0x7fffffff;d.data[i]=d.data[i+1]=d.data[i+2]=0;d.data[i+3]=v<0.18?0:Math.round(120+135*v)}
      x.putImageData(d,0,0);GRAIN=c}
    return ctx.createPattern(GRAIN,'repeat')}
  const tmp=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};

  // ---------- drawing one step
  function segs(x,o,wf){const p=o.p;if(p.length<3)return;x.lineCap='round';x.lineJoin='round';
    if(p.length===3){x.beginPath();x.arc(p[0],p[1],wf(p[2])/2,0,Math.PI*2);x.fill();return}
    for(let i=3;i<p.length;i+=3){x.beginPath();x.lineWidth=wf((p[i-1]+p[i+2])/2);x.moveTo(p[i-3],p[i-2]);x.lineTo(p[i],p[i+1]);x.stroke()}}
  function bbox(p,pad){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<p.length;i+=3){a=Math.min(a,p[i]);b=Math.min(b,p[i+1]);c=Math.max(c,p[i]);d=Math.max(d,p[i+1])}return [Math.floor(a-pad),Math.floor(b-pad),Math.ceil(c-a+2*pad),Math.ceil(d-b+2*pad)]}
  function stroke(ctx,o){const w=o.w||6;
    if(o.t==='eraser'){ctx.save();ctx.globalCompositeOperation='destination-out';ctx.strokeStyle=ctx.fillStyle='#000';segs(ctx,o,p=>w*2*(0.55+0.6*p/100));ctx.restore();return}
    if(o.t==='pen'){ctx.save();ctx.strokeStyle=ctx.fillStyle=o.c;segs(ctx,o,p=>w*(0.35+0.95*p/100));ctx.restore();return}
    // pencil and marker: drawn whole on their own sheet first (grain / one even wash), then laid on the layer
    const pad=w*3+4;const [bx,by,bw,bh]=bbox(o.p,pad);const t=tmp(bw,bh);const x=t.getContext('2d');x.translate(-bx,-by);x.strokeStyle=x.fillStyle=o.c;
    if(o.t==='pencil'){segs(x,o,p=>w*(0.3+0.7*p/100));x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';x.fillStyle=grain(x);x.translate(-bx%96,-by%96);x.fillRect(bx%96,by%96,bw,bh);
      ctx.save();ctx.globalAlpha=0.9;ctx.drawImage(t,bx,by);ctx.restore();return}
    segs(x,o,p=>w*2.2*(0.8+0.3*p/100));ctx.save();ctx.globalAlpha=0.42;ctx.drawImage(t,bx,by);ctx.restore()}
  function shape(ctx,o){const [x1,y1,x2,y2]=o.a;ctx.save();ctx.strokeStyle=o.c;ctx.lineWidth=o.w||6;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
    if(o.k==='line'){ctx.moveTo(x1,y1);ctx.lineTo(x2,y2)}
    else if(o.k==='box')ctx.rect(Math.min(x1,x2),Math.min(y1,y2),Math.abs(x2-x1),Math.abs(y2-y1));
    else ctx.ellipse((x1+x2)/2,(y1+y2)/2,Math.max(1,Math.abs(x2-x1)/2),Math.max(1,Math.abs(y2-y1)/2),0,0,Math.PI*2);
    ctx.stroke();ctx.restore()}
  // fill bucket: scanline flood over this layer's pixels, then one pixel more so the fill tucks under soft line edges
  function fill(ctx,o){const cv=ctx.canvas,w=cv.width,h=cv.height;const x0=Math.round(o.x),y0=Math.round(o.y);if(x0<0||y0<0||x0>=w||y0>=h)return;
    const id=ctx.getImageData(0,0,w,h);const d=new Uint32Array(id.data.buffer);const seed=d[y0*w+x0];const sa=seed>>>24;
    const near=v=>{const a=v>>>24;if(sa<60)return a<60;if(a<60)return false;const dr=Math.abs((v&255)-(seed&255)),dg=Math.abs(((v>>8)&255)-((seed>>8)&255)),db=Math.abs(((v>>16)&255)-((seed>>16)&255));return dr+dg+db+Math.abs(a-sa)<90};
    const m=new Uint8Array(w*h);const st=[x0,y0];
    while(st.length){const y=st.pop(),x=st.pop();let l=x;while(l>=0&&!m[y*w+l]&&near(d[y*w+l]))l--;l++;let r=x;while(r<w&&!m[y*w+r]&&near(d[y*w+r]))r++;r--;if(r<l)continue;
      let up=false,dn=false;for(let i=l;i<=r;i++){m[y*w+i]=1;if(y>0){const ok=!m[(y-1)*w+i]&&near(d[(y-1)*w+i]);if(ok&&!up){st.push(i,y-1);up=true}else if(!ok)up=false}
        if(y<h-1){const ok=!m[(y+1)*w+i]&&near(d[(y+1)*w+i]);if(ok&&!dn){st.push(i,y+1);dn=true}else if(!ok)dn=false}}}
    const c=hex(o.c);const out=(255<<24)|(c[2]<<16)|(c[1]<<8)|c[0];const g=new Uint8Array(m);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(m[i])continue;if((x>0&&m[i-1])||(x<w-1&&m[i+1])||(y>0&&m[i-w])||(y<h-1&&m[i+w]))g[i]=2}
    for(let i=0;i<g.length;i++){if(g[i]===1)d[i]=out;else if(g[i]===2&&(d[i]>>>24)<250){d[i]=out}}
    ctx.putImageData(id,0,0)}
  const hex=s=>{const m=/^#?([0-9a-f]{6})$/i.exec(s||'')||[0,'111111'];const n=parseInt(m[1],16);return [(n>>16)&255,(n>>8)&255,n&255]};
  // figure stamps: a plain storyboard mannequin. (x,y) = between the feet, h = standing height
  function figure(ctx,o){const {x,y,h}=o;const r=h*0.075,lw=o.w||Math.max(3,h*0.02);ctx.save();ctx.strokeStyle=o.c;ctx.fillStyle=o.c;ctx.lineWidth=lw;ctx.lineCap='round';ctx.lineJoin='round';
    const L=(...p)=>{ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.stroke()};
    const sit=o.f==='sit',walk=o.f==='walk',side=o.v==='side',back=o.v==='back';
    const top=sit?y-h*0.72:y-h;const hy=top+r,neck=top+2*r,sh=top+h*0.2,hip=sit?y-h*0.3:y-h*0.47,sw=side?h*0.05:h*0.12,hw=side?h*0.03:h*0.07;
    ctx.beginPath();ctx.arc(x,hy,r,0,Math.PI*2);ctx.stroke();
    if(side){L(x+r*0.95,hy-r*0.1,x+r*1.3,hy+r*0.25,x+r*0.95,hy+r*0.35)}
    if(back){ctx.beginPath();ctx.arc(x,hy+r*0.15,r*0.75,Math.PI*1.1,Math.PI*1.9);ctx.stroke()}
    L(x,neck,x,hip);L(x-sw,sh,x+sw,sh);if(!side)L(x-hw,hip,x+hw,hip);
    const hand=sit?hip-h*0.02:hip+h*0.02;
    if(walk&&side){L(x,sh,x+h*0.09,sh+h*0.12,x+h*0.15,hand-h*0.02);L(x,sh,x-h*0.08,sh+h*0.13,x-h*0.12,hand)}
    else if(walk){L(x-sw,sh,x-sw-h*0.03,sh+h*0.13,x-sw+h*0.02,hand-h*0.04);L(x+sw,sh,x+sw+h*0.05,sh+h*0.12,x+sw+h*0.04,hand)}
    else if(side){L(x,sh,x+h*0.02,sh+h*0.13,x+h*0.03,hand)}
    else{L(x-sw,sh,x-sw-h*0.035,sh+h*0.13,x-sw-h*0.03,hand);L(x+sw,sh,x+sw+h*0.035,sh+h*0.13,x+sw+h*0.03,hand)}
    if(sit){if(side){L(x,hip,x+h*0.22,hip,x+h*0.22,y);L(x-h*0.05,hip+h*0.02,x+h*0.16,hip+h*0.03,x+h*0.17,y)}
      else{L(x-hw,hip,x-hw-h*0.02,hip+h*0.07,x-hw-h*0.02,y);L(x+hw,hip,x+hw+h*0.02,hip+h*0.07,x+hw+h*0.02,y)}}
    else if(walk&&side){L(x,hip,x+h*0.1,hip+h*0.24,x+h*0.17,y);L(x,hip,x-h*0.05,hip+h*0.25,x-h*0.14,y)}
    else if(walk){L(x-hw,hip,x-hw-h*0.04,hip+h*0.25,x-hw-h*0.02,y);L(x+hw,hip,x+hw+h*0.01,hip+h*0.21,x+hw+h*0.06,y-h*0.04)}
    else if(side){L(x,hip,x+h*0.01,hip+h*0.25,x,y);L(x,hip,x-h*0.02,hip+h*0.25,x-h*0.03,y)}
    else{L(x-hw,hip,x-hw-h*0.02,hip+h*0.25,x-hw-h*0.03,y);L(x+hw,hip,x+hw+h*0.02,hip+h*0.25,x+hw+h*0.03,y)}
    ctx.restore()}
  function moveOp(ctx,o){const [x,y,w,h]=o.r.map(Math.round);if(w<1||h<1)return;const t=tmp(w,h);t.getContext('2d').drawImage(ctx.canvas,x,y,w,h,0,0,w,h);ctx.clearRect(x,y,w,h);if(o.del)return;
    ctx.save();ctx.setTransform(...o.m);ctx.drawImage(t,x,y);ctx.restore()}
  function mirror(ctx){const c=ctx.canvas;const t=tmp(c.width,c.height);t.getContext('2d').drawImage(c,0,0);ctx.clearRect(0,0,c.width,c.height);ctx.save();ctx.translate(c.width,0);ctx.scale(-1,1);ctx.drawImage(t,0,0);ctx.restore()}
  function imgOp(ctx,o){const im=imgNow(o.id);if(!im)return;const [x,y,w,h]=o.r;ctx.drawImage(im,x,y,w,h)}
  function drawOp(ctx,o){switch(o.k){case 's':stroke(ctx,o);break;case 'line':case 'box':case 'ell':shape(ctx,o);break;case 'f':fill(ctx,o);break;
    case 'fig':figure(ctx,o);break;case 'x':moveOp(ctx,o);break;case 'm':mirror(ctx);break;case 'img':imgOp(ctx,o);break;case 'clr':ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);break}}
  function play(cv,L){const x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);for(const o of L.ops||[])drawOp(x,o)}
  // an image placed to cover the whole frame (cropped to it), as uploads come in
  function cover(im,w,h){const k=Math.max(w/im.naturalWidth,h/im.naturalHeight);const iw=im.naturalWidth*k,ih=im.naturalHeight*k;return [Math.round((w-iw)/2),Math.round((h-ih)/2),Math.round(iw),Math.round(ih)]}

  // ---------- the movement arrow (drawn over the panel; orange, thick for the camera)
  function arrowHead(x,x1,y1,x2,y2,s){const a=Math.atan2(y2-y1,x2-x1);x.beginPath();x.moveTo(x2,y2);x.lineTo(x2-s*Math.cos(a-0.45),y2-s*Math.sin(a-0.45));x.lineTo(x2-s*Math.cos(a+0.45),y2-s*Math.sin(a+0.45));x.closePath();x.fill()}
  function camLine(d,w,h){const a=d*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a);const len=Math.min(w,h)*0.34;const m=Math.min(w,h)*0.12;
    // sits along the edge it points toward
    const cx=w/2+dx*(w/2-m),cy=h/2+dy*(h/2-m);return [cx-dx*len/2,cy-dy*len/2,cx+dx*len/2,cy+dy*len/2]}
  function drawArrow(x,ar,w,h){if(!ar)return;x.save();x.strokeStyle=x.fillStyle='#bd5103';x.lineCap='round';
    if(ar.k==='cam'){const [x1,y1,x2,y2]=camLine(ar.d||0,w,h);const t=Math.max(14,h*0.035);x.lineWidth=t;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();arrowHead(x,x1,y1,x2+(x2-x1)*0.001,y2,t*2.6)}
    else if(ar.k==='subj'&&ar.a){const [a,b,c,d]=ar.a;const t=Math.max(6,h*0.012);x.lineWidth=t;x.beginPath();x.moveTo(a*w,b*h);x.lineTo(c*w,d*h);x.stroke();arrowHead(x,a*w,b*h,c*w,d*h,t*3.4)}
    x.restore()}

  // ---------- a whole panel as one picture (thumbnails, prints, the animatic, history)
  async function flatten(st,ar,o){o=o||{};const {w,h}=size(ar);const L=(st&&st.layers)||[];await ready(L);const out=tmp(w,h);const x=out.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);
    const cv=tmp(w,h);for(const l of L){if(l.vis===false||!(l.ops||[]).length)continue;play(cv,l);x.save();x.globalAlpha=l.op==null?1:l.op;x.drawImage(cv,0,0);x.restore()}
    drawArrow(x,st&&st.arrow,w,h);if(!o.max||o.max>=w)return out;const k=o.max/w;const s=tmp(o.max,Math.round(h*k));const sx=s.getContext('2d');sx.imageSmoothingQuality='high';sx.drawImage(out,0,0,s.width,s.height);return s}
  function jpeg(cv,limit){for(const q of [0.86,0.8,0.72,0.64,0.55]){const u=cv.toDataURL('image/jpeg',q);if(u.length<=(limit||420000))return u}
    // still too big at the lowest quality worth looking at: the picture gets smaller, not blurrier, until it fits (SP115)
    let c=cv;for(let i=0;i<8;i++){const s=tmp(Math.max(200,Math.round(c.width*.82)),Math.max(120,Math.round(c.height*.82))),x=s.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,s.width,s.height);c=s;for(const q of [0.72,0.6]){const u=c.toDataURL('image/jpeg',q);if(u.length<=(limit||420000))return u}}return c.toDataURL('image/jpeg',0.45)}

  // ============================================================ the editor
  const TOOLS=[['pen','Pen'],['pencil','Pencil'],['marker','Marker'],['eraser','Eraser'],['fill','Fill bucket'],['sel','Select · move, scale, rotate'],null,['line','Line'],['box','Box'],['ell','Ellipse'],['fig','Figure'],['arrow','Movement Arrow'],['photo','Photo Underneath']];
  const ICON={pen:'<path d="M4 20l4-1 11-11-3-3L5 16z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    pencil:'<path d="M4 20l3.5-1L19 7.5 16.5 5 5 16.5z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14 7.5l2.5 2.5M4 20l1.5-3.5" stroke="currentColor" stroke-width="2"/><circle cx="7" cy="18" r=".9" fill="currentColor"/>',
    marker:'<path d="M14 4l6 6-8 8H8l-2-2v-4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M6 18l-2 2h5" stroke="currentColor" stroke-width="2"/>',
    eraser:'<path d="M8 19h12M4.5 14.5l8-8 6 6-6.5 6.5H9z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    fill:'<path d="M5 11l6-6 7 7-6 6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M5 11h13" stroke="currentColor" stroke-width="2"/><path d="M19.5 15c1 1.6 1.5 2.5 1.5 3.2a1.5 1.5 0 01-3 0c0-.7.5-1.6 1.5-3.2z" fill="currentColor"/>',
    sel:'<rect x="4" y="4" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2.5"/><path d="M13 13l7 3-3 1-1 3z" fill="currentColor"/>',
    line:'<path d="M5 19L19 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',box:'<rect x="4.5" y="6.5" width="15" height="11" fill="none" stroke="currentColor" stroke-width="2"/>',
    ell:'<ellipse cx="12" cy="12" rx="8" ry="6" fill="none" stroke="currentColor" stroke-width="2"/>',
    fig:'<circle cx="12" cy="5" r="2.4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5v7M8 10h8M12 14.5l-3 6M12 14.5l3 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    arrow:'<path d="M4 18L18 7" stroke="#bd5103" stroke-width="2.6" stroke-linecap="round"/><path d="M19.5 5.5l-1.2 6-4.8-4.8z" fill="#bd5103"/>',
    photo:'<rect x="3.5" y="5.5" width="17" height="13" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 17l5-5 4 4 2-2 3 3" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="16" cy="9.5" r="1.5" fill="currentColor"/>'};
  const svg=k=>`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${ICON[k]}</svg>`;
  const FIGS=[['stand','Stand'],['sit','Sit'],['walk','Walk']],VIEWS=[['front','Front'],['side','Side'],['back','Back']];
  const pref=(k,d)=>{try{const v=localStorage.getItem('g.sbd.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
  const setPref=(k,v)=>{try{localStorage.setItem('g.sbd.'+k,JSON.stringify(v))}catch(e){}};

  let ED=null;
  // mount the drawing area (rail, tool bar, frame) into host. cfg: {panel, ar, onion (picture of the panel before), save(state)}
  function mount(host,cfg){if(ED&&ED.host===host&&ED.pid===cfg.panel.id){return ED}destroy();
    const {w,h}=size(cfg.ar);const st=clone(cfg.panel);const layers=norm(st.layers);
    ED={host,pid:cfg.panel.id,cfg,w,h,layers,arrow:st.arrow||null,act:Math.max(0,layers.findIndex(l=>l.k===pref('layer','sketch'))),tool:pref('tool','pencil'),c:pref('c','#111111'),sz:pref('sz',6),
      guides:pref('guides','thirds'),onion:pref('onion',false),fig:pref('fig','stand'),view:pref('view','front'),am:st.arrow?st.arrow.k:'subj',undo:[],redo:[],sel:null,live:null,cvs:[],dirty:false};
    if(ED.act<1)ED.act=1;
    host.innerHTML=`<div class="sbd" data-tool="${ED.tool}"><div class="sbd-rail" role="toolbar" aria-label="Drawing tools">${TOOLS.map(t=>t?`<button type="button" data-t="${t[0]}" title="${t[1]}" aria-label="${t[1]}">${svg(t[0])}</button>`:'<span class="sbd-sp"></span>').join('')}
        <div class="sbd-figs" aria-label="Figure">${FIGS.map(([k,n])=>`<button type="button" data-f="${k}">${n}</button>`).join('')}<span class="sbd-v">${VIEWS.map(([k,n])=>`<button type="button" data-v="${k}">${n}</button>`).join('')}</span></div></div>
      <div class="sbd-main"><div class="sbd-bar"></div><div class="sbd-stage"><div class="sbd-fr" style="aspect-ratio:${w}/${h};--ar:${(w/h).toFixed(4)}"><img class="sbd-on" alt="" hidden><canvas class="sbd-cv" width="${w}" height="${h}"></canvas><canvas class="sbd-ov" width="${w}" height="${h}"></canvas></div></div><div class="sbd-ft"></div></div></div>`;
    ED.root=host.querySelector('.sbd');ED.cv=host.querySelector('.sbd-cv');ED.ov=host.querySelector('.sbd-ov');ED.fr=host.querySelector('.sbd-fr');
    ED.cvs=layers.map(()=>tmp(w,h));
    ED.root.addEventListener('click',onClick);
    ED.ov.addEventListener('pointerdown',down);ED.ov.addEventListener('pointermove',move);ED.ov.addEventListener('pointerup',up);ED.ov.addEventListener('pointercancel',up);
    ED.ov.addEventListener('lostpointercapture',up);
    ready(layers).then(()=>{if(!ED)return;replayAll();draw()});
    bar();foot();onion();return ED}
  function norm(L){const by={};(L||[]).forEach(l=>by[l.k]=l);return LAYERS.map(([k,n,op])=>Object.assign({k,vis:true,op,ops:[]},by[k]||{}))}
  function clone(o){return JSON.parse(JSON.stringify(o||{}))}
  function destroy(){if(!ED)return;commitSel();ED=null}
  const state=()=>({layers:ED.layers.map(l=>({k:l.k,vis:l.vis,op:l.op,ops:l.ops})),arrow:ED.arrow});
  const snap=()=>JSON.stringify(state());
  function push(){ED.undo.push(snap());if(ED.undo.length>80)ED.undo.shift();ED.redo=[]}
  function changed(){ED.dirty=true;draw();bar();if(ED.cfg.save)ED.cfg.save(state())}
  function replay(i){play(ED.cvs[i],ED.layers[i])}
  function replayAll(){ED.layers.forEach((l,i)=>replay(i))}
  // the frame on screen: white, onion skin (as an image under the canvas), visible layers, the arrow
  let raf=0;function draw(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(!ED)return;if(P&&P.base&&P.k==='s')paintLive(P);const x=ED.cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,ED.w,ED.h);
      x.fillStyle='#fff';if(!ED.onion)x.fillRect(0,0,ED.w,ED.h);
      ED.layers.forEach((l,i)=>{if(l.vis===false)return;x.save();x.globalAlpha=l.op==null?1:l.op;x.drawImage(ED.cvs[i],0,0);x.restore();if(ED.sel&&ED.sel.i===i&&ED.sel.f){const s=ED.sel;x.save();x.setTransform(...selM(s));x.globalAlpha=l.op==null?1:l.op;x.drawImage(s.f,s.r[0],s.r[1]);x.restore()}});
      drawArrow(x,ED.live&&ED.live.arrow!==undefined?ED.live.arrow:ED.arrow,ED.w,ED.h);overlay()})}
  function overlay(){const x=ED.ov.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,ED.w,ED.h);const W0=ED.w,H0=ED.h;
    x.strokeStyle='rgba(31,95,168,.55)';x.lineWidth=2;x.setLineDash([10,8]);
    if(ED.guides==='thirds'){x.beginPath();for(const f of [1/3,2/3]){x.moveTo(W0*f,0);x.lineTo(W0*f,H0);x.moveTo(0,H0*f);x.lineTo(W0,H0*f)}x.stroke()}
    else if(ED.guides==='safe'){x.strokeRect(W0*0.05,H0*0.05,W0*0.9,H0*0.9);x.strokeRect(W0*0.1,H0*0.1,W0*0.8,H0*0.8)}
    x.setLineDash([]);const L=ED.live;
    if(L&&L.shape){x.save();x.globalAlpha=0.9;shape(x,L.shape);x.restore()}
    if(L&&L.fig){x.save();x.globalAlpha=0.9;figure(x,L.fig);x.restore()}
    if(L&&L.band){const [a,b,c,d]=L.band;x.strokeStyle='#bd5103';x.lineWidth=3;x.setLineDash([12,8]);x.strokeRect(Math.min(a,c),Math.min(b,d),Math.abs(c-a),Math.abs(d-b));x.setLineDash([])}
    if(ED.sel){const s=ED.sel;const M=selM(s);const [rx,ry,rw,rh]=s.r;const P=[[rx,ry],[rx+rw,ry],[rx+rw,ry+rh],[rx,ry+rh]].map(([px,py])=>[M[0]*px+M[2]*py+M[4],M[1]*px+M[3]*py+M[5]]);
      x.strokeStyle='#bd5103';x.lineWidth=3;x.setLineDash([12,8]);x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.stroke();x.setLineDash([]);
      const hs=handles(s);x.fillStyle='#fff';x.strokeStyle='#bd5103';x.lineWidth=3;for(const hd of hs){x.beginPath();if(hd.k==='rot')x.arc(hd.x,hd.y,13,0,Math.PI*2);else x.rect(hd.x-11,hd.y-11,22,22);x.fill();x.stroke()}
      const tp=hs.find(q=>q.k==='rot');const mid=[(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2];x.beginPath();x.moveTo(mid[0],mid[1]);x.lineTo(tp.x,tp.y);x.stroke()}}

  // ---------- the bar above the frame and the line under it
  function bar(){if(!ED)return;const b=ED.root.querySelector('.sbd-bar');const t=ED.tool;const drawT=['pen','pencil','marker','eraser','line','box','ell','fig'].includes(t);
    const sizeH=drawT?`<span class="sbd-g"><b>Size</b>${SIZES.map(s=>`<button type="button" class="sbd-sz${ED.sz===s?' on':''}" data-sz="${s}" aria-label="Size ${s}" aria-pressed="${ED.sz===s}"><i style="width:${Math.min(22,4+s*0.8)}px;height:${Math.min(22,4+s*0.8)}px"></i></button>`).join('')}</span>`:'';
    const colH=t!=='eraser'&&t!=='sel'&&t!=='photo'&&t!=='arrow'?`<span class="sbd-g"><b>Color</b>${COLORS.map(([c,n])=>`<button type="button" class="sbd-c${ED.c===c?' on':''}" data-c="${c}" title="${n}" aria-label="${n}" aria-pressed="${ED.c===c}" style="background:${c}"></button>`).join('')}</span>`:'';
    const arH=t==='arrow'?`<span class="sbd-g"><b>Arrow</b>${[['subj','Subject'],['cam','Camera']].map(([k,n])=>`<button type="button" class="sbd-tg${ED.am===k?' on':''}" data-am="${k}">${n}</button>`).join('')}${ED.arrow?'<button type="button" class="sbd-tg" data-am="none">Remove</button>':''}</span>`:'';
    const phH=t==='photo'?`<span class="sbd-g"><button type="button" class="sbd-tg" data-ph="pick">${ED.layers[0].ops.length?'Replace photo':'Add a photo'}</button>${ED.layers[0].ops.length?'<button type="button" class="sbd-tg" data-ph="rm">Remove photo</button>':''}</span>`:'';
    const selH=t==='sel'&&ED.sel?`<span class="sbd-g"><button type="button" class="sbd-tg" data-sel="ok">Done</button><button type="button" class="sbd-tg" data-sel="del">Delete</button><button type="button" class="sbd-tg" data-sel="cancel">Cancel</button></span>`:'';
    b.innerHTML=`${sizeH}${colH}${arH}${phH}${selH}<span class="sbd-g"><b>Guides</b>${[['thirds','Thirds'],['safe','Safe area'],['off','Off']].map(([k,n])=>`<button type="button" class="sbd-tg${ED.guides===k?' on':''}" data-gd="${k}">${n}</button>`).join('')}</span>
      <span class="sbd-g"><button type="button" class="sbd-tg${ED.onion?' on':''}" data-x="onion" aria-pressed="${ED.onion}" title="Shows the panel before, faint, under this one">Onion skin</button><button type="button" class="sbd-tg" data-x="mirror" title="Flip the panel left to right">Mirror</button></span>
      <span class="sbd-g"><button type="button" class="sbd-tg" data-x="undo" ${ED.undo.length?'':'disabled'}>⌘Z Undo</button><button type="button" class="sbd-tg" data-x="redo" ${ED.redo.length?'':'disabled'}>Redo</button></span>`;
    ED.root.dataset.tool=t;ED.root.querySelectorAll('.sbd-rail [data-t]').forEach(x=>{x.classList.toggle('on',x.dataset.t===t);x.setAttribute('aria-pressed',x.dataset.t===t)});
    ED.root.querySelectorAll('.sbd-figs [data-f]').forEach(x=>x.classList.toggle('on',x.dataset.f===ED.fig));ED.root.querySelectorAll('.sbd-figs [data-v]').forEach(x=>x.classList.toggle('on',x.dataset.v===ED.view))}
  function foot(){if(!ED)return;const f=ED.root.querySelector('.sbd-ft');const r=(ED.w/ED.h).toFixed(2).replace(/0$/,'');const ph=ED.layers[0].ops.length;
    f.innerHTML=`<span>Frame ${r} : 1</span>${ph?`<span>· Photo Underneath</span><button type="button" class="sbd-tg" data-ph="rm">Remove photo</button>`:''}`}
  function onion(){if(!ED)return;const im=ED.root.querySelector('.sbd-on');const u=ED.onion&&ED.cfg.onion;im.hidden=!u;if(u)im.src=u;ED.fr.classList.toggle('onion',!!u);draw()}

  // ---------- clicks on the rail and bar
  function onClick(ev){const b=ev.target.closest('button');if(!b||!ED)return;const d=b.dataset;
    if(d.t){setTool(d.t);return}
    if(d.f){ED.fig=d.f;setPref('fig',d.f);setTool('fig');return}if(d.v){ED.view=d.v;setPref('view',d.v);setTool('fig');return}
    if(d.sz){ED.sz=+d.sz;setPref('sz',ED.sz);bar();return}if(d.c){ED.c=d.c;setPref('c',d.c);bar();return}
    if(d.gd){ED.guides=d.gd;setPref('guides',d.gd);bar();draw();return}
    if(d.am){if(d.am==='none'){push();ED.arrow=null;changed();return}ED.am=d.am;bar();if(window.GroveSB)GroveSB.edRight();return}
    if(d.ph==='pick'){if(window.GroveSB)GroveSB.photoPick();return}if(d.ph==='rm'){removePhoto();return}
    if(d.sel==='ok'){commitSel();return}if(d.sel==='del'){commitSel(true);return}if(d.sel==='cancel'){cancelSel();return}
    if(d.x==='onion'){ED.onion=!ED.onion;setPref('onion',ED.onion);bar();onion();return}
    if(d.x==='mirror'){commitSel();push();ED.layers.forEach((l,i)=>{if(l.ops.length){l.ops.push({k:'m'});replay(i)}});if(ED.arrow){if(ED.arrow.k==='subj')ED.arrow.a=[1-ED.arrow.a[0],ED.arrow.a[1],1-ED.arrow.a[2],ED.arrow.a[3]].map(v=>Math.round(v*1000)/1000);else ED.arrow.d=180-(ED.arrow.d||0)}changed();return}
    if(d.x==='undo'){undo();return}if(d.x==='redo'){redo();return}}
  function setTool(t){if(!ED)return;if(t!=='sel')commitSel();if(t==='photo'&&!ED.layers[0].ops.length&&window.GroveSB){ED.tool='photo';bar();GroveSB.photoPick();return}
    ED.tool=t;setPref('tool',t);if(t==='photo'){}else if(['pen','pencil','marker','eraser','fill','line','box','ell','fig','sel'].includes(t)&&ED.act===0){ED.act=1;if(window.GroveSB)GroveSB.edRight()}bar()}
  function undo(){if(!ED||!ED.undo.length)return;commitSel();ED.redo.push(snap());load(JSON.parse(ED.undo.pop()),true)}
  function redo(){if(!ED||!ED.redo.length)return;commitSel();ED.undo.push(snap());load(JSON.parse(ED.redo.pop()),true)}
  // put a whole drawing in (undo, redo, restoring an earlier drawing, an upload)
  function load(st,keep){ED.layers=norm(st.layers);ED.arrow=st.arrow||null;ready(ED.layers).then(()=>{if(!ED)return;replayAll();changed();foot();if(window.GroveSB)GroveSB.edRight()});if(!keep){}}
  function setState(st){if(!ED)return;commitSel();push();load(st)}
  function removePhoto(){if(!ED||!ED.layers[0].ops.length)return;push();ED.layers[0].ops=[];replay(0);changed();bar();foot();if(window.GroveSB)GroveSB.edRight()}
  // a picture placed on a layer: 'photo' (photo underneath) or the Sketch layer (Upload instead), cropped to the frame
  async function placeImage(id,where){if(!ED)return;const im=await loadImg(id);if(!im||!ED)return;commitSel();push();const r=cover(im,ED.w,ED.h);
    if(where==='photo'){ED.layers[0].ops=[{k:'img',id,r}];ED.layers[0].vis=true;replay(0)}
    else{const i=ED.layers.findIndex(l=>l.k==='sketch');ED.layers[i].ops=[{k:'img',id,r}];ED.layers.forEach((l,j)=>{if(l.k==='ink'){l.ops=[];replay(j)}});replay(i)}
    if(ED.tool==='photo')ED.tool='pencil';changed();bar();foot();if(window.GroveSB)GroveSB.edRight()}

  // ---------- pointer work on the frame
  const pt=ev=>{const r=ED.ov.getBoundingClientRect();return [(ev.clientX-r.left)*ED.w/r.width,(ev.clientY-r.top)*ED.h/r.height]};
  const prs=ev=>ev.pointerType==='pen'||ev.pointerType==='touch'&&ev.pressure>0&&ev.pressure!==0.5?Math.round(Math.max(0.05,Math.min(1,ev.pressure||0.5))*100):50;
  let P=null;
  /* one stroke belongs to one pointer (SP60). Once an Apple Pencil has drawn here, a finger or a palm doesn't draw; a palm that landed first gives
     way to the Pencil and leaves nothing behind */
  let PID=null,PT='',penAt=0;
  function down(ev){if(!ED||ev.button>0)return;if(ev.pointerType==='pen')penAt=Date.now();else if(ev.pointerType==='touch'&&penAt){ev.preventDefault();return}if(P){if(ev.pointerId===PID)return;if(ev.pointerType==='pen'&&PT==='touch')dropStroke();else{ev.preventDefault();return}}PID=ev.pointerId;PT=ev.pointerType;ev.preventDefault();try{ED.ov.setPointerCapture(ev.pointerId)}catch(x){}const [x,y]=pt(ev);const t=ED.tool;
    if(t==='photo'){if(!ED.layers[0].ops.length&&window.GroveSB)GroveSB.photoPick();return}
    if(t==='sel'){const s=ED.sel;if(s){const hd=hit(s,x,y);if(hd){P={k:'xf',hd,x0:x,y0:y,s0:Object.assign({},s)};return}commitSel()}P={k:'band',x0:x,y0:y};ED.live={band:[x,y,x,y]};draw();return}
    if(t==='fill'){const i=ED.act;push();const o={k:'f',c:ED.c,x:Math.round(x),y:Math.round(y)};ED.layers[i].ops.push(o);drawOp(ED.cvs[i].getContext('2d'),o);changed();return}
    if(t==='arrow'){P={k:'arrow',x0:x,y0:y};ED.live={arrow:ED.arrow};return}
    if(['line','box','ell'].includes(t)){P={k:'shape',x0:x,y0:y};ED.live={shape:{k:t,c:ED.c,w:ED.sz*1.2,a:[x,y,x,y]}};draw();return}
    if(t==='fig'){P={k:'fig',x0:x,y0:y};ED.live={fig:figAt(x,y,null)};draw();return}
    // freehand: drawn straight onto the layer while the pointer moves
    const i=ED.act;push();const o={k:'s',t,c:ED.c,w:ED.sz,p:[Math.round(x),Math.round(y),prs(ev)]};P={k:'s',i,o,base:null};
    if(t==='pencil'||t==='marker'){const c=tmp(ED.w,ED.h);c.getContext('2d').drawImage(ED.cvs[i],0,0);P.base=c}
    paintLive(P);draw()}
  function figAt(x0,y0,x1y1){let h=ED.h*0.42,x=x0,y=y0+h;if(x1y1){h=Math.max(30,Math.abs(x1y1[1]-y0));y=Math.max(x1y1[1],y0)}return {k:'fig',f:ED.fig,v:ED.view,x:Math.round(x),y:Math.round(y),h:Math.round(h),c:ED.c,w:Math.max(3,Math.round(ED.sz*0.9))}}
  function paintLive(P){const cv=ED.cvs[P.i],x=cv.getContext('2d');const o=P.o;
    // pencil and marker: only what was drawn since the last frame is added to the stroke's own sheet, and only that patch of the
    // layer is laid again (grain or wash over what was there), so a long stroke draws as fast as a short one
    if(P.base){const n=o.p.length;if(P.from===n)return;if(!P.sheet)P.sheet=tmp(ED.w,ED.h);const w=o.w||6;const part={p:o.p.slice(Math.max(0,(P.from||0)-3))};P.from=n;const sx=P.sheet.getContext('2d');sx.strokeStyle=sx.fillStyle=o.c;
      segs(sx,part,o.t==='pencil'?p=>w*(0.3+0.7*p/100):p=>w*2.2*(0.8+0.3*p/100));
      let [bx,by,bw,bh]=bbox(part.p,w*3+4);const x2=Math.min(ED.w,bx+bw),y2=Math.min(ED.h,by+bh);bx=Math.max(0,bx);by=Math.max(0,by);bw=x2-bx;bh=y2-by;if(bw<1||bh<1)return;
      const t=tmp(bw,bh),y=t.getContext('2d');y.drawImage(P.sheet,bx,by,bw,bh,0,0,bw,bh);if(o.t==='pencil'){y.globalCompositeOperation='destination-in';y.fillStyle=grain(y);y.translate(-(bx%96),-(by%96));y.fillRect(bx%96,by%96,bw,bh)}
      x.save();x.setTransform(1,0,0,1,0,0);x.clearRect(bx,by,bw,bh);x.drawImage(P.base,bx,by,bw,bh,bx,by,bw,bh);x.globalAlpha=o.t==='pencil'?0.9:0.42;x.drawImage(t,bx,by);x.restore();return}
    const n=o.p.length;if(n<6){stroke(x,o);return}stroke(x,{k:'s',t:o.t,c:o.c,w:o.w,p:o.p.slice(n-6)})}
  // a stroke given up: the layer as it was before it, and no step of Undo
  function dropStroke(){const p=P;P=null;ED.live=null;if(p&&p.k==='s'&&ED.undo.length){const s=JSON.parse(ED.undo.pop());ED.layers=norm(s.layers);ED.arrow=s.arrow||null;replayAll()}draw()}
  function move(ev){if(!ED||!P||ev.pointerId!==PID)return;const evs=ev.getCoalescedEvents?ev.getCoalescedEvents():[ev];const [x,y]=pt(ev);
    if(P.k==='s'){for(const e2 of (evs.length?evs:[ev])){const [a,b]=pt(e2);const p=P.o.p;const lx=p[p.length-3],ly=p[p.length-2];if(Math.hypot(a-lx,b-ly)<1.5)continue;p.push(Math.round(a),Math.round(b),prs(e2));if(!P.base)paintLive(P)}draw();return}
    if(P.k==='band'){ED.live.band=[P.x0,P.y0,x,y];draw();return}
    if(P.k==='shape'){let x2=x,y2=y;if(ev.shiftKey&&ED.live.shape.k!=='line'){const d=Math.max(Math.abs(x-P.x0),Math.abs(y-P.y0));x2=P.x0+Math.sign(x-P.x0||1)*d;y2=P.y0+Math.sign(y-P.y0||1)*d}ED.live.shape.a=[P.x0,P.y0,x2,y2];draw();return}
    if(P.k==='fig'){ED.live.fig=figAt(P.x0,P.y0,[x,y]);draw();return}
    if(P.k==='arrow'){ED.live.arrow=arrowFrom(P.x0,P.y0,x,y);draw();return}
    if(P.k==='xf'){xform(P,x,y,ev.shiftKey);draw();return}}
  function arrowFrom(x0,y0,x,y){if(Math.hypot(x-x0,y-y0)<12)return ED.arrow;
    if(ED.am==='cam'){let a=Math.atan2(y-y0,x-x0)*180/Math.PI;a=Math.round(a/45)*45;return {k:'cam',d:(a+360)%360}}
    const r=v=>Math.round(v*1000)/1000;return {k:'subj',a:[r(x0/ED.w),r(y0/ED.h),r(x/ED.w),r(y/ED.h)]}}
  function up(ev){if(!ED||!P||ev.pointerId!=null&&ev.pointerId!==PID)return;const p=P;P=null;setTimeout(()=>{if(window.GroveSB)GroveSB.afterDraw()},0);const [x,y]=ev.type==='lostpointercapture'?[p.x0||0,p.y0||0]:pt(ev);
    if(p.k==='s'){ED.layers[p.i].ops.push(p.o);
      // the finished stroke is laid once in full, exactly as it will be drawn from now on
      if(p.base){const x=ED.cvs[p.i].getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,ED.w,ED.h);x.drawImage(p.base,0,0);stroke(x,p.o);p.base=p.sheet=null}changed();return}
    if(p.k==='band'){const [a,b,c,d]=ED.live.band;ED.live=null;const r=[Math.round(Math.min(a,c)),Math.round(Math.min(b,d)),Math.round(Math.abs(c-a)),Math.round(Math.abs(d-b))];if(r[2]<8||r[3]<8){draw();return}startSel(r);return}
    if(p.k==='shape'){const s=ED.live.shape;ED.live=null;if(Math.hypot(s.a[2]-s.a[0],s.a[3]-s.a[1])<4){draw();return}push();s.a=s.a.map(Math.round);ED.layers[ED.act].ops.push(s);drawOp(ED.cvs[ED.act].getContext('2d'),s);changed();return}
    if(p.k==='fig'){const f=ED.live.fig;ED.live=null;push();ED.layers[ED.act].ops.push(f);drawOp(ED.cvs[ED.act].getContext('2d'),f);changed();return}
    if(p.k==='arrow'){const ar=ED.live.arrow;ED.live=null;if(ar&&JSON.stringify(ar)!==JSON.stringify(ED.arrow)){push();ED.arrow=ar;changed();if(window.GroveSB)GroveSB.edRight()}else draw();return}
    if(p.k==='xf'){draw();bar()}}

  // ---------- select · move, scale, rotate (part of the active layer)
  function startSel(r){const i=ED.act;const f=tmp(r[2],r[3]);f.getContext('2d').drawImage(ED.cvs[i],r[0],r[1],r[2],r[3],0,0,r[2],r[3]);
    const backup=tmp(ED.w,ED.h);backup.getContext('2d').drawImage(ED.cvs[i],0,0);ED.cvs[i].getContext('2d').clearRect(r[0],r[1],r[2],r[3]);
    ED.sel={i,r,f,backup,tx:0,ty:0,sx:1,sy:1,rot:0};draw();bar()}
  function selM(s){const [x,y,w,h]=s.r;const cx=x+w/2,cy=y+h/2;const c=Math.cos(s.rot),n=Math.sin(s.rot);
    // translate(cx+tx,cy+ty) · rotate · scale · translate(-cx,-cy)
    const a=c*s.sx,b=n*s.sx,cc=-n*s.sy,d=c*s.sy;return [a,b,cc,d,cx+s.tx-(a*cx+cc*cy),cy+s.ty-(b*cx+d*cy)]}
  function handles(s){const M=selM(s);const [x,y,w,h]=s.r;const T=(px,py)=>({x:M[0]*px+M[2]*py+M[4],y:M[1]*px+M[3]*py+M[5]});
    const up=36/Math.max(0.2,Math.abs(s.sy));return [Object.assign(T(x,y),{k:'nw'}),Object.assign(T(x+w,y),{k:'ne'}),Object.assign(T(x+w,y+h),{k:'se'}),Object.assign(T(x,y+h),{k:'sw'}),Object.assign(T(x+w/2,y-up),{k:'rot'})]}
  function hit(s,x,y){for(const hd of handles(s))if(Math.hypot(hd.x-x,hd.y-y)<24)return hd.k;
    // inside the moved box: undo the transform and test the original rectangle
    const M=selM(s);const det=M[0]*M[3]-M[1]*M[2];if(!det)return null;const dx=x-M[4],dy=y-M[5];const px=(M[3]*dx-M[2]*dy)/det,py=(-M[1]*dx+M[0]*dy)/det;
    const [rx,ry,rw,rh]=s.r;return px>=rx&&px<=rx+rw&&py>=ry&&py<=ry+rh?'move':null}
  function xform(P,x,y,shift){const s=ED.sel,s0=P.s0;const [rx,ry,rw,rh]=s.r;const cx=rx+rw/2+s0.tx,cy=ry+rh/2+s0.ty;
    if(P.hd==='move'){s.tx=s0.tx+x-P.x0;s.ty=s0.ty+y-P.y0;return}
    if(P.hd==='rot'){const a0=Math.atan2(P.y0-cy,P.x0-cx),a1=Math.atan2(y-cy,x-cx);let r=s0.rot+a1-a0;if(shift)r=Math.round(r/(Math.PI/12))*(Math.PI/12);s.rot=r;return}
    // corners scale around the centre, in the box's own turned axes
    const c=Math.cos(-s0.rot),n=Math.sin(-s0.rot);const lx=(x-cx)*c-(y-cy)*n,ly=(x-cx)*n+(y-cy)*c;const l0x=(P.x0-cx)*c-(P.y0-cy)*n,l0y=(P.x0-cx)*n+(P.y0-cy)*c;
    let sx=s0.sx*(l0x?lx/l0x:1),sy=s0.sy*(l0y?ly/l0y:1);if(!shift){const k=(Math.abs(sx/s0.sx)+Math.abs(sy/s0.sy))/2;sx=s0.sx*k*Math.sign(sx/s0.sx||1);sy=s0.sy*k*Math.sign(sy/s0.sy||1)}
    s.sx=Math.abs(sx)<0.05?0.05*Math.sign(sx||1):sx;s.sy=Math.abs(sy)<0.05?0.05*Math.sign(sy||1):sy}
  function commitSel(del){if(!ED||!ED.sel)return;const s=ED.sel;ED.sel=null;const i=s.i;const x=ED.cvs[i].getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,ED.w,ED.h);x.drawImage(s.backup,0,0);
    const moved=del||s.tx||s.ty||s.sx!==1||s.sy!==1||s.rot;if(!moved){draw();bar();return}
    push();const o={k:'x',r:s.r,m:selM(s).map(v=>Math.round(v*10000)/10000)};if(del)o.del=true;ED.layers[i].ops.push(o);drawOp(x,o);changed()}
  function cancelSel(){if(!ED||!ED.sel)return;const s=ED.sel;ED.sel=null;const x=ED.cvs[s.i].getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,ED.w,ED.h);x.drawImage(s.backup,0,0);draw();bar()}

  // keys while drawing (Mac: ⌘)
  // (capture phase: the Schedule's own ⌘Z must not also run while drawing)
  document.addEventListener('keydown',ev=>{if(!ED||!document.body.contains(ED.root))return;const t=ev.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;const k=ev.key.toLowerCase();
    if((ev.metaKey||ev.ctrlKey)&&k==='z'){ev.preventDefault();ev.stopImmediatePropagation();ev.shiftKey?redo():undo();return}
    if(ev.key==='Escape'&&ED.sel){ev.stopImmediatePropagation();cancelSel();return}if(ev.key==='Enter'&&ED.sel){commitSel();return}
    if((ev.key==='Backspace'||ev.key==='Delete')&&ED.sel){ev.preventDefault();commitSel(true)}},true);

  // layer controls (from the column beside the frame)
  function layerSet(i,k,v){if(!ED)return;const l=ED.layers[i];if(!l)return;if(k==='act'){commitSel();ED.act=i;setPref('layer',l.k);if(ED.tool==='photo'&&i>0)ED.tool='pencil';bar();return}
    push();if(k==='vis')l.vis=!!v;if(k==='op')l.op=Math.max(0,Math.min(1,+v));changed()}

  const css=`
.sbd{display:grid;grid-template-columns:58px minmax(0,1fr);min-height:0;flex:1}
.sbd-rail{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 6px;border-right:1.5px solid #111;background:#fff;overflow:auto}
.sbd-rail>button{width:42px;height:38px;display:flex;align-items:center;justify-content:center;border:1.5px solid transparent;background:#fff;color:#111;cursor:pointer;padding:0;flex:none}
.sbd-rail>button:hover{border-color:#111}.sbd-rail>button.on{background:#111;color:#fff;border-color:#111}.sbd-rail>button.on svg [stroke="#bd5103"]{stroke:#e0752a}
.sbd-sp{display:block;width:30px;border-top:1.5px solid #111;margin:4px 0;flex:none}
.sbd-figs{margin-top:auto;display:flex;flex-direction:column;gap:3px;padding-top:8px;width:46px}
.sbd-figs button{border:1.5px solid #111;background:#fff;color:#111;font:900 10px Lato,sans-serif;padding:5px 0;cursor:pointer}.sbd-figs button.on{background:#111;color:#fff}
.sbd-v{display:flex;flex-direction:column;gap:0;margin-top:4px}.sbd-v button{border-top-width:0}.sbd-v button:first-child{border-top-width:1.5px}
.sbd:not([data-tool="fig"]) .sbd-figs button.on{background:#fff;color:#111;box-shadow:inset 0 -3px 0 #bd5103}
.sbd-main{display:flex;flex-direction:column;min-width:0;background:#ece7df}
.sbd-bar{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;padding:9px 14px;background:#fff;border-bottom:1.5px solid #111}
.sbd-g{display:inline-flex;align-items:center;gap:5px}.sbd-g b{font:900 11px Lato,sans-serif;text-transform:capitalize;margin-right:3px}
.sbd-sz{width:28px;height:28px;border:1.5px solid #111;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}.sbd-sz i{display:block;border-radius:50%;background:#111}.sbd-sz.on{outline:2.5px solid #bd5103;outline-offset:1px}
.sbd-c{width:24px;height:24px;border:1.5px solid #111;cursor:pointer;padding:0}.sbd-c.on{outline:2.5px solid #bd5103;outline-offset:2px}
.sbd-tg{border:1.5px solid #111;background:#fff;color:#111;font:900 12px Lato,sans-serif;padding:5px 10px;cursor:pointer}.sbd-tg.on{background:#111;color:#fff}.sbd-tg:disabled{border-style:dashed;cursor:default;color:#111}
.sbd-stage{flex:1;display:flex;align-items:center;justify-content:center;padding:18px;min-height:0}
.sbd-fr{position:relative;width:min(100%,calc((100vh - 290px) * var(--ar,1.85)));max-width:1200px;background:#fff;border:1.5px solid #111;box-shadow:0 10px 26px rgba(0,0,0,.16)}
.sbd-fr canvas,.sbd-fr .sbd-on{position:absolute;inset:0;width:100%;height:100%;display:block}.sbd-on{opacity:.25;object-fit:cover;background:#fff}
.sbd-fr.onion{background:#fff}
.sbd-ov{touch-action:none;cursor:crosshair}.sbd[data-tool="sel"] .sbd-ov{cursor:default}.sbd[data-tool="fill"] .sbd-ov{cursor:cell}
.sbd-ft{display:flex;gap:8px;align-items:center;justify-content:center;padding:0 14px 14px;font:900 12px Lato,sans-serif;color:#111}
@media(max-width:700px){.sbd{grid-template-columns:1fr;grid-template-rows:auto auto}.sbd-rail{flex-direction:row;order:2;border-right:0;border-top:1.5px solid #111;overflow-x:auto;padding:6px;justify-content:flex-start}
 .sbd-sp{width:0;height:28px;border-top:0;border-left:1.5px solid #111;margin:0 4px}.sbd-figs{margin:0 0 0 6px;flex-direction:row;width:auto;padding:0;gap:3px}.sbd-figs button{padding:5px 7px}.sbd-v{flex-direction:row;margin:0 0 0 4px}.sbd-v button{border-top-width:1.5px;border-left-width:0}.sbd-v button:first-child{border-left-width:1.5px}
 .sbd-stage{padding:8px}.sbd-fr{width:100%}.sbd-bar{padding:7px 8px;gap:6px 10px}}`;
  {const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}

  window.GroveSBDraw={W,size,LAYERS,blankLayers,flatten,jpeg,cover,loadImg,forget,ready,mount,destroy,
    cur:()=>ED,state:()=>ED?state():null,setState,placeImage,layerSet,commit:()=>commitSel(),undo,redo,tool:setTool,
    _handles:()=>ED&&ED.sel?handles(ED.sel):[],busy:()=>!!P,dirty:()=>!!(ED&&ED.dirty),clean:()=>{if(ED)ED.dirty=false},refreshOnion:(u)=>{if(ED){ED.cfg.onion=u;onion()}},drawArrow,figure};
})();
