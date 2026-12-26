// Clearances & Releases › Music on the sample (desktop): every control at least twice, leave and re-enter, refresh.
// STEPS=./music.mjs node jb.mjs out   (BLANK=1 → musicblank.mjs; W=390 HH=844 → musicph.mjs)
import fs from 'fs';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const cues=()=>ev(()=>GroveBoard.handle().all('clq').filter(r=>!r.x).length);
  const go=async()=>{await ev(()=>GroveShell.tool('clear','Music'));await w(1200)};
  await go();ok('Music page opens',await ev(()=>document.querySelector('.cl-top h1').textContent==='Music'));
  ok('four sample cues in film order',await ev(()=>[...document.querySelectorAll('tr[data-q] td:first-child')].map(t=>t.textContent).join(',')==='1,2,3,4'));
  ok('no Checks line at the top',await ev(()=>!/^Checks/m.test(document.querySelector('.cl').innerText)&&!document.querySelector('.mu-ck')));
  ok('Version dropdown has all 16 ASCAP options, Non Broadcast picked',await ev(()=>{const s=[...document.querySelectorAll('.mu-g4 label')].find(l=>l.querySelector('span').textContent==='Version').querySelector('select');return s&&s.options.length===16&&s.value==='Non Broadcast'}));
  await shot('01-music');
  // side menu: Music twice, away and back
  for(let k=0;k<2;k++){await ev(()=>go('Clearances'));await w(700);await ev(()=>go('Music'));await w(700);ok('menu Music #'+(k+1),await ev(()=>page==='Music'&&!!document.querySelector('tr[data-q]')))}
  // red edge → what it needs, twice
  const edge=page.locator('tr[data-q] td.mu-e.bad').first();ok('a row has a red edge',await edge.count()>0);
  await edge.click();await w(400);ok('edge shows what it needs',await page.locator('.mu-why').count()===1);
  ok('needs lists temp + license',await ev(()=>/Temp music/.test(document.querySelector('.mu-why').textContent)&&/License not cleared|Sync .* · Master /.test(document.querySelector('.mu-why').textContent)));
  await shot('02-why');
  await page.locator('tr[data-q] td.mu-e.bad').first().click();await w(400);ok('edge again hides it',await page.locator('.mu-why').count()===0);
  await page.locator('tr[data-q] td.mu-e.bad').first().click();await w(400);ok('edge a third time shows it',await page.locator('.mu-why').count()===1);
  await page.locator('tr[data-q] td.mu-e.bad').first().click();await w(300);
  await page.locator('.cl-sum .mu-need').click();await w(300);ok('count opens every reason',await page.locator('.mu-why').count()>=2);
  await page.locator('.cl-sum .mu-need').click();await w(300);ok('count again closes them',await page.locator('.mu-why').count()===0);
  // In / Out / usage on cue 2, twice each
  const row2=page.locator('tr[data-q]').nth(1);
  for(const [v,len] of [['6:15','00:25'],['0:06:20','00:20']]){const i=row2.locator('input[aria-label="In (h:mm:ss)"]');await i.fill(v);await i.press('Tab');await w(600);
    ok('In '+v+' → length '+len,await ev(()=>document.querySelectorAll('tr[data-q]')[1].querySelector('.mu-len').textContent)===len)}
  ok('In shows as h:mm:ss',await row2.locator('input[aria-label="In (h:mm:ss)"]').inputValue()==='0:06:20');
  {const i=row2.locator('input[aria-label="In (h:mm:ss)"]');await i.fill('6:9x');await i.press('Tab');await w(600);ok('bad time refused, value kept',await row2.locator('input[aria-label="In (h:mm:ss)"]').inputValue()==='0:06:20')}
  for(const u of ['BV','BI']){await row2.locator('select[aria-label="Usage"]').selectOption(u);await w(500);ok('usage → '+u,await ev(()=>document.querySelectorAll('tr[data-q]')[1].querySelector('.mu-u').textContent)===u)}
  // add cues: a new piece, then the same piece again (no duplicate piece)
  const n0=await cues();const add=page.locator('input[aria-label="Add a cue"]');
  await add.fill('Night Swim');await add.press('Enter');await w(800);await page.locator('input[aria-label="Add a cue"]').fill('Night Swim');await page.locator('input[aria-label="Add a cue"]').press('Enter');await w(800);
  ok('two cues added',await cues()===n0+2);
  ok('one Night Swim piece, also in Clearances',await ev(()=>GroveBoard.handle().all('clc').filter(r=>!r.x&&r.d.n==='Night Swim'&&r.d.kind==='Music').length===1));
  // length typed alone on the new cue (no In/Out)
  const last=page.locator('tr[data-q]').last();
  for(const v of ['1:45','2:05']){const L=last.locator('input[aria-label="Length (min:sec)"]');await L.fill(v);await L.press('Tab');await w(600);ok('length alone '+v,await page.locator('tr[data-q]').last().locator('input[aria-label="Length (min:sec)"]').inputValue()==='0'+v)}
  // piece panel: open from a row, twice; writers
  await page.locator('tr[data-q]').last().locator('td').nth(6).click();await w(700);ok('piece panel opens',await ev(()=>!!document.querySelector('.clp .nm')&&document.querySelector('.clp .nm').value==='Night Swim'));
  await page.locator('.clp button[aria-label="Close"]').click();await w(500);ok('panel closes',await ev(()=>!document.querySelector('.clp .nm')));
  await page.locator('tr[data-q]').last().locator('td').nth(6).click();await w(700);ok('panel opens again',await ev(()=>!!document.querySelector('.clp .nm')));
  await page.locator('.clp button:text-is("+ Composer")').click();await w(600);await page.locator('.clp button:text-is("+ Composer")').click();await w(600);
  ok('two composer rows',await page.locator('.mu-w').count()===2);
  ok('first composer starts at 100%',await page.locator('.mu-w').first().locator('input[aria-label="Share %"]').inputValue()==='100');
  const nm=page.locator('.mu-w input[aria-label="Name"]');await nm.nth(0).fill('Mara Halverson');await nm.nth(0).press('Tab');await w(500);await page.locator('.mu-w input[aria-label="Name"]').nth(1).fill('Jonah Pike');await page.locator('.mu-w input[aria-label="Name"]').nth(1).press('Tab');await w(500);
  for(const k of [0,1]){await page.locator('.mu-w select[aria-label="Society"]').nth(k).selectOption('BMI');await w(400);const s=page.locator('.mu-w input[aria-label="Share %"]').nth(k);await s.fill('50');await s.press('Tab');await w(500)}
  await page.locator('.clp select').first().selectOption('Original score');await w(500);
  ok('composers total 100%',await ev(()=>/Composers\s*100%/.test(document.querySelector('.mu-tot').textContent)&&!document.querySelector('.mu-tot b.off')));
  await page.locator('.clp button:text-is("+ Publisher")').click();await w(600);const pn=page.locator('.mu-w input[aria-label="Name"]').nth(2);await pn.fill('Low Tide Songs');await pn.press('Tab');await w(500);
  {const s=page.locator('.mu-w input[aria-label="Share %"]').nth(2);await s.fill('60');await s.press('Tab');await w(500)}
  ok('publishers at 60% shows red',await ev(()=>!!document.querySelector('.mu-tot b.off')));
  {const s=page.locator('.mu-w input[aria-label="Share %"]').nth(2);await s.fill('100');await s.press('Tab');await w(500)}
  ok('publishers back to 100%',await ev(()=>!document.querySelector('.mu-tot b.off')));
  await page.locator('.mu-w select[aria-label="Society"]').nth(2).selectOption('BMI');await w(400);
  await shot('03-piece');
  // remove a writer, twice the add/remove
  await page.locator('.clp button:text-is("+ Arranger")').click();await w(500);ok('arranger row',await page.locator('.mu-w').count()===4);
  await page.locator('.mu-w button[aria-label="Remove"]').last().click();await w(500);ok('arranger removed',await page.locator('.mu-w').count()===3);
  // cue piece swap by typing an existing piece's name, then back
  const pi=page.locator('tr[data-q]').last().locator('input[aria-label$="piece"]');await pi.fill('Orchard Hours (Main Theme)');await pi.press('Tab');await w(700);
  ok('cue moved to the main theme',await ev(()=>{const r=[...document.querySelectorAll('tr[data-q]')].pop();return r.querySelector('input').value==='Orchard Hours (Main Theme)'}));
  {const p2=page.locator('tr[data-q]').last().locator('input[aria-label$="piece"]');await p2.fill('Night Swim');await p2.press('Tab');await w(700)}
  // remove a cue: click twice
  const n1=await cues();await page.locator('tr[data-q]').last().locator('button.mu-x').click();await w(300);ok('remove asks first',await cues()===n1);
  await page.locator('tr[data-q]').last().locator('button.mu-x').click();await w(700);ok('cue removed on second click',await cues()===n1-1);
  // Sheet details: fold, fields twice
  await page.locator('details.cl-g:has(summary:has-text("Sheet details")) > summary').click();await w(400);
  ok('sheet details open',await ev(()=>[...document.querySelectorAll('details.cl-g')].find(d=>/Sheet details/.test(d.querySelector('summary').textContent)).open));
  for(const v of ['Theatrical','Non Broadcast']){const s=page.locator('.mu-g4 label:has-text("Version") select');await s.selectOption(v);await w(500);ok('version '+v,await page.locator('.mu-g4 label:has-text("Version") select').inputValue()===v)}
  for(const v of ['Ana Producer','Arsh']){const i=page.locator('.mu-g4 label:has-text("Prepared by") input');await i.fill(v);await i.press('Tab');await w(500);ok('prepared by '+v,await page.locator('.mu-g4 label:has-text("Prepared by") input').inputValue()===v)}
  for(const v of ['15:30','24:10']){const i=page.locator('.mu-g4 label:has-text("Program duration") input');await i.fill(v);await i.press('Tab');await w(500);ok('duration '+v,await page.locator('.mu-g4 label:has-text("Program duration") input').inputValue()===v)}
  {const i=page.locator('.mu-g4 label:has-text("Email") input');await i.fill('arsh@example.com');await i.press('Tab');await w(500)}
  {const i=page.locator('.mu-g4 label:has-text("Production company") input');await i.fill('NYU Tisch Graduate Film');await i.press('Tab');await w(500)}
  await page.locator('.mu-more > summary').click();await w(300);ok('more fields open',await ev(()=>document.querySelector('.mu-more').open));
  await shot('04-sheet');
  // Excel export, twice; check the file
  for(let k=1;k<=2;k++){const [dl]=await Promise.all([page.waitForEvent('download',{timeout:20000}),page.locator('.cl-top button:text-is("Export Excel")').click()]);const f=`/tmp/music-${k}.xlsx`;await dl.saveAs(f);
    ok('Excel #'+k+' downloaded '+dl.suggestedFilename(),fs.statSync(f).size>20000&&/_Music Cue Sheet_Original_\d{4}-\d\d-\d\d\.xlsx$/.test(dl.suggestedFilename()));await w(800)}
  ok('export recorded',await ev(()=>!!GroveBoard.handle().get('clmus').d.sheets[0].exp));
  // lock picture after the export → out of date, comparison, fold twice
  await ev(()=>{GrovePost.lock(true)});await w(800);await page.locator('input[aria-label="Add a cue"]').fill('Barn Light');await page.locator('input[aria-label="Add a cue"]').press('Enter');await w(800);
  ok('bar after a new lock',await ev(()=>!!document.querySelector('.mu-bar')&&/Picture was locked/.test(document.querySelector('.mu-bar').textContent)));
  ok('comparison lists the added cue',await ev(()=>/Added/.test(document.querySelector('.mu-bar').textContent)&&/Barn Light/.test(document.querySelector('.mu-bar').textContent)));
  ok('added row tagged',await ev(()=>[...document.querySelectorAll('tr[data-q] .mu-new')].some(x=>x.textContent==='Added')));
  await shot('05-stale');
  await page.locator('.mu-bar .cmp').click();await w(300);ok('comparison folds',await ev(()=>!document.querySelector('.mu-bar table')));
  await page.locator('.mu-bar .cmp').click();await w(300);ok('comparison opens again',await ev(()=>!!document.querySelector('.mu-bar table')));
  {const [dl]=await Promise.all([page.waitForEvent('download',{timeout:20000}),page.locator('.cl-top button:text-is("Export Excel")').click()]);await dl.saveAs('/tmp/music-3.xlsx');await w(800)}
  ok('export clears the bar and tags',await ev(()=>!document.querySelector('.mu-bar')&&!document.querySelector('tr[data-q] .mu-new')));
  // log a send (twice: log, remove, log)
  await page.locator('details.cl-g:has(summary:has-text("Sent log")) > summary').click();await w(400);
  const logIt=async()=>{await page.locator('#muSt').fill('ASCAP · BMI (cuesheets@rapidcue.com)');await page.locator('.cl-t button:text-is("Log")').click();await w(700)};
  await logIt();ok('send logged',await ev(()=>GroveBoard.handle().get('clmus').d.sheets[0].sent.length===1));
  ok('chip says Sent',await ev(()=>/Sent/.test(document.querySelector('.mu-st').textContent)));
  await page.locator('button[aria-label="Remove this send"]').click();await w(300);await page.locator('button[aria-label="Remove this send"]').click();await w(600);ok('send removed',await ev(()=>GroveBoard.handle().get('clmus').d.sheets[0].sent.length===0));
  await logIt();ok('send logged again',await ev(()=>GroveBoard.handle().get('clmus').d.sheets[0].sent.length===1));
  ok('classification now Revision',await page.locator('.mu-g4 label:has-text("Classification") select').inputValue()==='Revision');
  // unlock (asks first in Post), relock → bar says what changed since the sheet sent
  await ev(()=>{GrovePost.lock(false,true)});await w(800);await go();ok('unlock → bar',await ev(()=>/unlocked/.test((document.querySelector('.mu-bar')||{}).textContent||'')));
  ok('bar says it goes out as a Revision',await ev(()=>/Revision/.test(document.querySelector('.mu-bar').textContent)));
  await ev(()=>{GrovePost.lock(true)});await w(800);await go();ok('relock → bar',await ev(()=>/locked again/.test((document.querySelector('.mu-bar')||{}).textContent||'')));
  await shot('06-revision');
  // Clearances side: In the cut lists the cues, Open in Music twice
  for(let k=0;k<2;k++){await ev(()=>GroveShell.tool('clear','Clearances'));await w(900);await ev(()=>GroveClear.cpick('clc~s11'));await w(700);
    ok('Clearances In the cut lists 2 cues #'+(k+1),await ev(()=>{const d=[...document.querySelectorAll('.clp details')].find(x=>/In the cut/i.test(x.querySelector('summary').textContent));return d&&d.querySelectorAll('b').length>=2&&!d.querySelector('input')}));
    await page.locator('.clp button:text-is("Open in Music")').click();await w(900);ok('Open in Music #'+(k+1),await ev(()=>page==='Music'&&document.querySelector('.clp .nm')&&document.querySelector('.clp .nm').value==='Orchard Hours (Main Theme)'))}
  await shot('07-from-music');
  await ev(()=>GroveShell.tool('clear','Clearances'));await w(900);await ev(()=>GroveClear.cpick('clc~s11'));await w(600);await shot('08-clearances-panel');
  ok('Post lock card counts music',await ev(()=>GroveClear.inCut().some(x=>x.n==='Night Swim')));
  // a second sheet: add, switch twice, delete (click twice)
  await go();await page.locator('details.cl-g:has(summary:has-text("Sheet details")) > summary').click().catch(()=>{});await w(300);
  if(!(await ev(()=>[...document.querySelectorAll('details.cl-g')].find(d=>/Sheet details/.test(d.querySelector('summary').textContent)).open))){await page.locator('details.cl-g:has(summary:has-text("Sheet details")) > summary').click();await w(300)}
  await page.locator('button:text-is("+ Sheet for another cut")').click();await w(800);ok('second sheet, empty',await ev(()=>document.querySelectorAll('.cl-seg button').length===2&&!document.querySelector('tr[data-q]')));
  for(let k=0;k<2;k++){await page.locator('.cl-seg button').first().click();await w(500);ok('main sheet #'+(k+1),await page.locator('tr[data-q]').count()>3);await page.locator('.cl-seg button').last().click();await w(500);ok('second sheet #'+(k+1),await page.locator('tr[data-q]').count()===0)}
  if(!(await ev(()=>[...document.querySelectorAll('details.cl-g')].find(d=>/Sheet details/.test(d.querySelector('summary').textContent)).open))){await page.locator('details.cl-g:has(summary:has-text("Sheet details")) > summary').click();await w(300)}
  await page.locator('button:text-is("Delete this sheet")').click();await w(300);await page.locator('button:text-is("Delete? Click again")').click();await w(800);ok('second sheet deleted',await ev(()=>!document.querySelector('.cl-seg')&&GroveBoard.handle().get('clmus').d.sheets.length===1));
  // refresh on the page: everything still there
  const before=await cues();await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000});await w(4000);await go();
  ok('after refresh: cues kept',await cues()===before&&await page.locator('tr[data-q]').count()===before);
  ok('after refresh: bar still there',await ev(()=>!!document.querySelector('.mu-bar')));
  // print (the dialog is skipped in the harness) and the PDF pages build
  ok('print pages build',await ev(async()=>{const s=GroveMusic.src();const P=await GrovePrint.build(s.h,s.opt);return P.length>=1&&/Music Cue Sheet/.test(s.file)}));
  await ev(async()=>{const s=GroveMusic.src();const P=await GrovePrint.build(s.h,s.opt);const b=document.createElement('div');b.id='muPv';b.style.cssText='position:fixed;inset:0;z-index:9999;background:#ddd;overflow:auto;padding:20px';P.forEach(p=>{const x=document.createElement('div');x.style.cssText='width:11in;height:8.5in;background:#fff;margin:0 auto 20px';x.appendChild(p);b.appendChild(x)});document.body.appendChild(b)});await w(800);await shot('09-pdf');await ev(()=>document.getElementById('muPv').remove());
  console.log('PAGE ERRORS:',errs.length?errs.slice(0,8).join('\n'):'none')};
