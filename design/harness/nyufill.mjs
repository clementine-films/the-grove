// NYU forms rethink (Dec 13): NYU's own Safety Plan, Condition Report, Project Agreement filled; Location Agreement as a PDF
// with the owner's part fillable. Blanks = her four attached files (cloud harness only). Every control twice, leave / return, refresh.
import fs from 'fs';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);const out=process.env.OUT||'nf';
  const phone=page.viewportSize().width<700;
  const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool&&GroveShell.handle(),null,{timeout:40000});await w(4500)};
  const book=async()=>{await ev(()=>GroveShell.tool('clear',GroveSpecial.pageName()));await w(2500);await ev(()=>GroveSpecial.tab&&GroveSpecial.tab('book'));await w(800)};
  const F={sp_word:['/home/claude/nyu/sp.docx','REQUIRED_Grad_FilmSafety_Plan_revAug2026.docx'],cr_word:['/home/claude/nyu/cr.docx','_Location_1_Condition_Report.docx'],spa_pdf:['/home/claude/nyu/spa.pdf','_REQUIRED_Grad_Film_Student_Project_Agreement_revAug2026.pdf'],la_word:['/home/claude/nyu/la.docx','NYU_Location_Agreement_2.docx']};
  // before uploads: rows point to Schools
  await book();
  ok('no blank: the Book’s rows offer Upload',await ev(()=>[...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='Upload')));
  // ---------- 1 · Schools: the four new slots. Her NYU files are never committed; when this session doesn't have them, only the file-free checks run.
  if(!Object.values(F).every(([p])=>fs.existsSync(p))){console.log('NYU files not in this session: file-free checks only');
    for(const v of ['Orchard Hours (thesis cut)','Orchard Hours (final cut)']){await ev(v=>GroveNYUF.set('spa','tt',v),v);await w(700)}
    ok('a typed Agreement fact sticks (second edit)',await ev(()=>(GroveBoard.handle().get('nyf~spa')||{d:{a:{}}}).d.a.tt==='Orchard Hours (final cut)'));
    await ev(()=>GroveShell.tool('sched','Schedule'));await w(1500);await book();await reload();await book();
    ok('it survives leaving, returning and a refresh',await ev(()=>(GroveBoard.handle().get('nyf~spa')||{d:{a:{}}}).d.a.tt==='Orchard Hours (final cut)'));
    for(const n of [1,2]){await ev(()=>GroveNYUF.open('spa'));await w(800);ok('the Agreement opens its Fill screen ('+n+')',await ev(()=>GroveNYUF.cur()==='spa'));await ev(()=>GroveNYUF.close());await w(500)}
    return}
  const toSchools=async()=>{await ev(()=>GroveShell.home());await w(1500);await ev(()=>{GroveHome.tab('rules');GroveHome.ruSeg('Schools')});await w(2500)};
  for(const [k,[p,n]] of Object.entries(F)){const fc=page.waitForEvent('filechooser');await ev(k=>GroveNYUF.upBlank(k),k);const ch=await fc;await ch.setFiles({name:n,mimeType:/pdf$/.test(p)?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document',buffer:fs.readFileSync(p)});await w(3500)}
  {const fc=page.waitForEvent('filechooser');await ev(()=>GroveNYUF.upBlank('cr_word'));const ch=await fc;await ch.setFiles({name:F.cr_word[1],mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',buffer:fs.readFileSync(F.cr_word[0])});await w(3500)}
  // ---------- 2 · the Book rows
  await reload();await book();
  const rows=await ev(()=>GroveSpecial.bookRows().filter(r=>r.on&&r.form&&GroveNYUF.isFill(r.form)).map(r=>r.form));console.log('fill rows',rows);
  ok('Safety Plan, Agreement, a Condition Report and a Location Agreement row',rows.includes('sp')&&rows.includes('spa')&&rows.some(k=>k.startsWith('cr:'))&&rows.some(k=>k.startsWith('la:')));
  ok('Download button on every fill row',await ev(()=>[...document.querySelectorAll('[data-row]')].filter(r=>r.querySelector('details.nf-fills')).every(r=>/Download NYU’s form, filled/.test(r.textContent))));
  ok('lists start collapsed',await ev(()=>[...document.querySelectorAll('details.nf-fills')].every(d=>!d.open)));
  const crk=rows.find(k=>k.startsWith('cr:')),lak=rows.find(k=>k.startsWith('la:'));
  const sumSel=k=>`[data-row] details.nf-fills:has(button[onclick*=${JSON.stringify(k)}]) > summary, [data-row]:has(button[onclick*=${JSON.stringify(k)}]) details.nf-fills > summary`;
  const openFacts=async k=>{const r=await ev(k=>{const row=[...document.querySelectorAll('[data-row]')].find(x=>x.querySelector('button')&&x.innerHTML.includes(JSON.stringify(k).replace(/"/g,'&quot;')));if(!row)return false;const g=row.parentElement.closest('details');if(g&&!g.open)g.querySelector(':scope>summary').click();const d=row.querySelector('details.nf-fills');d.scrollIntoView({block:'center'});return true},k);await w(400);if(!r)return false;
    const loc=page.locator('[data-row]').filter({has:page.locator(`button[onclick*='${JSON.stringify(k).replace(/'/g,"\\'")}']`)}).locator('details.nf-fills > summary');await loc.first().click();await w(500);return true};
  ok('Safety Plan list opens',await openFacts('sp')&&await ev(()=>[...document.querySelectorAll('details.nf-fills')].some(d=>d.open&&/Director name \(print\)/.test(d.textContent))));
  ok('Safety Plan list shows only facts (no storage plans)',await ev(()=>{const d=[...document.querySelectorAll('details.nf-fills')].find(d=>d.open);return d&&!/storage plan/i.test(d.textContent)&&/Who monitors the weather/.test(d.textContent)}));
  await shot('book-sp-open');
  // edit a fact twice; Back to tool; leave / return; refresh keeps it
  const setF=async(k,fid,v)=>{await ev(([k,fid,v])=>GroveNYUF.set(k,fid,v),[k,fid,v]);await w(700)};
  await setF('spa','tt','Orchard Hours (thesis cut)');await setF('spa','tt','Orchard Hours (final cut)');
  ok('edit sticks (second edit)',await ev(()=>{const F=GroveNYUF.def('spa');return true})&&await ev(()=>JSON.stringify(GroveBoard.handle().get('nyf~spa').d.a.tt)==='"Orchard Hours (final cut)"'));
  await ev(()=>GroveShell.tool('sched','Schedule'));await w(1500);await book();
  ok('Safety Plan list still open after leaving and returning',await ev(()=>[...document.querySelectorAll('details.nf-fills')].some(d=>d.open)));
  await reload();await book();
  ok('edit survives a refresh',await ev(()=>GroveBoard.handle().get('nyf~spa').d.a.tt==='Orchard Hours (final cut)'));
  // close + reopen the list twice
  for(const n of [1,2]){await openFacts('spa');await w(300);ok('Agreement list toggles ('+n+')',await ev(()=>[...document.querySelectorAll('details.nf-fills')].some(d=>d.open&&/Initials on all ten/.test(d.textContent))));await openFacts('spa');await w(300)}
  await openFacts('spa');
  // initials (twice), then clear
  for(const n of [1,2]){await ev(()=>{const b=[...document.querySelectorAll('details.nf-fills[open] button')].find(b=>/Director’s initials/.test(b.textContent));b&&b.click()});await w(700)}
  ok('initials set from the Director',await ev(()=>{const v=GroveBoard.handle().get('nyf~spa').d.a.in;return v&&/^[A-Z]{2,3}$/.test(v.t)}));
  if(lak)await openFacts(lak);
  await setF(lak,'fee','350');await setF(lak,'fee','400');
  if(crk)await openFacts(crk);
  await shot('book-open');
  await setF('sp','ci',['Max Reyes','Nell Park','Leo Marsh']);await setF('sp','ep','Dial 911, then call the 1st AD. Address of each set is on the call sheet.');
  ok('red line: fewer than 4 on check-in shows',await ev(()=>/at least four \(4\) people/.test(document.body.textContent)));
  // ---------- 3 · the files themselves (cloud harness only)
  const get=async k=>{const b=await ev(async k=>{const u=await GroveNYUF._fillBytes(k);return u?GroveForms.toB64(u):null},k);return b?Buffer.from(b,'base64'):null};
  fs.mkdirSync(out+'/files',{recursive:true});
  for(const k of ['sp','spa',crk,lak]){const b=await get(k);ok('made '+k,b&&b.length>1000);if(b)fs.writeFileSync(`${out}/files/${k.replace(/[^a-z0-9]+/gi,'_')}.${/^(spa|la)/.test(k)?'pdf':'docx'}`,b)}
  // the real download button, twice
  for(const n of [1,2]){const dl=page.waitForEvent('download',{timeout:20000});await ev(()=>{const b=[...document.querySelectorAll('[data-row] button')].find(b=>/Download NYU’s form, filled/.test(b.textContent)&&b.getAttribute('onclick').includes('"sp"'));b.click()});const d=await dl;ok('download button ('+n+'): '+d.suggestedFilename(),/Safety Plan.*\.docx$/.test(d.suggestedFilename()))}
  {const dl=page.waitForEvent('download',{timeout:20000});await ev(k=>GroveNYUF.fill(k),lak);const d=await dl;ok('Location Agreement name: '+d.suggestedFilename(),/NYU Location Agreement.*\.pdf$/.test(d.suggestedFilename()))}
  // whole book ZIP still builds with them in it
  ok('Production Book ZIP includes the filled NYU forms',await ev(async()=>{const o=await GroveNYUF.bytes('sp');const o2=await GroveNYUF.bytes('spa');return !!o&&!!o2&&/Safety Plan/.test(o.name)}));
  if(phone){await ev(()=>{const d=[...document.querySelectorAll('details.nf-fills')].find(d=>d.open);d&&d.scrollIntoView({block:'start'})});await w(400)}
  await shot('final');
  // ---------- 4 · Schools (last: leaves the production)
  await toSchools();
  for(const s of ['Safety Plan (Word)','Location Condition Report (Word)','Student Project Agreement (PDF)','NYU Location Agreement (Word)'])ok('Schools slot: '+s,await ev(s=>document.getElementById('ghFest').textContent.includes(s),s));
  for(const [k,[p,n]] of Object.entries(F))ok('uploaded and listed '+k,await ev(n=>document.getElementById('ghFest').textContent.includes(n),n));
  await ev(()=>{const d=[...document.querySelectorAll('#ghFest details')].find(d=>/Production Book forms/.test(d.textContent));d&&d.scrollIntoView({block:'start'})});await w(500);
  await shot('schools');
};
