// 4.15 group 3 (Dec 21): Close-Out print. STEPS=./prints6.mjs node jb.mjs out   (W=1440 / 1280 / 390; BLANK=1)
export default async function(page,ok,shot,errs){const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const L=s=>page.locator(s);const B=!!process.env.BLANK;
 const cap=async fn=>{await ev(()=>{window.__s=null;window.__o=window.__o||GrovePrint.print;GrovePrint.print=s=>{window.__s=s}});await fn();await page.waitForFunction(()=>window.__s,null,{timeout:8000});
  return ev(async()=>{GrovePrint.print=window.__o;const s=window.__s();const P=await GrovePrint.build(s.h,s.opt||{});const T=P.map(p=>p.textContent.replace(/\s+/g,' '));const h=document.createElement('div');h.id='pp';h.style.cssText='position:absolute;left:0;top:0;z-index:99999;background:#888';P.forEach(p=>h.appendChild(p));document.body.appendChild(h);
   const bad=[];P.forEach((p,i)=>{const C=p.querySelector('.pgc').getBoundingClientRect();p.querySelectorAll('.pgc *').forEach(x=>{const r=x.getBoundingClientRect();if(r.bottom>C.bottom+2||r.right>C.right+2||r.left<C.left-2)bad.push(i+1+':'+x.className)})});
   const red=h.querySelector('.hz-clk .hz-lt h2');const secs=[...h.querySelectorAll('.hz-js.hz-a h3')].map(x=>x.textContent);
   return {n:P.length,all:T.join(' '),bad:[...new Set(bad)].slice(0,5),file:s.file,late:[...h.querySelectorAll('.hz-lt .hz-ji')].map(x=>x.textContent),box:[...h.querySelectorAll('.hz-clk .hz-ji b')].map(x=>x.textContent),below:[...h.querySelectorAll('.hz-jc .hz-ji b')].map(x=>x.textContent),secs,red:red&&getComputedStyle(red).backgroundColor,bw:P[0].classList.contains('bw'),pick:h.querySelectorAll('.hz-bt4').length}})};
 const drop=()=>ev(()=>document.getElementById('pp')?.remove());
 if(B){const id=await ev(()=>GroveData.create({title:'Blank Prints',start:'pre'}));await ev(id=>GroveShell.open(id),id);await w(5000)}
 const open=async()=>{await ev(()=>GroveShell.tool('wrap','Close-Out'));await w(1500)};const go=()=>L('.wr-top button:text-is("Print")').click();
 await open();let r=await cap(go);await shot('6-print');ok(`fits: ${r.n} page(s) ${r.bad}`,r.n>0&&!r.bad.length);ok('file name '+r.file,/Close.?Out/.test(r.file));await drop();
 if(B){ok('blank says so',/Nothing Open/.test(r.all));ok('no box, no sections',!r.box.length&&!r.secs.length);return}
 console.log(JSON.stringify({secs:r.secs,late:r.late,box:r.box,pick:r.pick}));
 ok('undated jobs sit below in sections',r.secs.length>2&&r.below.length>5);ok('returns are one line',r.box.concat(r.below).filter(x=>/still out/.test(x)).length===1);
 const f=await ev(()=>{const F=GroveWrap._facts();return {out:F.out.map(x=>x.n),n:F.out.length+(F.school?1:0),mon:F.money.length,sig:F.sig.length,bought:F.bought.length}});
 ok('no returned item listed',!f.out.some(n=>r.box.concat(r.below).includes(n)));ok('count right',r.all.includes(`Return ${f.n} thing`));ok('every signature',f.sig>0);ok('bought rows '+r.pick,r.pick===f.bought);
 // dates she types: late, this week, later, none; each prints once and in its place
 const iso=n=>ev(n=>{const d=new Date();d.setDate(d.getDate()+n);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`},n);
 const D={'Zed late':-3,'Zed today':0,'Zed week':7,'Zed after':8,'Zed none':null};
 const old=await ev(()=>GroveWrap.rec());
 for(const [n,k] of Object.entries(D)){await ev(n=>GroveWrap.dlAdd(n),n);await w(500);if(k!=null){const id=await ev(n=>GroveWrap.rec().dl.find(x=>x.n===n).id,n);await ev(([id,v])=>GroveWrap.dl(id,'d',v),[id,await iso(k)]);await w(400)}}
 for(let i=0;i<2;i++){r=await cap(go);ok(`#${i+1} late named late`,r.late.some(x=>/Zed late/.test(x))&&!r.late.some(x=>/Zed (today|week|after|none)/.test(x))&&/3 Days Late/.test(r.all));ok(`#${i+1} today, week and later`,/Today\s*Zed today|TodayZed today/.test(r.all.replace(/ +/g,' '))||r.box.includes('Zed today'));
  ok(`#${i+1} each once`,Object.keys(D).every(n=>r.all.split(n).length===2));ok(`#${i+1} no date sits below`,r.below.includes('Zed none')&&!r.box.includes('Zed none'));ok(`#${i+1} headings`,/Late/.test(r.all)&&/Due This Week/.test(r.all)&&/Due Later/.test(r.all));ok(`#${i+1} late is red`,r.red==='rgb(176, 0, 18)');ok(`#${i+1} fits ${r.bad}`,!r.bad.length);await shot('6-dated');await drop();await ev(()=>GroveShell.tool('sched'));await w(900);await open()}
 // done leaves the print
 const id=await ev(()=>GroveWrap.rec().dl.find(x=>x.n==='Zed late').id);await ev(id=>GroveWrap.dl(id,'done',true),id);await w(500);r=await cap(go);ok('done leaves the print',!/Zed late/.test(r.all));await drop();
 // a bought item with an answer leaves; close by shows
 const bid=await ev(()=>GroveWrap._facts().bought[0].id);await ev(b=>GroveWrap.end(b,'kept'),bid);await ev(v=>GroveWrap.set('close',v),await iso(12));await w(600);r=await cap(go);ok('answered item leaves',r.pick===f.bought-1);ok('close by',/Close By/.test(r.all));await drop();
 // thirty late deadlines and a long section run on
 for(let i=0;i<30;i++)await ev(([i,v])=>{GroveWrap.dlAdd('Long '+i);const x=GroveWrap.rec().dl.find(y=>y.n==='Long '+i);if(x)GroveWrap.dl(x.id,'d',v)},[i,await iso(-1)]);await w(1500);r=await cap(go);const n=[...Array(30).keys()].filter(i=>new RegExp('Long '+i+'(?!\\d)').test(r.all)).length;ok(`long box carries on: ${n} of 30, ${r.n} pages ${r.bad}`,n===30&&!r.bad.length&&/Late · Continued/.test(r.all));await shot('6-long');await drop();
 // Black & White
 for(const on of [true,false]){await ev(v=>GrovePrint.setBW(v),on);await w(500);await open();r=await cap(go);ok('Black & White '+on,r.bw===on);if(on)await shot('6-bw');await drop()}
 // refresh
 await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:30000});await w(4000);await open();r=await cap(go);ok('after a refresh',/Zed today/.test(r.all)&&!r.bad.length);await drop();
 // someone without money
 ok('Wrap Book gets the same pages',await ev(async()=>{const s=GroveWrap._src('close');const P=await GrovePrint.build(s.h,s.opt);return P.length>0&&P.some(p=>p.querySelector('.hz-js'))}));
 ok('no sideways scroll',await ev(()=>document.documentElement.scrollWidth-innerWidth)<=1);ok('no page errors '+errs.slice(0,2),!errs.length)}
