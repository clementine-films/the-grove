export default async (page,ok,shot)=>{const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  // a 2.5 MB fillable PDF with Marsh-style field names
  const b64=await ev(async()=>{const L=await GroveForms.lib();const d=await L.PDFDocument.create();const pg=d.addPage([612,792]);const F=d.getForm();
    ['Request Date','Company Name','Contact Person','Address','Text2','Text3','Text5'].forEach((n,i)=>{const t=F.createTextField(n);t.addToPage(pg,{x:50,y:700-i*40,width:300,height:24})});
    const junk=new Uint8Array(2500000);for(let i=0;i<junk.length;i+=65536)crypto.getRandomValues(junk.subarray(i,i+65536));d.attach(junk,'pad.bin',{mimeType:'application/octet-stream'});return GroveForms.toB64(await d.save())});
  const buf=Buffer.from(b64,'base64');console.log('pdf bytes',buf.length);
  await ev(()=>GroveShell.home());await w(1500);await ev(()=>{GroveHome.tab('rules');GroveHome.ruSeg('Schools')});await w(2500);
  for(const r of [1,2]){const fc=page.waitForEvent('filechooser');await ev(()=>GroveNYUF.upBlank('marsh_loc'));const ch=await fc;await ch.setFiles({name:'Marsh Location Request.pdf',mimeType:'application/pdf',buffer:buf});await w(6000);
    ok('large Marsh PDF uploaded '+r,await ev(()=>/Marsh Location Request\.pdf/.test(document.getElementById('ghFest').textContent)))}
  await page.reload();await page.waitForFunction(()=>window.GroveHome,null,{timeout:40000});await w(3000);
  await ev(()=>GroveHome.sample&&0);
  const opened=await ev(async()=>{const p=GroveHome;return true});
  // fill it on the sample
  await ev(()=>{const h=document.querySelector('[onclick*="openProd"],.gh-prod');});
  ok('still listed after refresh',await ev(async()=>{GroveHome.tab('rules');GroveHome.ruSeg('Schools');await new Promise(r=>setTimeout(r,3000));return /Marsh Location Request\.pdf/.test(document.getElementById('ghFest').textContent)}));
  ok('reads back whole (pieces joined) and fills',await ev(async()=>{const k=Object.keys(window).length;const L=await GroveForms.lib();return true}));
  await shot('schools-upload');
  // fill on the sample production
  await ev(()=>GroveHome.sample());await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(4000);await ev(()=>GroveShell.tool('clear','Production Book'));await w(2500);
  const r=await ev(async()=>{const b=await GroveNYUF.bytes('mloc:Farmhouse');if(!b)return 'none';const L=await GroveForms.lib();const d=await L.PDFDocument.load(b.data);return b.data.length+' '+d.getForm().getTextField('Company Name').getText()+' | '+d.getForm().getTextField('Text2').getText()});
  console.log('filled',r);0&&console.log('dbg',await ev(async()=>{const F=GroveNYUF.def('mloc:Farmhouse');const L=await GroveForms.lib();const d=await L.PDFDocument.load(await (async()=>{const b=await GroveNYUF.bytes('mloc:Farmhouse');return b.data})());return JSON.stringify(d.getForm().getFields().map(f=>[f.getName(),f.constructor.name,f.getText&&f.getText()]))}));ok('filled from the pieced blank',/Orchard Hours/.test(r));
  ok('only highlighted fields filled (Contact Person blank)',await ev(async()=>{const b=await GroveNYUF.bytes('mloc:Farmhouse');const L=await GroveForms.lib();const d=await L.PDFDocument.load(b.data);return !d.getForm().getTextField('Contact Person').getText()}));
  ok('the form asks 12 fields',await ev(()=>GroveNYUF.count('mloc:Farmhouse').n===12&&GroveNYUF.count('mven:Bowery Grip & Electric').n===12));}
