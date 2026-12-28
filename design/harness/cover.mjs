// Cover set (Dec 13) + printout/forms bug fixes. Every control twice, leave/return, refresh.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const click=async(sel,n)=>{for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw x;await w(500)}}await w(500)};
  const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool&&GroveShell.handle(),null,{timeout:40000});await w(4000)};
  const sched=async()=>{await ev(()=>GroveShell.tool('sched','Schedule'));await w(2000);await ev(()=>{schTab='Board';render()});await w(500)};
  const marks=()=>ev(()=>[...document.querySelectorAll('#main tr.dh')].filter(t=>t.querySelector('.cvmk')).map(t=>+t.dataset.day));
  await ev(()=>GroveShell.tool('seq','Day Shooting Order'));await w(2500);   // the Sequencer has been opened before (normal use)
  await sched();
  ok('no mark on any day before a cover set',(await marks()).length===0);
  ok('no Cover set line on a day without EXT (Day 3)',await ev(()=>{pickDay(3);return !document.getElementById('cvSec')}));
  await click('#main tr.dh[data-day="2"] .t');
  ok('Day 2 panel has Cover set · None',await ev(()=>{const s=document.getElementById('cvSec');return !!s&&/None/.test(s.textContent)&&/Pick scenes/i.test(s.textContent)}));
  await shot('c01-panel-empty');
  await click('#cvSec button:text-is("Pick Scenes")');
  const C=await ev(()=>[...document.querySelectorAll('#cvSec .cv-pk label')].map(l=>l.querySelector('.t').textContent+' | '+[...l.querySelectorAll('.cv-tg')].map(t=>t.textContent).join(', ')));
  console.log(JSON.stringify(C,null,1));
  ok('candidates = INT scenes on later days only (6)',C.length===6&&C.every(t=>/INT\./.test(t))&&!C.some(t=>/Day (1|2) \|/.test(t)));
  await shot('c02-picker');
  // tick Sc 6 (Day 4), tick it off, on again; and Sc 4
  const lab=sc=>`#cvSec .cv-pk label:has(.t:text-matches("^Sc ${sc} "))`;
  await click(lab(6)+' input');ok('Sc 6 picked',await ev(()=>(DAYS[2].cover||[]).map(x=>x.sc).join()==='6'));
  await click(lab(6)+' input');ok('unpicked',await ev(()=>!DAYS[2].cover));
  await click(lab(6)+' input');await click(lab(4)+' input');ok('Sc 6 + Sc 4 picked',await ev(()=>(DAYS[2].cover||[]).map(x=>x.sc).sort().join()==='4,6'));
  await click('#cvSec button:text-is("Done")');
  ok('mark only on Day 2',JSON.stringify(await marks())==='[2]');
  const tt=await ev(()=>document.querySelector('#main tr.dh[data-day="2"] .cvmk').getAttribute('title'));console.log(tt);
  ok('hover names the scenes',/^Cover set · Sc 4 INT\. .*Sc 6 INT\./.test(tt));
  ok('Swap button shows',await ev(()=>/Swap to Cover Set/.test(document.getElementById('cvSec').textContent)));
  await shot('c03-set');
  await page.screenshot({path:'out/c03b-header.png',clip:await ev(()=>{const r=document.querySelector('#main tr.dh[data-day="2"]').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})});
  // remove ✕ then re-add via Change
  await click('#cvSec .cv-sc:has-text("Sc 4") .cv-x');ok('✕ removes Sc 4',await ev(()=>(DAYS[2].cover||[]).map(x=>x.sc).join()==='6'));
  await click('#cvSec button:text-is("Change")');await click(lab(4)+' input');await click('#cvSec button:text-is("Done")');
  ok('Change → re-added',await ev(()=>(DAYS[2].cover||[]).length===2));
  // close panel; mark click opens it, twice
  await ev(()=>{selDay=null;render()});await w(300);
  await click('#main tr.dh[data-day="2"] .cvmk');ok('mark opens Day 2 panel at Cover set',await ev(()=>selDay===2&&!!document.getElementById('cvSec')));
  await ev(()=>{selDay=null;render()});await w(300);
  await click('#main tr.dh[data-day="2"] .cvmk');ok('and again',await ev(()=>selDay===2&&!!document.getElementById('cvSec')));
  // leave the tool and come back; refresh
  await ev(()=>GroveShell.tool('budget'));await w(2000);await sched();
  ok('after leaving and returning: mark still there',JSON.stringify(await marks())==='[2]');
  await w(3000);await reload();await sched();
  ok('after refresh: cover set kept',await ev(()=>(DAYS[2].cover||[]).length===2)&&JSON.stringify(await marks())==='[2]');
  // call sheet line + toggle
  ok('call sheet line',await ev(()=>coverLine(2))==='Cover set: Sc 4 · INT. '+await ev(()=>S[4].set)+', Sc 6 · INT. '+await ev(()=>S[6].set));
  // moved cover scene drops off: move Sc 4 to Day 5
  await ev(()=>{moveMany([4],5,'last');render()});await w(500);
  ok('moved Sc 4 drops off (no lingering)',await ev(()=>(DAYS[2].cover||[]).map(x=>x.sc).join()==='6'));
  await ev(()=>{moveMany([4],3,'last');render()});await w(500);
  ok('moving it back does not re-add it',await ev(()=>(DAYS[2].cover||[]).map(x=>x.sc).join()==='6'));
  // swap
  await click('#main tr.dh[data-day="2"] .cvmk');
  await click('#cvSec button:text-is("Swap to Cover Set")');
  const after=await ev(()=>({d2:BOARD[2].filter(r=>r.t==='STRIP').map(r=>+r.sc),d4:BOARD[4].filter(r=>r.t==='STRIP').map(r=>+r.sc),cov:DAYS[2].cover||null}));console.log(JSON.stringify(after));
  ok('swap: Sc 6 on Day 2, EXT 7 + 5 on Day 4, cover cleared',after.d2.includes(6)&&!after.d2.includes(7)&&!after.d2.includes(5)&&after.d4.includes(7)&&after.d4.includes(5)&&!after.cov);
  ok('mark gone after swap',(await marks()).length===0);
  await shot('c04-swapped');
  await ev(()=>{if(window.undo)undo()});await w(900);
  console.log('after undo',await ev(()=>JSON.stringify([BOARD[2],BOARD[4]].map(B=>B.filter(r=>r.t==='STRIP').map(r=>+r.sc)))));
  ok('⌘Z undoes the whole swap in one step',await ev(()=>BOARD[2].filter(r=>r.t==='STRIP').map(r=>+r.sc).join()==='8,7,5'&&BOARD[4].filter(r=>r.t==='STRIP').map(r=>+r.sc).join()==='6,14'));
  await ev(()=>{if(window.redo)redo()});await w(900);
  console.log('after redo',await ev(()=>JSON.stringify([BOARD[2],BOARD[4]].map(B=>B.filter(r=>r.t==='STRIP').map(r=>+r.sc)))));
  // Sequencer gets its card
  await ev(()=>GroveShell.tool('seq','Day Shooting Order'));await w(2500);await ev(()=>{seqDay=4;render()});await w(1200);
  ok('Sequencer shows the Accept · Deny · Ignore card',await ev(()=>{const t=document.body.textContent;return /Accept/.test(t)&&/Deny/.test(t)&&/Ignore/.test(t)}));
  await shot('c05-seq-card');
  await click('.gsq-in button[data-q="acc"][data-sc="6"]');
  ok('Accept moves Sc 6 shots to Day 2 in the Sequencer',await ev(()=>(SEQ.days[2]&&SEQ.days[2].rows||[]).some(r=>SEQ.shots[r.id]&&String(SEQ.shots[r.id].sc)==='6')&&!document.querySelector('.gsq-in [data-sc="6"]')));
  ok('nothing left marked after Accept',await ev(()=>!SEQ.inc[6]&&!document.querySelector('.gsq-not')));
  // call sheet: Day 1 cover set = Sc 3 → its Reminders line; the Sheet Layout switch, twice
  await sched();await ev(()=>{DAYS[1].cover=[{sc:'3',d0:3}];render()});await w(800);
  ok('Day 1 mark',JSON.stringify(await marks())==='[1]');
  const has=()=>ev(()=>(async()=>{const p=await GroveSheets.pagesFor(1,['_master']);return p.map(x=>typeof x==='string'?x:(x&&(x.html||x.outerHTML))||'').join('').includes('Cover set: Sc 3 · INT. FARMHOUSE')})());
  ok('printed call sheet Reminders has the cover set line',await has());
  await ev(()=>GroveShell.tool('call','Sheet Layout'));await w(2500);
  const box=`label:has-text("Reminders: the day’s cover set") input`;
  await click(box);ok('switch off → line gone',await ev(()=>GroveSheets.lay().cover===false)&&!(await has()));
  await click(box);ok('switch on → line back',await ev(()=>GroveSheets.lay().cover!==false)&&await has());
  await click(box);await click(box);ok('off/on again',await has());
  await shot('c09-sheet-layout');
  const pg=await ev(async()=>{const p=await GroveSheets.pagesFor(1,['_master']);return typeof p[0]==='string'?p[0]:(p[0]&&(p[0].html||p[0].outerHTML))||JSON.stringify(p[0]).slice(0,200)});fs.writeFileSync('out/c10-sheet.html',`<html><head>${await ev(()=>[...document.querySelectorAll('style')].map(s=>s.outerHTML).join(''))}</head><body>${pg}</body></html>`);
  // ---- Sequencer printouts
  await ev(()=>GroveShell.tool('seq','Printouts'));await w(2500);
  await ev(()=>{SEQ.pr=Object.assign(SEQ.pr||{},{sel:['days','lp'],lpOrd:'story'});render()});await w(2500);
  const crew=await ev(()=>{const x=document.querySelector('#sqPages .sqinfo');return x?x.textContent:null});
  console.log('crew line:',crew);await w(1500);
  ok('crew line: Director, Producers, DP, 1st AD, Gaffer in order',/Director: Max Reyes.*Producers: Arsh Dhillon, Nell Park.*DP: Priya Kaur.*1st AD: Leo Marsh.*Gaffer: Jo Kim/.test(crew||''));
  await shot('c06-print');
  ok('header: Cast · Dept. · Notes on its own line',await ev(()=>{const s=document.querySelector('.sqpt.port th .sub');return !!s&&getComputedStyle(s).display==='block'&&s.textContent==='Cast · Dept. · Notes'}));
  for(const o of ['shoot','story','shoot']){await page.locator('.prctl .sec:has(h3:text-is("Lighting Plan")) select').first().selectOption(o);await w(1500);
    const sub=await ev(()=>[...document.querySelectorAll('#sqPages h2')].find(h=>/Lighting Plan/.test(h.textContent))?.parentElement.textContent);console.log(o,sub);
    ok('Lighting Plan order '+o,o==='shoot'?/Shooting order · Days 2–4/.test(sub||''):/Story order/.test(sub||''))}
  await shot('c07-lp-shoot');
  // ---- written form: ligatures off + signature field
  const r=await ev(async()=>{const form={n:'Confidentiality Agreement',doc:{t:'text',text:'THE PARTIES: This confidential official waiver of flaws and affliction.\nSigned in effect.',signs:['Producer','Participant']}};
    const bytes=await GroveForms.docPdf(form,{});const L=await GroveForms.lib();const d=await L.PDFDocument.load(bytes);const f=d.getForm().getFields().map(x=>x.getName());
    // render page 1 with pdf.js to an image
    await GroveForms.pdfjs();const pdf=await pdfjsLib.getDocument({data:bytes}).promise;const p=await pdf.getPage(1);const vp=p.getViewport({scale:2});const cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;await p.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
    const tc=await p.getTextContent();window._pdfimg=cv.toDataURL('image/png');return {f,txt:tc.items.map(i=>i.str).join(' ')}});
  console.log(JSON.stringify(r));
  ok('form text has whole words (no fi ligature split)',/Confidentiality\s+Agreement/.test(r.txt)&&/confidential\s+official/.test(r.txt));
  ok('a signature field on each of 2 signature lines',r.f.filter(n=>/_signature$/.test(n)).length===2);
  const img=await ev(()=>window._pdfimg);require_fs(img);
};
import fs from 'fs';function require_fs(img){fs.writeFileSync('out/c08-form.png',Buffer.from(img.split(',')[1],'base64'))}
