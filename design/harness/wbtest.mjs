// Wrap Book + Permits + Sign in person. Every control twice, left and re-entered, refreshed. Sample "Orchard Hours".
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>{window.print=()=>{}});
  const wb=async()=>{await ev(()=>GroveShell.tool('wrap','Wrap Book'));await w(1800)};
  const B=()=>ev(()=>GroveWBook.rec());
  const draw=async()=>{const c=page.locator('#gsPad');await c.waitFor();const b=await c.boundingBox();await page.mouse.move(b.x+30,b.y+b.height*0.6);await page.mouse.down();for(let i=1;i<20;i++)await page.mouse.move(b.x+30+i*14,b.y+b.height*(0.6-0.25*Math.sin(i/3)));await page.mouse.up();await w(200)};

  // ---------- Permits (Clearances & Releases)
  await ev(()=>GroveShell.tool('clear','Permits'));await w(1500);
  ok('Permits page lists the sample permits',await ev(()=>page==='Permits'&&document.querySelector('.cl-t tbody').querySelectorAll('tr').length===2));await shot('01-permits');
  await page.locator('.cl-top .cl-btn.o',{hasText:'+ Permit'}).click();await w(800);
  let pid=await ev(()=>GroveClear.permits().find(p=>p.n==='New permit').id);ok('+ Permit opens its panel',await ev(()=>!!document.querySelector('#pp .clp')));
  await page.locator('#pp .clp .nm').fill('MOME permit · Orchard');await page.locator('#pp .clp .nm').dispatchEvent('change');await w(500);
  ok('permit named',await ev(id=>GroveClear.permits().find(p=>p.id===id).n==='MOME permit · Orchard',pid));
  for(const [i,lab] of [[2,'Applied'],[3,'Approved'],[2,'Applied']]){await page.locator('#pp .steps button',{hasText:lab}).click();await w(500);ok('status '+lab,await ev(([id,i])=>GroveClear.permits().find(p=>p.id===id).st===i,[pid,i]))}
  await page.locator('#pp input[list="clIss"]').fill('MOME');await page.locator('#pp input[list="clIss"]').press('Tab');await w(500);ok('issued by',await ev(id=>GroveClear.permits().find(p=>p.id===id).by==='MOME',pid));
  const lk=page.locator('#pp .cl-lk',{hasText:'Orchard'}).locator('input');await lk.click();await w(500);ok('covers Orchard',await ev(id=>GroveClear.permits().find(p=>p.id===id).locs.includes('Orchard'),pid));
  await page.locator('#pp .cl-lk',{hasText:'Farmhouse'}).locator('input').click();await w(400);await page.locator('#pp .cl-lk',{hasText:'Farmhouse'}).locator('input').click();await w(500);
  ok('location ticked twice comes off',await ev(id=>!GroveClear.permits().find(p=>p.id===id).locs.includes('Farmhouse'),pid));
  // a downloaded permit PDF
  await page.addScriptTag({url:'/vendor/pdf-lib.min.js'});await w(500);
  await ev(async id=>{const {PDFDocument,StandardFonts}=window.PDFLib||{};let bytes;if(PDFDocument){const d=await PDFDocument.create();const p=d.addPage([612,792]);const f=await d.embedFont(StandardFonts.Helvetica);p.drawText('PERMIT · TEST',{x:72,y:700,size:24,font:f});bytes=await d.save()}else bytes=new Uint8Array([37,80,68,70]);await GroveClear.take(id,new File([bytes],'MOME permit.pdf',{type:'application/pdf'}))},pid);await w(1200);
  ok('permit paper uploaded',await ev(id=>GroveClear.permits().find(p=>p.id===id).file,pid));await shot('02-permit-panel');
  await page.locator('#pp .clp .cl-btn[aria-label="Close"]').click();await w(400);await page.locator('.cl-t tbody tr',{hasText:'MOME'}).click();await w(400);ok('row reopens its panel',await ev(()=>!!document.querySelector('#pp .clp')));
  await ev(()=>GroveShell.tool('loc','Shooting Locations'));await w(1200);await ev(()=>GrovePeople.pickLoc('Orchard'));await w(800);
  ok('Locations shows the place’s permits',await ev(()=>/MOME permit · Orchard/.test(document.getElementById('pp').textContent)));await shot('03-loc-permits');
  await page.locator('#pp a',{hasText:'MOME permit · Orchard'}).click();await w(1000);ok('permit link opens it in Clearances',await ev(()=>GroveBoard.tool()==='clear'&&page==='Permits'&&!!document.querySelector('#pp .clp')));
  // a fee waits in the budget's Incoming
  await page.locator('#pp .clp summary',{hasText:'Money'}).click();await w(300);
  await page.locator('#pp .clp input.n').fill('300');await page.locator('#pp .clp input.n').dispatchEvent('change');await w(700);
  await ev(()=>{GroveShell.tool('budget');GroveBB.tab('Incoming')});await w(1500);ok('permit fee in Incoming',await ev(()=>/MOME permit · Orchard/.test(document.getElementById('main').textContent)));
  await page.locator('tr',{hasText:'MOME permit · Orchard'}).locator('button',{hasText:'Accept'}).click();await w(1000);
  ok('accepted into 3505',await ev(()=>{const L=GroveBB.LN(GroveBB.BB().cv);return (L.A['3505']||[]).some(r=>/MOME permit/.test(r.d)&&r.r===300)}));
  ok('leaves Incoming once accepted',await ev(()=>!/MOME permit · Orchard/.test(document.getElementById('main').textContent)));
  await ev(()=>GroveShell.tool('clear','Permits'));await w(900);await ev(()=>GroveClear.ppick(null));await w(300);
  const del=page.locator('.cl-t tbody tr',{hasText:'New permit'});ok('only the one new permit',await del.count()===0);

  // ---------- DPR: Sign in person (Director)
  await ev(()=>{GroveShell.tool('dpr','Daily Reports');GroveDPR.day(1)});await w(1800);await page.locator('#main button',{hasText:/^Back$/}).click();await w(1000);
  const sip=page.locator('button[data-k="sigip:Director"]');ok('DPR has Sign in person',await sip.count()===1);
  await sip.click();await w(500);ok('pad opens',await ev(()=>!!document.getElementById('gsPad')));
  await page.locator('#mdl button',{hasText:'Cancel'}).click();await w(400);ok('Cancel places nothing',await ev(()=>!((GroveBoard.handle().get('dpr~1')||{}).d||{}).sig));
  await page.locator('button[data-k="sigip:Director"]').click();await w(400);await draw();await page.locator('#mdl button',{hasText:'Place'}).click();await w(1000);
  ok('Director signed in person on the DPR',await ev(()=>{const s=((GroveBoard.handle().get('dpr~1')||{}).d||{}).sig;return !!(s&&s.Director&&s.Director.ip&&s.Director.img)}));
  ok('Sign in person gone once signed',await page.locator('button[data-k="sigip:Director"]').count()===0);await shot('04-dpr-sign');
  await page.locator('button[data-k="unsig:Director"]').click();await w(800);ok('Remove takes it off',await ev(()=>!(((GroveBoard.handle().get('dpr~1')||{}).d||{}).sig||{}).Director));

  // ---------- Wrap Book
  await wb();ok('Wrap Book page',await ev(()=>page==='Wrap Book'&&/Wrap Book/.test(document.querySelector('#main h1').textContent)));
  ok('Day Tracker not offered, crew sheets not offered',await ev(()=>!GroveWBook.SEC.some(s=>/Tracker|personal/i.test(s.n))));
  ok('Permits section listed',await ev(()=>GroveWBook.listed().includes('perm')));
  await shot('05-book');
  // groups fold twice, kept after leaving
  const sum=g=>page.locator(`.wb-g[data-g="${g}"]>summary`);const isO=g=>ev(g=>document.querySelector(`.wb-g[data-g="${g}"]`).open,g);
  const o0=await isO('paper');await sum('paper').click();await w(300);ok('group opens',await isO('paper')!==o0);await sum('paper').click();await w(300);ok('group closes',await isO('paper')===o0);
  await sum('money').click();await w(300);const mo=await isO('money');await ev(()=>GroveShell.tool('needs'));await w(900);await wb();ok('group state kept after leaving',await isO('money')===mo);
  // ticks twice
  await ev(()=>{document.querySelectorAll('.wb-g').forEach(d=>d.open=true)});await w(200);
  const tk=k=>page.locator(`.wb-r[data-k="${k}"] input`);
  await tk('lp').click();await w(500);ok('untick Lighting Plan',!(await ev(()=>GroveWBook.chosen(null))).includes('lp'));
  await tk('lp').click();await w(500);ok('tick it again',(await ev(()=>GroveWBook.chosen(null))).includes('lp'));
  await tk('kf').click();await w(500);ok('Key frames start unticked and tick on',(await ev(()=>GroveWBook.chosen(null))).includes('kf'));
  await tk('kf').click();await w(500);ok('Key frames off again',!(await ev(()=>GroveWBook.chosen(null))).includes('kf'));
  // drag to reorder inside a group (twice)
  const ord=()=>ev(()=>GroveWBook.chosen(null).filter(k=>/^os_/.test(k)));
  const before=await ord();await page.locator('.wb-r[data-k="os_snd"]').dragTo(page.locator('.wb-r[data-k="os_cont"]'));await w(700);
  let after=await ord();ok('drag moves Sound reports first',after[0]==='os_snd'&&after.length===before.length);
  await page.locator('.wb-r[data-k="os_cont"]').dragTo(page.locator('.wb-r[data-k="os_snd"]'));await w(700);after=await ord();ok('drag back',after[0]==='os_cont');
  await page.locator('.wb-r[data-k="os_cont"]').dragTo(page.locator('.wb-r[data-k="perm"]'));await w(600);ok('no drag across groups',(await ord())[0]==='os_cont'&&(await ev(()=>GroveWBook.chosen(null).indexOf('perm')))>(await ev(()=>GroveWBook.chosen(null).indexOf('os_inc'))));

  // recipients: add twice, own selection, who, Sent twice, delete
  for(const n of ['Editor','NYU Production Office']){const i=page.locator('.wb-add');await i.fill(n);await i.press('Enter');await w(600)}
  let R=await B();ok('two recipients',R.rc.length===2);
  ok('focus stays on add',await ev(()=>document.activeElement&&document.activeElement.classList.contains('wb-add')));
  await page.locator('.wb-rc',{hasText:'Editor'}).locator('b').click();await w(700);ok('Editor picked',await ev(()=>!!document.querySelector('.wb-rc.on')&&/Back to the whole book/.test(document.getElementById('main').textContent)));
  await ev(()=>{document.querySelectorAll('.wb-g').forEach(d=>d.open=true)});
  for(const k of ['close','strip','call','perm','rel','clog','ret','kept','top','cost','exp','contacts','locs','ucast','lined','lp'])if(await tk(k).count()){await tk(k).click();await w(250)}
  const ed=await ev(()=>GroveWBook.chosen(GroveWBook.rec().rc.find(x=>x.n==='Editor').id));ok('Editor has their own selection ('+ed.join(',')+')',ed.includes('dpr')&&!ed.includes('top')&&ed.includes('os_cont'));
  ok('whole book unchanged',(await ev(()=>GroveWBook.chosen(null))).includes('top'));
  await shot('06-editor');
  // a member recipient who can't see money loses the money sections by itself
  await ev(()=>{const id=GroveWBook.rec().rc.find(x=>x.n==='NYU Production Office').id;GroveWBook.pick(id)});await w(700);
  const mem=await ev(()=>{const h=GroveBoard.handle();return Object.keys(h.doc.members||{}).find(u=>!(h.doc.owners||[]).includes(u))||''});
  if(mem){await page.locator('.wb-chg select').selectOption(mem);await w(700);ok('member without money access loses MONEY sections',!(await ev(()=>GroveWBook.chosen(GroveWBook.rec().rc.find(x=>x.n==='NYU Production Office').id))).includes('top'));
    await page.locator('.wb-chg select').selectOption('');await w(600)}
  ok('outside The Grove gets the whole book',(await ev(()=>GroveWBook.chosen(GroveWBook.rec().rc.find(x=>x.n==='NYU Production Office').id))).includes('top'));
  await page.locator('.wb-chg button',{hasText:'Back to the whole book'}).click();await w(600);ok('back to the whole book',await ev(()=>!document.querySelector('.wb-rc.on')));
  const sentBox=page.locator('.wb-rc',{hasText:'Editor'}).locator('input[type=checkbox]');await sentBox.click();await w(500);ok('Sent',!!(await B()).rc.find(x=>x.n==='Editor').sent);
  await page.locator('.wb-rc',{hasText:'Editor'}).locator('input[type=checkbox]').click();await w(500);ok('Sent off (second click)',!(await B()).rc.find(x=>x.n==='Editor').sent);
  const x2=page.locator('.wb-rc',{hasText:'NYU Production Office'}).locator('.wb-x');await x2.click();await w(300);ok('delete asks first',(await B()).rc.length===2);
  await page.locator('.wb-rc',{hasText:'NYU Production Office'}).locator('.wb-x').click();await w(600);ok('recipient deleted',(await B()).rc.length===1);

  // the PDF: whole book and a recipient copy, twice each
  for(let i=0;i<2;i++){await page.locator('.wb-dl .wr-btn',{hasText:'Download PDF'}).click();await page.waitForFunction(()=>document.querySelectorAll('#prbody .pgx').length>10,null,{timeout:120000});
    const n=await ev(()=>document.querySelectorAll('#prbody .pgx').length);ok(`book PDF pages (${n}) · ${i+1}`,n>40);await ev(()=>{document.body.classList.remove('printing');document.getElementById('prbody').innerHTML=''});await w(300)}
  const ePDF=await ev(async()=>{const id=GroveWBook.rec().rc.find(x=>x.n==='Editor').id;const b=await GroveWBook.book(id);return {n:b.pages.length,file:b.file,cover:b.pages[0].textContent}});
  ok(`Editor's copy is shorter (${ePDF.n} pages) and named for them`,ePDF.n<40&&/_E$/.test(ePDF.file)&&/Prepared for Editor/.test(ePDF.cover));
  ok('permit PDF is pages in the book',await ev(async()=>{const b=await GroveWBook.book(null);return b.pages.some(p=>/MOME permit/.test(p.textContent)&&p.querySelector('.wb-di img'))}));
  // preview twice
  for(let i=0;i<2;i++){await page.locator('.wb-dl .wr-btn',{hasText:'Preview'}).click();await page.waitForSelector('#wbPv .pgw',{timeout:120000});await w(500);ok('preview '+(i+1),await ev(()=>document.querySelectorAll('#wbPv .pgw').length>40));
    if(i===0)await page.keyboard.press('Escape');else await page.locator('#wbPv button',{hasText:'Close'}).click();await w(400);ok('preview closes '+(i+1),await ev(()=>!document.getElementById('wbPv')))}
  // ZIP: the permit as its own file
  const zf=await ev(()=>GroveWBook.zipFiles(null).map(f=>f.name));ok('ZIP holds the permit as its own file ('+zf.join(', ')+')',zf.some(n=>/Permits\/MOME permit\.pdf$/.test(n)));
  const [dl]=await Promise.all([page.waitForEvent('download',{timeout:20000}),page.locator('.wb-dl .wr-btn',{hasText:'Download ZIP'}).click()]);ok('ZIP downloads',/\.zip$/.test(dl.suggestedFilename()));

  // signing: Director in person, then the Producer makes it final
  await page.locator('.wb-sig button',{hasText:'Sign in person'}).first().click();await w(400);await draw();await page.locator('#mdl button',{hasText:'Place'}).click();await w(900);
  R=await B();ok('Director signed in person, still a draft',!!R.d.sig.Director&&R.v.length===0);
  await page.locator('.wb-sig>div',{hasText:'Director'}).locator('button',{hasText:'Remove'}).click();await w(300);await page.locator('.wb-sig>div',{hasText:'Director'}).locator('button',{hasText:'Remove'}).click();await w(700);
  ok('Director removed (click again)',!(await B()).d.sig.Director);
  await page.locator('.wb-sig>div',{hasText:'Director'}).locator('button',{hasText:'Sign in person'}).click();await w(400);await draw();await page.locator('#mdl button',{hasText:'Place'}).click();await w(900);
  await page.locator('.wb-sig>div',{hasText:'Producer'}).locator('button',{hasText:'Sign in person'}).click();await w(400);await draw();await page.locator('#mdl button',{hasText:'Place'}).click();await w(1200);
  R=await B();ok('Producer signing makes it FINAL v1',R.v.length===1&&R.v[0].n===1&&!!R.v[0].sig.Producer&&!!R.v[0].sig.Director&&!R.open);
  ok('chip reads FINAL · v1',await ev(()=>/FINAL · v1/.test(document.querySelector('.wb-chip').textContent)));
  ok('nothing changed yet',(await ev(()=>GroveWBook.changed())).length===0);
  const fb=await ev(async()=>{const b=await GroveWBook.book(null);return {cover:b.pages[0].textContent,imgs:b.pages[0].querySelectorAll('img').length,file:b.file}});
  ok('final cover carries both signatures',/Final · v1/.test(fb.cover)&&fb.imgs===2&&/_v1_/.test(fb.file));
  await shot('07-final');
  // a change after the final
  await ev(()=>GroveShell.tool('clear','Permits'));await w(700);await ev(()=>{const id=GroveClear.permits().find(p=>/MOME/.test(p.n)).id;GroveClear.pset(id,'st',3)});await w(800);
  await wb();ok('Changed since final names Permits',(await ev(()=>GroveWBook.changed())).includes('perm')&&await ev(()=>/Changed since final/.test(document.getElementById('main').textContent)));
  await shot('08-changed');
  await page.locator('.wb-chg .wr-btn',{hasText:'Make v2'}).click();await w(900);R=await B();ok('Make v2 opens a new draft',R.open===true&&await ev(()=>/DRAFT · v2/.test(document.querySelector('.wb-chip').textContent)));
  const lnk=page.locator('input[aria-label="Final copy link, v1"]');await lnk.fill('https://drive.google.com/file/d/test');await lnk.dispatchEvent('change');await w(600);
  ok('v1 keeps a link to its saved PDF',(await B()).v[0].link==='https://drive.google.com/file/d/test');
  await page.locator('.wb-sig>div',{hasText:'Producer'}).locator('button',{hasText:'Sign in person'}).click();await w(400);await draw();await page.locator('#mdl button',{hasText:'Place'}).click();await w(1200);
  R=await B();ok('Producer alone makes v2 final',R.v.length===2&&!R.v[1].sig.Director&&!R.open);
  ok('Director box can still be signed after',await page.locator('.wb-sig>div',{hasText:'Director'}).locator('button',{hasText:'Sign in person'}).count()===1);
  await page.locator('.wb-sig>div',{hasText:'Director'}).locator('button',{hasText:'Sign in person'}).click();await w(400);await draw();await page.locator('#mdl button',{hasText:'Place'}).click();await w(1000);
  ok('Director signed after the final',!!(await B()).v[1].sig.Director);

  // refresh keeps the page; side menu twice
  await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()==='wrap'&&document.querySelector('.wr h1'),null,{timeout:40000});await w(2500);
  ok('refresh returns to the Wrap Book',await ev(()=>page==='Wrap Book'&&/FINAL · v2/.test(document.querySelector('.wb-chip').textContent)));
  for(const p of ['Close-Out','Wrap Book','Union','Wrap Book']){await ev(p=>go(p),p);await w(700);ok('side menu '+p,await ev(p=>page===p,p))}
  ok('Timeline: Every permit approved option',await ev(()=>{const h=GroveBoard.handle();return h.all('clp').every(r=>+r.d.st===3)}));
  await shot('09-end');
}
