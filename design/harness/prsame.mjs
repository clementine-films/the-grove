// Every report on Print & Reports, page by page and item by item, written to pp/<PORT>.json: run it on the version before (8003) and on this one
// (8000), then compare the two files. A look build must not change a print (Stage C 2, Dec 28).  PORT=8003 CLOCK=12 STEPS=./prsame.mjs node jb.mjs out
import fs from 'fs';
export default async(p,ok)=>{fs.mkdirSync('pp',{recursive:true});const ev=(f,a)=>p.evaluate(f,a);await ev(()=>GroveShell.tool('sched','Print & Reports'));await p.waitForTimeout(2500);const T=process.env.PORT;const L=await ev(()=>[...document.querySelectorAll('.prr')].map(x=>x.textContent.trim()));const o={};
 for(const x of await p.locator('.prr input:checked').all())await x.click().catch(()=>0);
 for(let i=0;i<L.length;i++){await p.locator('.prr input').nth(i).click();await p.waitForTimeout(3500);
  o[L[i]]=await ev(()=>[...document.querySelectorAll('#prPages .prpage')].map(g=>{const c=g.querySelector('.pgc')||g;const b=[...g.querySelectorAll('*')].filter(x=>x.children.length===0&&x.textContent.trim()).map(x=>{const s=getComputedStyle(x);let X=0,Y=0,q=x;while(q&&q!==g){X+=q.offsetLeft||0;Y+=q.offsetTop||0;q=q.offsetParent}return [x.textContent.trim().slice(0,30),x.offsetWidth,x.offsetHeight,s.fontSize,s.fontWeight,s.fontFamily.slice(0,12),s.color,s.backgroundColor,s.textTransform]});return b}));
  await p.locator('.prr input').nth(i).click();await p.waitForTimeout(500)}
 fs.writeFileSync('pp/'+T+'.json',JSON.stringify(o));ok('read '+L.length,true)}
