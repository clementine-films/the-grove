// every house print: builds, screenshots its pages, checks nothing is cut off or lost off the page's edge
import fs from 'fs';

export const T=[['needs',,'GroveNeeds.printDay()','needs'],['needs','To Do','GroveNeeds.printTodo()','todo'],['needs','Returns','GroveNeeds.printRet()','returns'],['people','Contact List','GrovePeople.printCL()','contact'],['clear',,'GroveClear.printLog()','clear'],['clear',,"GrovePlace.print('pitch')",'pitch'],['clear',,"GrovePlace.print('obl')",'obl'],
 ['rights',,"GroveRights.print('sum')",'chain'],['rights',,"GroveRights.print('idx')",'docindex'],['deliv',,"GroveDeliv.print('pw')",'pw'],['deliv',,"GroveDeliv.print('as')",'assets'],['deliv',,"GroveDeliv.print('list',(GroveDeliv._dl&&GroveDeliv._dl())||'')",'delivery'],
 ['fest',,"GroveFest.print('plan')",'festplan'],['fest',,"GroveFest.print('rs')",'rulesheet'],['fest',,"GroveFest.print('subs')",'subs'],['fest',,"GroveFest.print('cmp')",'compare'],['hat',,'GroveHat.print()','brief'],
 ['postsch',,"GrovePost.print('cal')",'postcal'],['postsch',,"GrovePost.print('turn')",'turnover'],['postsch',,"GrovePost.print('drives')",'drives'],['postsch',,"GrovePost.print('adr')",'adr'],['postsch',,"GrovePost.print('vfx')",'vfx'],
 ['wrap',,'GroveWrap.printClose()','closeout'],['wrap',,'GroveWrap.printTime()','time'],['wrap',,'GroveWrap.printCast()','wcast'],['sb','Print','GrovePrint.print(GroveSB._src)','sb'],['tl','Print','GrovePrint.print(GroveTL._src)','tl'],
 ['sched','Print & Reports',"prQuick('cal',{})",'cal'],['sched','Print & Reports',"prQuick('cast',{})",'cast'],['sched','Print & Reports',"prQuick('els',{})",'els']];
export default async function(page,ok,shot,errs){const out=process.argv[2],blank=!!process.env.BLANK,only=process.env.ONLY?process.env.ONLY.split(','):null;
 if(blank){const id=await page.evaluate(()=>GroveData.create({title:'Blank test'}));await page.evaluate(id=>GroveShell.open(id),id);await page.waitForFunction(()=>GroveShell.handle(),null,{timeout:30000});await page.waitForTimeout(2500)}
 if(process.env.SEED)await page.evaluate(fs.readFileSync(process.env.SEED,'utf8'));
 if(process.env.BW)await page.evaluate(()=>{const w=wmCfgB();w.bw=true;wmSave(w)});
 await page.evaluate(()=>{window.print=()=>{window.__P=1}});
 for(const [t,p,js,n] of T){if(only&&!only.includes(n))continue;await page.evaluate(([t,p])=>{try{GroveShell.tool(t,p)}catch(e){}},[t,p]);await page.waitForTimeout(1000);
  await page.evaluate(js=>{window.__P=0;window.__x='';try{const r=eval(js);if(r&&r.catch)r.catch(e=>window.__x=String(e.stack||e))}catch(e){window.__x=String(e.stack||e)}},js);
  try{await page.waitForFunction(()=>window.__P||window.__x,null,{timeout:blank?4000:15000})}catch(e){}
  const r=await page.evaluate(()=>{const b=document.getElementById('prbody');const P=b?[...b.querySelectorAll(':scope>.pgx')]:[];b&&(b.style.cssText='display:block;position:fixed;inset:0;z-index:99999;overflow:auto;background:#777');const bad=[];
    P.forEach((p,i)=>{const c=p.querySelector('.pgc'),R=c.getBoundingClientRect(),pr=p.getBoundingClientRect();for(const x of c.querySelectorAll('*')){const q=x.getBoundingClientRect();if(!q.width||!q.height||x.closest('.tl-sc'))continue;if(q.right>R.right+2||q.bottom>R.bottom+1){bad.push(`p${i+1} ${x.tagName}.${String(x.className).slice(0,20)} "${x.textContent.trim().slice(0,30)}" +${Math.round(Math.max(q.right-R.right,q.bottom-R.bottom))}`);if(bad.length>3)break}}});
    return {n:P.length,x:window.__x,bad,un:/undefined|NaN|\[object|null/.test(P.map(p=>p.querySelector('.pgc').innerText).join(' ')),hs:P.filter(p=>p.classList.contains('hs')).length}});
  if(blank&&!r.n){ok(`${n}: nothing to print ${r.x}`,!r.x);await page.waitForTimeout(500);continue}
  ok(`${n}: ${r.n} pages, ${r.hs} house ${r.un?'UNDEFINED TEXT':''} ${r.bad.join(' | ')} ${r.x}`,r.n&&!r.bad.length&&!r.un&&!r.x);
  if(r.n){await page.emulateMedia({media:'print'});await page.evaluate(()=>document.getElementById('prbody').style.cssText='');fs.writeFileSync(`${out}/${n}.pdf`,await page.pdf({preferCSSPageSize:true,printBackground:true}));await page.emulateMedia({media:null})}
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await page.waitForTimeout(450)}}
