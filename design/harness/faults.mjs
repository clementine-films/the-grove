// 4.15 live print faults (Dec 21): nested split keeps every row, a busy Production Timeline prints whole, "Passed" on one line,
// Final Credits split by line, Decision Brief's response and Quick Fixes stay whole.  STEPS=./faults.mjs node jb.mjs out
import fs from 'fs';
export default async function(page,ok,shot,errs){const out=process.argv[2];const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);
 const pdf=async n=>{await page.emulateMedia({media:'print'});await ev(()=>document.body.classList.add('printing'));fs.writeFileSync(`${out}/${n}.pdf`,await page.pdf({preferCSSPageSize:true,printBackground:true}));await ev(()=>{document.body.classList.remove('printing');document.getElementById('prbody').innerHTML=''});await page.emulateMedia({media:null})};
 const put=async()=>ev(()=>{let b=document.getElementById('prbody');if(!b){b=document.createElement('div');b.id='prbody';document.body.appendChild(b)}b.innerHTML='';window.__P.forEach(p=>b.appendChild(p))});
 // (1) nested blocks at every height
 const r1=await ev(async()=>{const bad=[];let n=0;for(let sp=0;sp<=960;sp+=8)for(const deep of [0,1]){
   const row=i=>`<p class="q" style="margin:0;height:30px">Q${i}</p>`;const inner=`<h3>H</h3>${Array.from({length:50},(_,i)=>row(i)).join('')}`;
   const h=`<section class="prpage portrait"><div style="height:${sp}px"></div><div>${deep?`<div>${inner}</div>`:inner}</div></section>`;const P=await GrovePrint.build(h,{});n++;
   const got=P.flatMap(p=>[...p.querySelectorAll('.q')].map(x=>x.textContent)).join();const heads=P.reduce((a,p)=>a+p.querySelectorAll('h3').length,0);
   if(got!==Array.from({length:50},(_,i)=>'Q'+i).join()||heads!==1)bad.push([sp,deep,got.split(',').length,heads])}return {n,bad:bad.slice(0,6),k:bad.length}});
 ok(`nested split: ${r1.n} layouts, ${r1.k} lose something ${JSON.stringify(r1.bad)}`,!r1.k);
 // (2) a busy Production Timeline
 await ev(()=>GroveShell.tool('tl','Print'));await w(1500);
 const busy=await ev(async()=>{const h=GroveShell.handle();const add=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
   const r=JSON.parse(JSON.stringify(GroveTL._rec?GroveTL._rec(h):(h.get('tl')||{}).d||{}));r.ms=r.ms||[];for(let i=0;i<70;i++)r.ms.push({id:'bz'+i,name:'Busy milestone number '+i,imp:'desk',stage:i%7===0?'post':'pre',own:['Director'],d:add('2026-11-02',i),...(i%9===0?{d2:add('2026-11-02',i+6)}:{})});
   h.put('tl',{t:'tl',ar:'tl',w:['tl'],d:r});await new Promise(z=>setTimeout(z,900));const L=GroveTL.items(h,{ctx:GroveTL.ctxOf(h)});return L.filter(x=>/Busy/.test(x.name)).length});
 const r2=await ev(async()=>{const s=GroveTL._src();window.__P=await GrovePrint.build(s.h,s.opt);await new Promise(z=>setTimeout(z,50));const seen=new Set(),cut=[],blank=[];
   const hs=document.createElement('div');hs.style.cssText='position:absolute;left:0;top:0;width:1100px';document.body.appendChild(hs);
   window.__P.forEach((p,i)=>{hs.appendChild(p);const c=p.querySelector('.pgc').getBoundingClientRect(),v=(p.querySelector('.tl-sc')||p).getBoundingClientRect();const its=[...p.querySelectorAll('.tl-it .lb')];let vis=0;for(const x of its){const b=x.getBoundingClientRect();if(b.bottom>c.bottom+1)continue;vis++;const inR=b.right<=Math.min(c.right,v.right)+1&&b.left>=v.left-1;if(inR)seen.add(x.textContent);else cut.push([i+1,x.textContent.slice(0,40),Math.round(b.right-Math.min(c.right,v.right))])}if(!vis)blank.push(i+1)});hs.remove();
   const L=GroveTL.items(GroveShell.handle(),{ctx:GroveTL.ctxOf(GroveShell.handle())}).filter(x=>x.d);const miss=L.filter(x=>![...seen].some(t=>t.includes(x.name))).map(x=>x.name);return {pages:window.__P.length,blank,cut:cut.slice(0,5),miss:miss.slice(0,6),missN:miss.length,of:L.length}});
 ok(`busy timeline (${busy} added): ${JSON.stringify(r2)}`,busy===70&&!r2.blank.length&&!r2.missN);await put();await pdf('timeline');
 // (3) (4) the Squeeze Report and the Decision Brief
 await ev(()=>GroveShell.tool('hat','The Squeeze Report'));await w(2500);
 const hk=async(name,js)=>{await ev(()=>{window.__B=GrovePrint.build;window.__G=null;GrovePrint.build=null});await ev(()=>{GrovePrint.build=window.__B});return ev(js)};
 const r3=await ev(async()=>{const mk=t=>`<section class="prpage portrait zp"><table class="zp-t zp-dt"><tbody>${t}</tbody></table></section>`;
   const tr=[...document.querySelectorAll('.zp-dt td')].length;const cls=[...document.querySelectorAll('.zp-dt tr:not(.pb)')].map(x=>x.cells[3]).filter(Boolean).map(x=>x.className)[0]||'';
   const P=await GrovePrint.build(mk(`<tr><td><span class="zp-tk">Schedule</span></td><td>AD</td><td><b>${'A long decision title that takes all the room there is '.repeat(4)}</b></td><td class="${cls}">Passed</td><td>${'Recommended · B · another long answer that takes the room '.repeat(4)}</td></tr>`),{});
   const td=P[0].querySelectorAll('td')[3];const h=document.createElement('div');h.style.cssText='position:absolute;left:0;top:0';document.body.appendChild(h);h.appendChild(P[0]);const g=document.createRange();g.selectNodeContents(td.firstChild);const n=new Set([...g.getClientRects()].map(x=>Math.round(x.top))).size;h.remove();return {tr,cls,lines:n}});
 ok(`"Passed" on one line: ${JSON.stringify(r3)}`,r3.tr&&r3.lines===1);
 const split=async(label,sel,html)=>{const r=await ev(async([sel,html])=>{const bad=[];for(let sp=0;sp<=960;sp+=16){const P=await GrovePrint.build(`<section class="prpage portrait zp"><div style="height:${sp}px"></div>${html}</section>`,{});const on=P.filter(p=>p.querySelector(sel)).length;if(on!==1)bad.push([sp,on])}return bad},[sel,html]);ok(`${label} stays whole, ${r.length} splits ${JSON.stringify(r.slice(0,3))}`,!r.length)};
 // the real blocks, as the tool prints them
 const pr=async sel=>{await ev(()=>{window.__H=[];const b=GrovePrint.build;window.__ob=b});return ev(async sel=>{const orig=GrovePrint.print;let src=null;GrovePrint.print=s=>{src=s};const b=document.createElement('i');const id=GroveHat.squeeze().decisions[0].id;b.dataset.id=id;b.dataset.a=sel==='.zp-2'?'prsq':'dbprint';document.getElementById('main').appendChild(b);b.click();await new Promise(r=>setTimeout(r,300));b.remove();GrovePrint.print=orig;if(!src)return '';const t=document.createElement('div');t.innerHTML=src().h;const x=t.querySelector(sel);return x?x.outerHTML:''},sel)};
 for(const [l,s] of [['Decision Brief response','.zp-resp'],['Quick Fixes / Room Found','.zp-2']]){const h=await pr(s);if(!h){ok(l+': block not found',false);continue}await split(l,s,h)}
 // Final Credits: long credits run on, line by line
 await ev(()=>GroveShell.tool('deliv'));await w(2000);
 const r4=await ev(async()=>{const o=GroveCredits.plainText;const N=160;GroveCredits.plainText=()=>Array.from({length:N},(_,i)=>i%9===8?'':`Credit line ${i}`).join('\n');let src=null;const p0=GrovePrint.print;GrovePrint.print=s=>{src=s};let D=null;const h=GroveShell.handle();
const id=GroveDeliv.draft('Fault test','',[{n:'Final credits'}]);await new Promise(z=>setTimeout(z,600));D=GroveDeliv._rec().dl.find(d=>d.id===id);const ids=D?D.items.map(i=>i.n+'='+i.src).join():'';let P=[];if(D){const it=D.items[0];const had=D.items.some(i=>i.src==='p:credits');GroveDeliv.print('paper',D.id);for(let i=0;i<40&&!src;i++)await new Promise(z=>setTimeout(z,100));const s=src&&src();const t=document.createElement('div');t.innerHTML=s.h;P=await GrovePrint.build(s.h,{});var hadC=had}
   GroveCredits.plainText=o;GrovePrint.print=p0;const lim=P.map(p=>{const h2=document.createElement('div');h2.style.cssText='position:absolute;left:0;top:0';document.body.appendChild(h2);h2.appendChild(p);const c=p.querySelector('.pgc').getBoundingClientRect();const w=document.createTreeWalker(p.querySelector('.pgc'),4);const got=[];while(w.nextNode()){const n=w.currentNode;if(!/Credit line/.test(n.textContent))continue;let i=0;for(const ln of n.textContent.split('\n')){const g=document.createRange();if(/^Credit line/.test(ln)){g.setStart(n,i);g.setEnd(n,i+ln.length);const b=g.getBoundingClientRect();if(b.bottom<=c.bottom+1)got.push(ln)}i+=ln.length+1}}h2.remove();return got}).flat();
   return {D:!!D,hadC,ids:ids.slice(0,200),pages:P.length,seen:new Set(lim).size,want:Array.from({length:N},(_,i)=>i).filter(i=>i%9!==8).length}});
 ok(`Final Credits: ${JSON.stringify(r4)}`,r4.D&&r4.seen===r4.want);
}
