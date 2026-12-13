// Delivery › Press Kit (Festival Plan proposal items, Dec 12): every new control twice, leave and come back, refresh.
// Desktop: STEPS=./pk.mjs node jb.mjs out · phone: W=390 HH=844 · blank non-NYU production: BLANK=1
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const PH=page.viewportSize().width<700;const fits=()=>ev(()=>document.documentElement.scrollWidth<=window.innerWidth+1);
  const R=()=>ev(()=>GroveDeliv._rec());const click=async l=>{for(let t=0;t<3;t++){try{const x=page.locator(l).first();await x.scrollIntoViewIfNeeded({timeout:8000});if(PH)await x.tap({timeout:8000});else await x.click({timeout:8000});return}catch(z){if(t===2)throw z;await page.waitForTimeout(400)}}};
  await ev(()=>{window._pc=0;window.print=()=>{window._pc++;setTimeout(()=>dispatchEvent(new Event('afterprint')),20)}});
  if(process.env.BLANK){const pid=await ev(async()=>GroveData.create({title:'Blank Press Kit',start:'dist'}));await ev(id=>GroveShell.open(id),pid);await w(5000)}
  await ev(()=>GroveShell.tool('deliv'));await w(1800);
  // one delivery so a cover sheet exists
  await ev(()=>{GroveDeliv.newOpen();GroveDeliv.newSet('n','Palm Springs ShortFest');['pk','epk','pnotes','syn'].forEach(k=>GroveDeliv.newTick(k,true));GroveDeliv.create()});await w(900);
  ok('built-in EPK + production notes items',await ev(()=>{const it=GroveDeliv._rec().dl[0].items;return it.some(x=>x.k==='epk'&&x.src==='k:epk')&&it.some(x=>x.k==='pnotes'&&x.src==='k:notes')}));
  await ev(()=>GroveDeliv.go('Press Kit'));await w(600);
  const seg=async n=>{await click(`.dv-seg button:text-is("${n}")`);await w(400)};
  const on=()=>ev(()=>(document.querySelector('.dv-seg button.on')||{}).textContent);
  for(let k=0;k<2;k++)for(const n of ['Bios','Media','Press','Facts','Text']){await seg(n);ok(`section ${n} #${k+1}`,await on()===n)}
  if(PH)ok('sections fit on a phone',await fits());
  const fill=async(l,v)=>{for(let t=0;t<3;t++){try{const x=page.locator(l).first();await x.scrollIntoViewIfNeeded({timeout:8000});await x.fill(v,{timeout:8000});await x.press('Tab');await w(450);return}catch(z){if(t===2)throw z;await w(400)}}};
  const W=n=>Array.from({length:n},(_,i)=>'word'+i).join(' ');
  // ---- Text
  await fill('textarea[aria-label="Summary"]',W(10));
  ok('short summary counts red',await page.locator('.dv-tx:has(textarea[aria-label="Summary"]) .dv-wc.dv-bad').count()===1);
  await fill('textarea[aria-label="Summary"]',W(30));
  ok('summary in range not red',await page.locator('.dv-tx:has(textarea[aria-label="Summary"]) .dv-wc.dv-bad').count()===0);
  ok('summary saved',(await R()).pk.t.sum.split(' ').length===30);
  await page.locator('textarea[aria-label="Summary"]').fill(W(60));ok('count updates while typing',await page.locator('.dv-tx:has(textarea[aria-label="Summary"]) .dv-wc').textContent()==='60 words');await page.locator('textarea[aria-label="Summary"]').press('Tab');await w(400);
  await fill('textarea[aria-label="Summary"]',W(40));
  await fill('textarea[aria-label="Logline"]','A girl who sorts apples spends one last harvest deciding whether to stay.');
  await fill('textarea[aria-label="Short synopsis"]',W(150));await fill('textarea[aria-label="Long synopsis"]',W(600));
  ok('range labels show',(await page.locator('.dv-rg').allTextContents()).join('|').includes('500–1,000 words'));
  for(let k=0;k<2;k++){await click('.dv-tx:has(textarea[aria-label="Long synopsis"]) .dv-i');await w(300);ok('long synopsis i shows #'+(k+1),/ending/.test(await page.locator('.dv-tip').first().textContent()));await click('.dv-tx:has(textarea[aria-label="Long synopsis"]) .dv-i');await w(300);ok('i hides #'+(k+1),await page.locator('.dv-tip').count()===0)}
  await fill('textarea[aria-label="Production notes"]',W(520));
  ok('notes saved and Ready',await ev(()=>GroveDeliv._st()[0].find(x=>x[0]==='Production notes')[1]==='ready'));
  // FAQs
  await page.locator('details:has(>summary b:has-text("Journalist FAQs"))').evaluate(d=>d.open=true);await w(200);
  ok('seven starting questions',await page.locator('textarea[aria-label="Question"]').count()===7);
  await fill('textarea[aria-label="Answer to Where did the idea for the film come from?"]','From the orchard my grandmother ran.');
  ok('answer saved (questions now hers)',(await R()).pk.faq.length===7&&(await R()).pk.faq[0].a.startsWith('From'));
  await fill('input[aria-label="Add a question"]','Was it shot on film?');ok('question added',(await R()).pk.faq.length===8);
  const nQ=(await R()).pk.faq.length;await click('tr:has(textarea[aria-label="Answer to What are you working on next?"]) button[aria-label="Remove question"]');await w(250);ok('remove asks first',(await R()).pk.faq.length===nQ);
  await click('tr:has(textarea[aria-label="Answer to What are you working on next?"]) button[aria-label="Remove question"]');await w(500);ok('removed on second click',(await R()).pk.faq.length===nQ-1);
  for(let k=0;k<2;k++){await click('summary:has(b:has-text("Journalist FAQs")) .dv-i');await w(300);ok('FAQ i #'+(k+1),await page.locator('.dv-tip').count()===1);await click('summary:has(b:has-text("Journalist FAQs")) .dv-i');await w(300)}
  ok('FAQ group still open after i',await page.locator('details:has(>summary b:has-text("Journalist FAQs"))').evaluate(d=>d.open));
  ok('only answered FAQs print',await ev(()=>{const p=GroveDeliv._pkParts().find(x=>x.h==='Journalist FAQs');return p&&p.v.length===1}));
  await shot('k1-text');if(PH)ok('text fits',await fits());
  // ---- Bios
  await seg('Bios');
  await fill('textarea[aria-label="The filmmaker’s story"]','Grew up picking apples in the Hudson Valley.');ok('story saved',(await R()).pk.t.story.includes('Hudson'));
  const bio=page.locator('textarea[aria-label^="Bio of"]');const nb=await bio.count();
  if(nb){await bio.first().fill(W(60));await bio.first().press('Tab');await w(450);ok('short bio counts red',await page.locator('tr.dv-r').filter({has:bio.first()}).locator('.dv-wc.dv-bad').count()===1||await page.locator('.dv-bio .dv-wc.dv-bad').count()>=1);
    await bio.first().fill(W(150));await bio.first().press('Tab');await w(450);ok('bio in range',await page.locator('.dv-bio .dv-wc.dv-bad').count()===0)}
  else{await fill('input[aria-label="Add a bio"]','Ana Ruiz');ok('bio added on blank',(await R()).pk.bios.length===1)}
  ok('bio range shown',(await page.locator('summary:has(b:text-is("Bios")) .cnt').textContent()).includes('100–500 words each'));
  await shot('k2-bios');if(PH)ok('bios fits',await fits());
  // ---- Media
  await seg('Media');
  for(const n of ['Still 01','Still 02']){await fill('input[aria-label="Add a file"]',n)}
  let r=await R();ok('first still becomes the lead',r.pk.lead===r.pk.files[0].id);
  for(let k=0;k<2;k++){await click('input[aria-label="Lead image Still 02"]');await w(450);r=await R();ok('lead moves to Still 02 #'+(k+1),r.pk.lead===r.pk.files[1].id)}
  await fill('tr:has(input[aria-label="Lead image Still 02"]) input[aria-label="Actors and characters"]','Tess Albright as June');
  await fill('tr:has(input[aria-label="Lead image Still 02"]) input[aria-label="Photographer"]','Lee Ono');
  await fill('tr:has(input[aria-label="Lead image Still 02"]) input[aria-label="Copyright"]','© 2027 Clementine Films');
  await fill('tr:has(input[aria-label="Lead image Still 02"]) input[aria-label="Link"]','https://drive.google.com/still02');
  r=await R();const s2=r.pk.files[1];ok('still caption fields saved',s2.cap.includes('June')&&s2.ph==='Lee Ono'&&s2.cr.startsWith('©'));
  ok('lead prints first with photo credit',await ev(()=>{const p=GroveDeliv._pkParts().find(x=>x.h==='Stills & files');return p&&/Lead image/.test(p.v[0].n)&&/Photo: Lee Ono/.test(p.v[0].cap)}));
  for(let k=0;k<2;k++){await click('summary:has(b:has-text("Stills")) .dv-i');await w(300);ok('lead i #'+(k+1),await page.locator('.dv-tip').count()===1);await click('summary:has(b:has-text("Stills")) .dv-i');await w(300)}
  await click('tr:has(input[aria-label="Lead image Still 02"]) button[aria-label="Remove file"]');await w(250);await click('tr:has(input[aria-label="Lead image Still 02"]) button[aria-label="Remove file"]');await w(500);
  r=await R();ok('removing the lead passes it to the next still',r.pk.files.length===1&&r.pk.lead===r.pk.files[0].id);
  // EPK
  await page.locator('details:has(>summary b:text-is("EPK"))').evaluate(d=>d.open=true);await w(250);
  await fill('input[aria-label="Trailer link"]','https://vimeo.com/trailer');await fill('input[aria-label="Split-track trailer link"]','https://vimeo.com/split');await fill('input[aria-label="Title-logo still link"]','https://drive.google.com/logo');
  ok('EPK item Ready by itself',await ev(()=>GroveDeliv._st()[0].find(x=>x[0]==='EPK')[1]==='ready'));
  await fill('input[aria-label="Add a selected scene"]','Sc 4 · The barn');
  await fill('input[aria-label="Running time (min:sec)"]','1:20');ok('over a minute flagged',await page.locator('tr:has(input[aria-label="Running time (min:sec)"]) td.dv-e.bad').count()===1);
  await fill('input[aria-label="Running time (min:sec)"]','abc');ok('bad time refused',(await R()).pk.epk.sc[0].rt===80);
  await fill('input[aria-label="Running time (min:sec)"]','0:45');ok('under a minute clear',await page.locator('tr:has(input[aria-label="Running time (min:sec)"]) td.dv-e.bad').count()===0&&(await R()).pk.epk.sc[0].rt===45);
  await fill('input[aria-label="Scene link"]','https://vimeo.com/sc4');
  await fill('textarea[aria-label="Usage terms"]','For press and festival promotion of the film only.');
  await fill('input[aria-label="Usage until"]','2027-12-31');
  r=await R();ok('usage + window saved',r.pk.epk.use.startsWith('For press')&&r.pk.epk.to==='2027-12-31');
  for(let k=0;k<2;k++){await click('tr:has(b:text-is("Split-track trailer")) .dv-i');await w(300);ok('split-track i #'+(k+1),/no narration/.test(await page.locator('.dv-tip').first().textContent()));await click('tr:has(b:text-is("Split-track trailer")) .dv-i');await w(300)}
  ok('EPK prints scenes with running time',await ev(()=>{const p=GroveDeliv._pkParts().find(x=>x.h==='EPK');return p&&p.v.some(x=>/0:45/.test(x[0]))&&p.v.some(x=>x[0]==='Usage'&&/until/.test(x[1]))}));
  // capture during production
  ok('three capture items to start',await page.locator('input[aria-label="What to capture"]').count()===3);
  const dn=page.locator('input[aria-label="Done: EPK interviews"]');
  for(let k=0;k<2;k++){await click('input[aria-label="Done: EPK interviews"]');await w(450);ok('capture ticks on #'+(k+1),(await R()).pk.cap.find(c=>c.k==='epk').done===true);await click('input[aria-label="Done: EPK interviews"]');await w(450);ok('capture ticks off #'+(k+1),(await R()).pk.cap.find(c=>c.k==='epk').done===false)}
  await fill('input[aria-label="Who captures EPK interviews"]','Nell Park');ok('who saved',(await R()).pk.cap.find(c=>c.k==='epk').who==='Nell Park');
  for(let k=0;k<2;k++){await click('tr:has(input[aria-label="Done: EPK interviews"]) .dv-i');await w(300);ok('EPK interviews i #'+(k+1),/10–15-second/.test(await page.locator('.dv-tip').first().textContent()));await click('tr:has(input[aria-label="Done: EPK interviews"]) .dv-i');await w(300)}
  await fill('input[aria-label="Add something to capture"]','B-roll of the orchard');ok('capture item added',(await R()).pk.cap.length===4);
  await click('tr:has(input[value="B-roll of the orchard"]) button[aria-label="Remove capture item"]');await w(250);await click('tr:has(input[value="B-roll of the orchard"]) button[aria-label="Remove capture item"]');await w(500);ok('capture item removed',(await R()).pk.cap.length===3);
  await shot('k3-media');if(PH)ok('media fits',await fits());
  // ---- Press
  await seg('Press');
  await page.locator('details:has(>summary b:has-text("Press clips"))').evaluate(d=>d.open=true);await w(200);
  await fill('input[aria-label="Add a press clip"]','Filmmaker Magazine');
  await fill('textarea[aria-label="Quote or headline"]','A quiet, devastating debut.');
  ok('clip held back with no public screening',(await page.locator('summary:has(b:has-text("Press clips")) .cnt').textContent()).includes('held back'));
  for(let k=0;k<2;k++){await click('input[aria-label="Cleared to use: Filmmaker Magazine"]');await w(450);ok('cleared on #'+(k+1),(await R()).pk.clips[0].ok===true);await click('input[aria-label="Cleared to use: Filmmaker Magazine"]');await w(450);ok('cleared off #'+(k+1),(await R()).pk.clips[0].ok===false)}
  await click('input[aria-label="Cleared to use: Filmmaker Magazine"]');await w(450);
  ok('cleared clip still held back',await ev(()=>!GroveDeliv._pkParts().some(x=>x.h==='Press')));
  const yd=await ev(()=>{const d=new Date(Date.now()-864e5);return d.toISOString().slice(0,10)});
  await page.locator('details:has(>summary b:text-is("Screenings & awards"))').evaluate(d=>d.open=true);
  await fill('input[aria-label="Add a screening or award"]','NYU First-Year Showcase');
  await ev(d=>{const o=GroveDeliv._rec();const x=o.pk.scr[o.pk.scr.length-1];GroveDeliv.scset(x.id,'d',d)},yd);await w(500);
  ok('clip prints after the first public screening',await ev(()=>GroveDeliv._pkParts().some(x=>x.h==='Press')));
  await page.locator('tr:has(input[value="NYU First-Year Showcase"]) select[aria-label="Public or invite-only"]').selectOption('Invite-only');await w(500);
  ok('invite-only screening keeps clips back',await ev(()=>!GroveDeliv._pkParts().some(x=>x.h==='Press')));
  await page.locator('tr:has(input[value="NYU First-Year Showcase"]) select[aria-label="Public or invite-only"]').selectOption('Public');await w(500);
  // cover sheets
  await page.locator('details:has(>summary b:has-text("Cover sheets"))').evaluate(d=>d.open=true);await w(200);
  await fill('input[aria-label="Attending contact for Palm Springs ShortFest"]','Max Reyes');await fill('input[aria-label="Cell for Palm Springs ShortFest"]','(917) 555-0142');
  r=await R();const did=r.dl[0].id;ok('cover contact saved',r.pk.cov[did].n==='Max Reyes'&&r.pk.cov[did].c==='(917) 555-0142');
  ok('cover sheet carries contact + cell + recipient',await ev(id=>{const h=GroveDeliv._src('pkc',id).h;return /Max Reyes/.test(h)&&/555-0142/.test(h)&&/Palm Springs ShortFest/.test(h)&&/dvp-cov/.test(h)},did));
  for(let k=0;k<2;k++){const n0=await ev(()=>window._pc);await click('button[aria-label="Press kit with cover sheet for Palm Springs ShortFest"]');await w(1500);ok('cover PDF prints #'+(k+1),await ev(()=>window._pc)>n0)}
  await shot('k4-press');if(PH)ok('press fits',await fits());
  // ---- Facts
  await seg('Facts');ok('technical sheet open',await page.locator('input[aria-label="Runtime"]').isVisible());
  // ---- whole kit: PDF + Word
  ok('press kit print has every new part',await ev(()=>{const h=GroveDeliv._src('pk').h;return ['Summary','Production notes','The filmmaker’s story','Journalist FAQs','EPK','Press'].every(t=>h.includes(t))}));
  if(!PH){const dx=page.waitForEvent('download');await click('.dv-top button:text-is("Word")');const d1=await dx;ok('Word downloads',(await d1.suggestedFilename()).endsWith('.docx'));
    const dx2=page.waitForEvent('download');await click('.dv-top button:text-is("Word")');const d2=await dx2;ok('Word downloads again',(await d2.suggestedFilename()).endsWith('.docx'))}
  for(let k=0;k<2;k++){const n0=await ev(()=>window._pc);await click('.dv-top button:text-is("PDF")');await w(1500);ok('press kit PDF #'+(k+1),await ev(()=>window._pc)>n0)}
  ok('Festival Plan hook returns the new parts',await ev(()=>{const p=GroveDeliv.pressKit();return p.faq.length&&p.epk.tr&&p.capture.length===3&&p.clipsOut.length===1&&!!p.firstPublic}));
  // leave and come back, section remembered; refresh keeps data
  await seg('Media');await ev(()=>GroveShell.tool('credits'));await w(800);await ev(()=>GroveDeliv.go('Press Kit'));await w(800);
  ok('re-enter keeps the section',await on()==='Media');ok('re-enter controls work',await page.locator('input[aria-label="Add a file"]').isVisible());
  await fill('input[aria-label="Add a file"]','Still 03');ok('add after re-enter',(await R()).pk.files.length===2);
  await page.reload();await page.waitForFunction(()=>document.querySelector('.dv-top h1'),null,{timeout:30000});await w(1500);
  ok('refresh keeps Press Kit',await ev(()=>document.querySelector('.dv-top h1').textContent==='Press Kit'));
  r=await R();ok('data kept after refresh',r.pk.t.sum&&r.pk.epk.sc.length===1&&r.pk.clips.length===1&&r.pk.files.length===2);
  for(const n of ['Text','Bios','Media','Press','Facts']){await seg(n);ok(`after refresh ${n}`,await on()===n)}
  await shot('k5-facts');
};
