export default async function(page,ok,shot,errs){const OK=(c,l)=>ok(l,c);const W=ms=>page.waitForTimeout(ms);
  await page.evaluate(()=>GroveShell.tool('clear','Insurance'));await W(2500);
  OK(await page.isVisible('h1:text-is("Insurance")'),'Insurance tab');
  OK(await page.isVisible('nav >> text=Insurance')||await page.evaluate(()=>document.body.innerText.includes('Insurance')),'side menu has Insurance');
  // carry GL twice (on/off/on), school covers it
  const gl='.cl-g:has(b:text-is("General liability")) label:has-text("Carried") input';
  for(let k=0;k<3;k++){await page.click(gl);await W(500)}
  const cfg=()=>page.evaluate(()=>(GroveShell.handle().get('clear').d||{}).ins||{});
  let I=await cfg();OK(I.pol.gl.on===true,'GL carried');
  OK(await page.isVisible('text=Vendors who need a certificate get the school’s.'),'school covers it by default on NYU');
  await page.click('.cl-g:has(b:text-is("General liability")) label:has-text("School covers it") input');await W(500);
  await page.fill('.cl-g:has(b:text-is("General liability")) label:has-text("Carrier") input','Front Row Insurance');await page.press('.cl-g:has(b:text-is("General liability")) label:has-text("Carrier") input','Tab');await W(500);
  I=await cfg();OK(I.pol.gl.sc===false&&I.pol.gl.carrier==='Front Row Insurance','own policy details');
  // certificate request (the sample already has the school's own)
  const n0=await page.evaluate(()=>{let n=0;for(const [,r] of GroveShell.handle().records)if(r&&!r.x&&r.t==='cli')n++;return n});
  for(let k=0;k<2;k++){await page.click('button:text-is("+ Certificate request")');await W(600)}
  const R=()=>page.evaluate(()=>{const o=[];for(const [id,r] of GroveShell.handle().records)if(r&&!r.x&&r.t==='cli'&&r.d)o.push(Object.assign({id},r.d));return o});
  let L=await R();OK(L.length===n0+2,'two requests');
  const ven=await page.evaluate(()=>{for(const [id,r] of GroveShell.handle().records)if(r&&!r.x&&r.t==='nd'&&r.d&&r.d.src==='rent'&&r.d.from)return r.d.from;return null});
  const v=ven||'Hand Held Films';
  await page.fill('input[aria-label=Vendor] >> nth=0',v);await page.press('input[aria-label=Vendor] >> nth=0','Tab');await W(500);
  await page.fill('input[aria-label="Name on the certificate"] >> nth=0','Clementine Films LLC');await page.press('input[aria-label="Name on the certificate"] >> nth=0','Tab');await W(500);
  await page.click('tr:has(input[value="'+v+'"]) button:text-is("Requested")');await W(500);await page.click('tr:has(input[value="'+v+'"]) button:text-is("Received")');await W(500);
  L=await R();OK(L.find(x=>x.ven===v).st===3,'status stepped twice');
  OK(await page.evaluate(v=>GroveClear.coiPending(v),v),'pending until sent');
  if(ven){await page.evaluate(()=>GroveShell.tool('needs'));await W(2000);OK(await page.isVisible('.nx-lk:has-text("Certificate Not Sent")'),'COI link on the rental in Needs');await shot('i2-needs');await page.evaluate(()=>GroveShell.tool('clear','Insurance'));await W(1500)}
  await page.click('tr:has(input[value="'+v+'"]) button:text-is("Sent to vendor")');await W(600);
  OK(!(await page.evaluate(v=>GroveClear.coiPending(v),v)),'sent: no longer pending');
  await page.click('button[aria-label=Remove] >> nth=-1');await W(300);await page.click('button:text-is("Remove?")');await W(600);
  L=await R();OK(L.length===n0+1,'removed one');
  await shot('i1-insurance');
  await page.evaluate(()=>GroveShell.tool('budget'));await W(1000);await page.evaluate(()=>GroveShell.tool('clear','Insurance'));await W(1500);OK(await page.isVisible('h1:text-is("Insurance")'),'back on Insurance');
}
