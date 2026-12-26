// Step 2 · Forms: categories, drag, combine (packet live / frozen), blanks to bring (+ Add form, Every day),
// written form editor (B I U S, font, size, Signature / Initials / Date lines, tokens), seal stamp corner, PDF.
import fs from 'fs';
export default async function(page,ok,shot,errs){
  const OK=(c,l)=>ok(l,c);
  const W=ms=>page.waitForTimeout(ms);
  const recs=t=>page.evaluate(t=>{const o=[];for(const [id,r] of GroveShell.handle().records)if(r&&!r.x&&r.t===t&&r.d)o.push(Object.assign({id},r.d));return o},t);
  const cfg=()=>page.evaluate(()=>{const r=GroveShell.handle().get('clear');return r&&r.d||{}});
  await page.evaluate(()=>GroveShell.tool('clear','Forms'));await W(2500);
  // make three written forms so there is something to file and combine
  const mk=async n=>{await page.evaluate(()=>GroveClear.fmake('text'));await W(900);await page.fill('input[aria-label="Form name"]',n);await page.press('input[aria-label="Form name"]','Tab');await W(500);await page.evaluate(()=>GroveClear.fpick(null));await W(500)};
  await mk('Confidentiality Agreement');await mk('Crowd Release');await mk('Parking Notice');
  OK(await page.isVisible('text=All forms')&&await page.isVisible('text=Blank forms to bring'),'two tabs');
  await shot('f1-list');
  // + Category, twice
  for(const n of ['Releases','On set']){await page.click('button:text-is("+ Category")');await W(500);OK(await page.isVisible('#clCatN'),'rename modal '+n);await page.fill('#clCatN',n);await page.click('.clp button:text-is("Save")');await W(600)}
  let c=await cfg();OK((c.cats||[]).map(x=>x.n).join('|')==='Releases|On set','categories saved: '+JSON.stringify(c.cats));
  // reorder twice (down, then up)
  await page.click('button[aria-label="Move Releases down"]');await W(500);c=await cfg();OK(c.cats[0].n==='On set','moved down');
  await page.click('button[aria-label="Move Releases up"]');await W(500);c=await cfg();OK(c.cats[0].n==='Releases','moved up');
  // file by the row select, twice
  const F=await recs('clf');const conf=F.find(f=>f.n==='Confidentiality Agreement'),crowd=F.find(f=>f.n==='Crowd Release'),park=F.find(f=>f.n==='Parking Notice');
  const rel=c.cats[0].id,onset=c.cats[1].id;
  for(let k=0;k<2;k++){await page.evaluate(([id,v])=>{const s=[...document.querySelectorAll('select[aria-label=Category]')].find(x=>x.getAttribute('onchange').includes(id));s.value=v;s.dispatchEvent(new Event('change'))},[crowd.id,k?rel:onset]);await W(500)}
  OK((await recs('clf')).find(f=>f.id===crowd.id).cat===rel,'filed by select (changed twice)');
  // drag Parking Notice onto "On set", then again onto Releases
  const drag=async(id,cat)=>page.evaluate(([id,cat])=>{const tr=[...document.querySelectorAll('tr.r')].find(t=>t.getAttribute('ondragstart').includes(id));const dt=new DataTransfer();tr.dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer:dt}));
    const z=[...document.querySelectorAll('.cl-dz')].find(x=>x.getAttribute('ondrop').includes(`'${cat}'`));z.dispatchEvent(new DragEvent('dragover',{bubbles:true,cancelable:true,dataTransfer:dt}));z.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt}))},[id,cat]);
  await drag(park.id,onset);await W(600);OK((await recs('clf')).find(f=>f.id===park.id).cat===onset,'dragged into On set');
  await drag(park.id,rel);await W(600);OK((await recs('clf')).find(f=>f.id===park.id).cat===rel,'dragged again into Releases');
  await drag(park.id,'');await W(600);OK(!(await recs('clf')).find(f=>f.id===park.id).cat,'dragged back to Unfiled');
  // collapse / reopen a category twice
  for(let k=0;k<2;k++){await page.click('summary:has-text("Releases")');await W(300);OK(!(await page.evaluate(()=>[...document.querySelectorAll('details.cl-g')].find(d=>d.querySelector('summary b').textContent==='Releases').open)),'collapsed '+k);await page.click('summary:has-text("Releases")');await W(300)}
  await shot('f2-cats');
  // Combine: disabled with one ticked, on with two
  const tick=async id=>page.evaluate(id=>{const i=[...document.querySelectorAll('input[aria-label^="Pick"]')].find(x=>x.getAttribute('onchange').includes(id));i.click()},id);
  await tick(conf.id);await W(300);OK(await page.isDisabled('button:has-text("Combine")'),'Combine off with one');
  await tick(crowd.id);await W(300);OK(!(await page.isDisabled('button:has-text("Combine")')),'Combine on with two');
  await page.click('button:has-text("Combine")');await W(900);
  let P=(await recs('clf')).find(f=>f.pack);OK(P&&P.pack.parts.length===2,'packet saved with its parts');
  OK(await page.isVisible('text=Forms in this packet')&&await page.isVisible('text=Live'),'packet page, live');
  await shot('f3-packet');
  // reorder the parts twice, add the third, remove it
  await page.click('button[aria-label="Move down"]');await W(400);P=(await recs('clf')).find(f=>f.pack);OK(P.pack.parts[0]===crowd.id,'part moved');
  await page.click('button[aria-label="Move up"] >> nth=-1');await W(400);P=(await recs('clf')).find(f=>f.pack);OK(P.pack.parts[0]===conf.id,'part moved back');
  await page.selectOption('select[aria-label="Add a form"]',park.id);await W(500);P=(await recs('clf')).find(f=>f.pack);OK(P.pack.parts.length===3,'part added');
  await page.click('tr:has-text("Parking Notice") button:text-is("Remove")');await W(500);P=(await recs('clf')).find(f=>f.pack);OK(P.pack.parts.length===2,'part removed');
  // the packet PDF has both forms' pages
  const pages=await page.evaluate(async id=>{const f=GroveShell.handle().get(id).d;const b=await GroveForms.blank([{form:GroveShell.handle().get(f.pack.parts[0]).d,n:1},{form:GroveShell.handle().get(f.pack.parts[1]).d,n:1}],{});const L=await GroveForms.lib();return (await L.PDFDocument.load(b)).getPageCount()},P.id);
  OK(pages===2,'packet makes 2 pages: '+pages);
  // freeze, freeze stays through a redraw, unfreeze; twice
  for(let k=0;k<2;k++){await page.click('button:text-is("Freeze a sent copy")');await W(1800);P=(await recs('clf')).find(f=>f.pack);OK(P.pack.frozen&&P.pack.frozen.u.startsWith('data:application/pdf'),'frozen '+k);OK(await page.isVisible('text=Frozen'),'shows frozen '+k);
    await page.click('button:text-is("Unfreeze")');await W(700);P=(await recs('clf')).find(f=>f.pack);OK(!P.pack.frozen,'unfrozen '+k)}
  await page.evaluate(()=>GroveClear.fpick(null));await W(500);
  OK(await page.isVisible('text=Packet · 2 forms'),'packet row in the list');
  // Blank forms to bring
  await page.click('button[role=tab]:text-is("Blank forms to bring")');await W(700);
  OK(await page.isVisible('select[aria-label="Form to add"]'),'+ Add form there');
  await page.selectOption('#clBrF',conf.id);await page.fill('#clBrN','3');await page.click('button:text-is("Add")');await W(700);
  c=await cfg();const d1=Object.keys(c.cp).find(d=>(c.cp[d]||{})[conf.id]);OK(d1&&c.cp[d1][conf.id]===3,'added to the day with 3 copies');
  // every day
  await page.selectOption('#clBrF',P.id);await page.fill('#clBrN','2');await page.check('#clBrE');await page.click('button:text-is("Add")');await W(700);
  c=await cfg();OK(c.every&&c.every[P.id]===2,'every day');
  const days=await page.evaluate(()=>[...document.querySelectorAll('.cl-seg button')].filter(b=>/^Day /.test(b.textContent)).length);
  if(days>1){const other=d1==='2'?'1':'2';await page.click(`.cl-seg button:text-is("Day ${other}")`);await W(500);OK(await page.isVisible('td:has-text("Packet ·")'),'every-day packet on Day 2');OK(!(await page.isVisible('tr:has(td b:text-is("Confidentiality Agreement")) button:text-is("Remove")')),'one-day hand-added form not on the other day');
    await page.click(`.cl-seg button:text-is("Day ${d1}")`);await W(500)}
  await shot('f4-bring');
  // a packet's blanks download for the day
  const [dl]=await Promise.all([page.waitForEvent('download',{timeout:30000}),page.click('button:text-is("Download")')]);OK(/Blank Forms.D/.test(dl.suggestedFilename()),'download '+dl.suggestedFilename());
  // untick every day keeps it on today only, then remove it
  await page.click('tr:has-text("Packet ·") input[type=checkbox]');await W(600);c=await cfg();OK(!(c.every||{})[P.id]&&Object.values(c.cp).some(x=>x&&x[P.id]),'every off keeps today');
  await page.click('tr:has-text("Packet ·") button:text-is("Remove")');await W(600);OK(!(await page.isVisible('tr:has-text("Packet ·")')),'removed from the day');
  await page.click('button[role=tab]:text-is("All forms")');await W(500);
  // leave and come back, refresh: tabs and categories still work
  await page.evaluate(()=>GroveShell.tool('budget'));await W(1500);await page.evaluate(()=>GroveShell.tool('clear','Forms'));await W(1500);
  OK(await page.isVisible('summary:has-text("Releases")'),'categories after leaving');
  // ---------- the editor
  await page.click(`tr.r:has-text("Confidentiality Agreement")`);await W(900);
  OK(await page.isVisible('#clEd'),'rich editor');
  await page.click('#clEd');await page.keyboard.press('Meta+a');await page.keyboard.press('Control+a');await page.keyboard.press('Backspace');
  await page.keyboard.type('Confidentiality Agreement');await W(200);await shot('f5a-typed');
  await page.selectOption('select[aria-label=Size]','t');await W(300);
  OK(await page.evaluate(()=>!!document.querySelector('#clEd [data-s=t]')),'Title size set');
  await page.keyboard.press('End');await page.keyboard.press('Enter');
  await page.selectOption('select[aria-label=Size]','b');await W(200);
  await page.keyboard.type('This agreement is between ');
  await page.click('button[title^="Bold"]');await page.keyboard.type('Clementine Films');await page.click('button[title^="Bold"]');
  await page.keyboard.type(' and ');await page.evaluate(()=>render());await W(200);
  await page.click('button[title^="Italic"]');await page.keyboard.type('the undersigned');await page.click('button[title^="Italic"]');
  await page.keyboard.type(' for ');
  await page.click('#clIns > button');await W(250);await page.click('.cl-insm button:text-is("Production")');await W(300);
  await page.keyboard.type('. ');await page.click('button[title^="Underline"]');await page.keyboard.type('Keep it secret');await page.click('button[title^="Underline"]');
  await page.keyboard.type(' ');await page.click('button[title^="Strikethrough"]');await page.keyboard.type('forever');await page.click('button[title^="Strikethrough"]');
  await page.keyboard.press('Enter');await page.keyboard.type('Garamond words here');
  // select that line and switch its font to Garamond
  await page.evaluate(()=>{const ed=document.getElementById('clEd');const p=[...ed.querySelectorAll('p')].pop();const r=document.createRange();r.selectNodeContents(p);const s=getSelection();s.removeAllRanges();s.addRange(r)});
  await page.selectOption('select[aria-label=Font]','g');await W(300);
  await page.keyboard.press('ArrowRight');
  for(const b of ['+ Signature','+ Initials','+ Date']){await page.click(`.cl-tb button:text-is("${b}")`);await W(250)}
  await page.keyboard.type('After the lines');
  await W(1200);
  let f=(await recs('clf')).find(x=>x.id===conf.id);const R=f.doc.rich||[];
  OK(R[0]&&R[0].s==='t'&&R[0].r[0].t==='Confidentiality Agreement','title block');
  const runs=R.flatMap(b=>b.r||[]);
  OK(runs.some(r=>r.b&&r.t.includes('Clementine Films')),'bold run');OK(runs.some(r=>r.i&&r.t.includes('undersigned')),'italic run');
  OK(runs.some(r=>r.u&&r.t.includes('Keep it secret')),'underline run');OK(runs.some(r=>r.s&&r.t.includes('forever')),'strike run');
  OK(runs.some(r=>r.f==='g'&&r.t.includes('Garamond words')),'Garamond run: '+JSON.stringify(runs.filter(r=>/Garamond/.test(r.t))));
  OK(runs.some(r=>r.t.includes('[Production]')),'token inserted');
  OK(['sig','ini','dt'].every(k=>R.some(b=>b.ln===k)),'three lines placed: '+R.map(b=>b.ln||b.s).join(','));
  OK(R[R.length-1].r&&R[R.length-1].r.some(r=>r.t.includes('After the lines')),'typing after the lines');
  OK(f.doc.text.includes('[Production]'),'plain text kept for fill-ins');
  // redraw mid-typing keeps the cursor
  await page.keyboard.type(' A');await page.evaluate(()=>render());await W(100);await page.keyboard.type('B');await W(1200);
  f=(await recs('clf')).find(x=>x.id===conf.id);OK(JSON.stringify(f.doc.rich).includes('After the lines AB'),'typing survives a redraw');
  // rename a signature line label
  await page.fill('.cl-ln[data-ln=sig] input','Signature of crew member');await page.press('.cl-ln[data-ln=sig] input','Tab');await W(700);
  f=(await recs('clf')).find(x=>x.id===conf.id);OK(f.doc.rich.find(b=>b.ln==='sig').lab==='Signature of crew member','line label saved');
  // remove and re-add the Date line, twice
  for(let k=0;k<2;k++){await page.click('.cl-ln[data-ln=dt] .x');await W(500);f=(await recs('clf')).find(x=>x.id===conf.id);OK(!f.doc.rich.some(b=>b.ln==='dt'),'date line removed '+k);
    await page.click('#clEd p >> nth=-1');await page.click('.cl-tb button:text-is("+ Date")');await W(700);f=(await recs('clf')).find(x=>x.id===conf.id);OK(f.doc.rich.some(b=>b.ln==='dt'),'date line back '+k)}
  // initials on every page, seal stamp + corner twice
  await page.check('text=Initials on every page');await W(500);
  await page.selectOption('select[aria-label=Seal]','open');await W(500);OK(await page.isVisible('.cl-cn'),'corner picker');
  for(const k of ['bl','tl','br']){await page.click(`.cl-cn button[title="${{bl:'Bottom left',tl:'Top left',br:'Bottom right'}[k]}"]`);await W(400);f=(await recs('clf')).find(x=>x.id===conf.id);OK(f.wmc===k,'corner '+k)}
  await page.selectOption('select[aria-label=Seal]','stamp');await W(400);
  await shot('f5-editor');
  // the PDF: fields, fonts, no ligature break
  const info=await page.evaluate(async id=>{const f=GroveShell.handle().get(id).d;const b=await GroveForms.make(f,{title:'Orchard Hours'});const L=await GroveForms.lib();const d=await L.PDFDocument.load(b);
    const names=d.getForm().getFields().map(x=>x.getName());await GroveForms.pdfjs();const pdf=await pdfjsLib.getDocument({data:b}).promise;const pg=await pdf.getPage(1);const tc=await pg.getTextContent();
    const v=pg.getViewport({scale:1.6});const cv=document.createElement('canvas');cv.width=v.width;cv.height=v.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:v}).promise;
    return {names,text:tc.items.map(i=>i.str).join(' '),fonts:[...new Set(tc.items.map(i=>i.fontName))].length,png:cv.toDataURL('image/png'),bytes:b.length}},conf.id);
  fs.writeFileSync('out/f6-pdf.png',Buffer.from(info.png.split(',')[1],'base64'));
  OK(info.names.some(n=>/signature/.test(n))&&info.names.some(n=>/_initials$/.test(n))&&info.names.filter(n=>/_date$/.test(n)).length>=2,'fillable fields: '+info.names.join(','));
  OK(info.names.some(n=>/initials_p1/.test(n)),'initials on every page field');
  OK(info.text.includes('Confidentiality')&&/Orchard\s+Hours/.test(info.text),'title and filled token in the PDF: '+info.text.slice(0,160));
  OK(info.fonts>=4,'several fonts used: '+info.fonts);
  console.log('pdf bytes',info.bytes);
  // leave the form and come back, then refresh
  await page.evaluate(()=>GroveClear.fpick(null));await W(500);await page.click(`tr.r:has-text("Confidentiality Agreement")`);await W(800);
  OK(await page.evaluate(()=>!!document.querySelector('#clEd b')&&!!document.querySelector('#clEd .cl-ln[data-ln=sig]')),'formatting shows after re-entering');
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&document.querySelector('#main .cl'),null,{timeout:60000}).catch(()=>{});await W(3000);
  // a refresh comes back to the open form (Stage B 4); ‹ Forms goes to the list
  await page.evaluate(()=>GroveShell.tool('clear','Forms'));await W(1500);
  OK(await page.evaluate(()=>!!document.querySelector('#clEd')),'a refresh comes back to the open form');
  await page.evaluate(()=>GroveClear.fpick(null));await W(800);
  OK(await page.isVisible('summary:has-text("Releases")'),'categories after refresh');
}
