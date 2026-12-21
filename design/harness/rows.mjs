// no print loses a row: every table row in what was asked for is on the pages, with the space above it varied so tables start at every height
export default async function(page,ok,shot,errs){
 await page.evaluate(()=>GroveShell.tool('sched','Print & Reports'));await page.waitForTimeout(1500);
 const r=await page.evaluate(async()=>{const bad=[];let n=0;
  for(let sp=0;sp<=700;sp+=23)for(const bw of [false,true]){const tb=(k,c)=>`<h3>T${k}</h3><table class="rt"><thead><tr><th>ID</th><th>Name</th></tr></thead><tbody>${Array.from({length:c},(_,i)=>`<tr><td>R${k}-${i}</td><td>${'word '.repeat(1+(i*7)%40)}</td></tr>`).join('')}</tbody></table>`;
   const h=`<section class="prpage portrait"><div style="height:${sp}px"></div>${tb(1,3)}${tb(2,40)}${tb(3,1)}${tb(4,2)}</section>`;
   const P=await GrovePrint.build(h,{bw});n++;const got=P.map(p=>[...p.querySelectorAll('tbody tr')].map(x=>x.cells[0].textContent)).flat();
   const want=[];[[1,3],[2,40],[3,1],[4,2]].forEach(([k,c])=>{for(let i=0;i<c;i++)want.push(`R${k}-${i}`)});if(got.join()!==want.join())bad.push([sp,bw,want.filter(x=>!got.includes(x)).join(' ')])}
  return {n,bad}});
 ok(`${r.n} layouts, rows lost: ${JSON.stringify(r.bad).slice(0,300)}`,!r.bad.length)}
