export default async (page,ok,shot)=>{const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
 await ev(()=>GroveShell.tool('clear','Production Book'));await w(2500);
 for(const k of ['mloc:Farmhouse','mven:Bowery Grip & Electric']){await ev(k=>GroveNYUF.open(k),k);await w(900);const v=await ev(()=>document.querySelector('.nf-fr[data-f="de"] textarea').value);console.log(k,'→',v);ok('description: title, dates, director '+k,/^Orchard Hours, December 10, 2026 – December 14, 2026, Max Reyes$/.test(v))}
 await shot('marsh');}
