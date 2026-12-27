// Credits on the sample (desktop): every control at least twice, leave and re-enter, refresh.
// STEPS=./credits.mjs node jb.mjs out   (W=390 HH=844 → creditsph.mjs; BLANK=1 → creditsblank.mjs)
import fs from 'fs';import {execSync} from 'child_process';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);// Stage B (10): only cleared songs print, so the sample's song is cleared first
  await ev(()=>{const h=GroveShell.handle();for(const r of h.all('clc'))if(r.d&&r.d.kind==='Music')h.put(r.id,{t:'clc',ar:r.ar,w:r.w,d:Object.assign({},r.d,{st:3,m2:Object.assign({},r.d.m2||{},{st:3})})})});
  const go=async(p)=>{await ev(p=>GroveShell.tool('credits',p),p||'Credit List');await w(1200)};
  const R=()=>ev(()=>GroveCredits._rec());const M=()=>ev(()=>GroveCredits._model());
  const rowOf=async t=>page.locator(`tr.cr-r:has(input[value="${t}"])`).first();
  await ev(()=>{window.print=()=>{window._printed=(window._printed||0)+1}});
  await go();
  // pages and leaving the tool, twice
  for(let k=0;k<2;k++){for(const p of ['Promised','Sign-Off','Print','Credit List']){await ev(p=>go(p),p);await w(700);ok(`menu ${p} #${k+1}`,await ev(p=>document.querySelector('.cr-top h1')?.textContent===p,p))}
    await ev(()=>GroveShell.tool('postsch'));await w(800);await go();ok('back from Post Schedule #'+(k+1),await ev(()=>document.querySelector('.cr-top h1')?.textContent==='Credit List'))}
  const m0=await M();
  ok('short opening: a film by + title',m0.open.length===2&&m0.open[0].r==='a film by'&&m0.open[1].k==='title');
  ok('end cards start with Directed by, Starring last',m0.end[0].r==='Directed by'&&m0.end[m0.end.length-1].r==='Starring');
  ok('cast in order of appearance',JSON.stringify(m0.crawl.slice(1,4).map(x=>x.r))==='["June","Walt","Marisol"]');
  ok('day player after cast',m0.crawl[4].r==='Regular');
  ok('Production heading before Camera',m0.crawl.findIndex(x=>x.x==='Production')<m0.crawl.findIndex(x=>x.x==='Camera'));
  ok('music block from Music',m0.crawl.some(x=>x.k==='m'&&x.L.length));
  ok('legal lines last',/fictitious/.test(m0.crawl[m0.crawl.length-1].x||''));
  ok('title line visible (white on black)',await ev(()=>{const i=document.querySelector('.cr-ti input');return i&&getComputedStyle(i).color==='rgb(255, 255, 255)'&&i.value.length>3}));
  await shot('01-list');
  // folds twice
  for(let k=0;k<2;k++){await page.locator('details.cr-g[data-sec="end"] > summary').click();await w(300);ok('End cards open #'+(k+1),await ev(()=>document.querySelector('details.cr-g[data-sec="end"]').open));
    await page.locator('details.cr-g[data-sec="end"] > summary').click();await w(300);ok('End cards closed #'+(k+1),await ev(()=>!document.querySelector('details.cr-g[data-sec="end"]').open))}
  await page.locator('details.cr-g[data-sec="end"] > summary').click();await w(300);
  // credits length, twice + a bad value
  for(const [v,s] of [['1:40',100],['1:55',115]]){const i=page.locator('input[aria-label="Credits length (min:sec)"]');await i.fill(v);await i.press('Tab');await w(700);ok('length '+v,(await R()).len===s&&await page.locator('input[aria-label="Credits length (min:sec)"]').inputValue()==='0'+v)}
  {const i=page.locator('input[aria-label="Credits length (min:sec)"]');await i.fill('1:9x');await i.press('Tab');await w(700);ok('bad length refused',(await R()).len===115)}
  // flags: edge twice, count opens all, Clear, Keep this name
  const nf0=await ev(()=>+document.querySelector('.cr-bad b').textContent);ok('3 need something (cast names to confirm)',nf0===3);
  const edge=()=>page.locator('tr.cr-r:has(input[value="June"]) td.cr-e.bad');
  await edge().click();await w(400);ok('edge shows why',await page.locator('.cr-why').count()===1&&/Name to confirm/.test(await page.locator('.cr-why').first().textContent()));
  await edge().click();await w(400);ok('edge again hides',await page.locator('.cr-why').count()===0);
  await page.locator('.cr-bad:has-text("need")').click();await w(400);ok('count opens every reason',await page.locator('.cr-why').count()>=3);
  await page.locator('.cr-bad:has-text("need")').click();await w(400);ok('count again closes',await page.locator('.cr-why').count()===0);
  await edge().click();await w(400);await page.locator('.cr-why button:text-is("Clear")').first().click();await w(800);
  ok('Clear removes June flag (and the same person on Starring)',await ev(()=>+document.querySelector('.cr-bad b').textContent)===2&&await edge().count()===0);
  await page.locator('tr.cr-r:has(input[value="Walt"]) td.cr-e.bad').click();await w(400);await page.locator('.cr-why button:text-is("Keep this name")').first().click();await w(800);
  ok('Keep this name clears Walt',await ev(()=>+document.querySelector('.cr-bad b').textContent)===1);
  // role edit twice
  for(const v of ['First Assistant Director','1st Assistant Director']){const i=page.locator('tr.cr-r input[aria-label="Role"]').nth(await ev(()=>[...document.querySelectorAll('tr.cr-r input[aria-label="Role"]')].findIndex(i=>/Assistant Director/.test(i.value)&&/1st|First/.test(i.value))));await i.fill(v);await i.press('Tab');await w(700);
    ok('role → '+v,(await M()).crawl.some(x=>x.r===v&&x.n[0]==='Leo Marsh'))}
  // name override twice, then back to the People name
  const nm=()=>page.locator('tr.cr-r:has(input[value="Electrician"]) input[aria-label="Name"]');
  for(const v of ['Theodore Vance','Teddy Vance']){await nm().fill(v);await nm().press('Tab');await w(700);ok('name → '+v,(await M()).crawl.some(x=>x.r==='Electrician'&&x.n[0]===v))}
  ok('People not changed before lock',await ev(()=>!(GrovePeople.all().find(p=>p.name==='Theo Vance')||{}).credit));
  // add a credit (role, then a name from People), twice
  for(const [role,name] of [['Steadicam Operator','Kai Moreno'],['Data Wrangler','Rosa Ng']]){const a=page.locator('details.cr-g[data-sec="crawl"] input[aria-label="Add a credit in Crawl"]');await a.fill(role);await a.press('Enter');await w(900);
    ok('new line '+role+' with name box focused',await ev(()=>document.activeElement&&document.activeElement.id==='crAddN'));await page.keyboard.type(name);await page.keyboard.press('Enter');await w(900);
    const mm=await M();ok(`${role} · ${name}`,mm.crawl.some(x=>x.r===role&&x.n[0]===name))}
  ok('People name kept a link',await ev(()=>GroveCredits._rec().L.find(l=>l.r==='Steadicam Operator').who[0].pid==='pp~o9'));
  ok('typed name kept as typed',await ev(()=>GroveCredits._rec().L.find(l=>l.r==='Data Wrangler').who[0].n==='Rosa Ng'));
  // + heading and + line of text
  await page.locator('details.cr-g[data-sec="crawl"] button:text-is("+ Heading")').click();await w(800);await page.keyboard.type('Second Unit');await page.keyboard.press('Tab');await w(700);
  ok('heading added',(await M()).crawl.some(x=>x.k==='h'&&x.x==='Second Unit'));
  await page.locator('details.cr-g[data-sec="crawl"] button:text-is("+ Line of text")').click();await w(800);await page.keyboard.type('Shot on 16mm');await page.keyboard.press('Tab');await w(700);
  ok('text line added before legal lines',await ev(()=>{const c=GroveCredits._model().crawl;const i=c.findIndex(x=>x.x==='Shot on 16mm');return i>0&&/Filmed on location/.test(c[i+1].x||'')}));
  // + name on a card, twice
  for(const n of ['Mo Diallo','Leo Marsh']){await page.locator('tr.cr-r:has(input[value="Produced by"])').hover();await page.locator('tr.cr-r:has(input[value="Produced by"]) .cr-pl').click();await page.waitForFunction(()=>document.activeElement&&document.activeElement.id==='crAddN',null,{timeout:5000}).catch(()=>{});await w(300);await page.keyboard.type(n);await page.keyboard.press('Enter');
    await page.waitForFunction(n=>GroveCredits._model().end.find(x=>x.r==='Produced by').n.includes(n),n,{timeout:4000}).catch(()=>{});ok('card name added '+n,(await M()).end.find(x=>x.r==='Produced by').n.includes(n))}
  // removing a name from a card by emptying it
  {const i=page.locator('tr.cr-r:has(input[value="Produced by"]) input[aria-label="Name"]').last();await i.fill('');await i.press('Tab');await w(800);ok('emptied name removed from card',!(await M()).end.find(x=>x.r==='Produced by').n.includes('Leo Marsh'))}
  // delete a person line → Not credited → Restore, twice
  for(let k=0;k<2;k++){await page.locator('tr.cr-r:has(input[value="Driver"]) button.cr-x').click();await w(900);ok('Driver line removed #'+(k+1),!(await M()).crawl.some(x=>x.r==='Driver'));
    ok('Gus Patel in Not credited #'+(k+1),(await R()).nc.includes('pp~o20'));
    await page.locator('details.cr-g:has(summary:has-text("Not credited")) > summary').click();await w(400);await page.locator('details.cr-g:has(summary:has-text("Not credited")) button:text-is("Restore")').click();await w(900);
    ok('restored #'+(k+1),(await M()).crawl.some(x=>x.r==='Driver'&&x.n[0]==='Gus Patel'))}
  // DPR flag on a not-credited person who worked
  await page.locator('tr.cr-r:has(input[value="Gaffer"]) button.cr-x').click();await w(900);
  const dprFlag=await ev(()=>[...GroveCredits._flags().keys()].includes('nc:pp~o10'));ok('worked with no credit flag (Jo Kim on a DPR)',dprFlag);
  if(dprFlag){await page.locator('details.cr-g:has(summary:has-text("Not credited")) > summary').click().catch(()=>{});await w(300);await page.locator('details.cr-g:has(summary:has-text("Not credited")) td.cr-e.bad').click();await w(400);
    ok('why shows the DPR days',/On the DPRs for Day/.test(await page.locator('.cr-why').last().textContent()));await shot('02-notcredited')}
  await page.locator('details.cr-g:has(summary:has-text("Not credited")) button:text-is("Restore")').first().click();await w(900);
  // delete a text line: asks first
  {const n0=(await R()).L.length;await page.locator('tr.cr-r:has(input[value="Shot on 16mm"]) button.cr-x').click();await w(300);ok('text ✕ asks first',(await R()).L.length===n0);
    await page.locator('tr.cr-r:has(input[value="Shot on 16mm"]) button.cr-x').click();await w(800);ok('text line removed on second click',(await R()).L.length===n0-1)}
  // drag: Steadicam line up above 1st AC; then a crawl line into End cards; title into End cards and back
  const drag=async(from,to,before=true)=>{await page.locator(from).first().scrollIntoViewIfNeeded();const a=await page.locator(from).first().boundingBox();await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();
    await page.mouse.move(a.x+a.width/2,a.y+a.height/2+8,{steps:3});const vh=page.viewportSize().height;const mt=await ev(()=>Math.max(0,document.getElementById('main').getBoundingClientRect().top));
    for(let k=0;k<80;k++){const b=await page.locator(to).first().boundingBox();if(b&&b.y>mt+60&&b.y+b.height<vh-60){await page.mouse.move(b.x+40,before?b.y+4:b.y+b.height-4,{steps:6});break}
      await page.mouse.move(a.x+a.width/2,!b||b.y<mt+60?mt+5:vh-5,{steps:2});await w(120)}
    // the page may have scrolled under the pointer at the window's edge: aim again at where the row is now, as a person would
    for(let k=0;k<3;k++){await w(150);const b=await page.locator(to).first().boundingBox();if(b)await page.mouse.move(b.x+40,before?b.y+4:b.y+b.height-4,{steps:3})}
    await page.mouse.up();await w(900)};
  await drag('tr.cr-r:has(input[value="Steadicam Operator"]) .cr-h','tr.cr-r:has(input[value="1st Assistant Camera"])');
  ok('drag reorders within crawl',await ev(()=>{const c=GroveCredits._model().crawl.map(x=>x.r);return c.indexOf('Steadicam Operator')===c.indexOf('1st Assistant Camera')-1}));
  await drag('tr.cr-r:has(input[value="1st Assistant Camera"]) .cr-h','tr.cr-r:has(input[value="1st Assistant Camera"])');
  ok('drop on itself changes nothing',await ev(()=>{const c=GroveCredits._model().crawl.map(x=>x.r);return c.indexOf('Steadicam Operator')===c.indexOf('1st Assistant Camera')-1}));
  await drag('tr.cr-r:has(input[value="Gaffer"]) .cr-h','details.cr-g[data-sec="end"] tr.cr-r:has(input[value="Starring"])',false);
  ok('drag into End cards',(await M()).end.some(x=>x.r==='Gaffer'));
  await drag('tr.cr-ti .cr-h','details.cr-g[data-sec="end"] tr.cr-r:has(input[value="Directed by"])');
  ok('title moves to End cards',(await M()).end[0].k==='title'&&!(await M()).open.some(x=>x.k==='title'));
  await shot('03-dragged');
  await drag('tr.cr-ti .cr-h','details.cr-g[data-sec="open"] tr.cr-r:has(input[value="a film by"])',false);
  ok('title back after a film by',JSON.stringify((await M()).open.map(x=>x.k))==='["p","title"]');
  await drag('details.cr-g[data-sec="end"] tr.cr-r:has(input[value="Gaffer"]) .cr-h','tr.cr-r:has(input[value="Electrician"])');
  ok('Gaffer back in crawl',(await M()).crawl.some(x=>x.r==='Gaffer')&&!(await M()).end.some(x=>x.r==='Gaffer'));
  // thanks: alphabetical, then drag sets her order
  for(const t of ['Zed’s Deli','Apple Hill Farm']){const a=page.locator('input[aria-label="Add thanks"]');await a.fill(t);await a.press('Enter');await w(900)}
  ok('thanks alphabetical',JSON.stringify((await M()).crawl.find(x=>x.k==='thx').L)==='["Apple Hill Farm","Zed’s Deli"]');
  await drag('details.cr-g[data-sec="th"] tr.cr-r:has(input[value="Zed’s Deli"]) .cr-h','details.cr-g[data-sec="th"] tr.cr-r:has(input[value="Apple Hill Farm"])');
  ok('thanks dragged by hand',JSON.stringify((await M()).crawl.find(x=>x.k==='thx').L)==='["Zed’s Deli","Apple Hill Farm"]'&&(await R()).thOrd);
  {const a=page.locator('input[aria-label="Add thanks"]');await a.fill('Mill Road Diner');await a.press('Enter');await w(900);ok('new thanks goes at the end once ordered by hand',(await M()).crawl.find(x=>x.k==='thx').L.slice(-1)[0]==='Mill Road Diner')}
  // export menu, twice; Word twice; text; copy; PDF
  for(let k=0;k<2;k++){await page.locator('.cr-top button:text-is("Export ▾")').click();await w(400);ok('export menu opens #'+(k+1),await page.locator('.cr-menu').count()===1);await page.locator('.cr-top h1').click();await w(400);ok('click away closes #'+(k+1),await page.locator('.cr-menu').count()===0)}
  for(let k=1;k<=2;k++){await page.locator('.cr-top button:text-is("Export ▾")').click();await w(300);const [dl]=await Promise.all([page.waitForEvent('download',{timeout:20000}),page.locator('.cr-menu button:text-is("Draft · Word (.docx)")').click()]);
    const f=`/tmp/credits-${k}.docx`;await dl.saveAs(f);ok(`Word #${k} ${dl.suggestedFilename()}`,/_Credits_Draft_\d{4}-\d\d-\d\d\.docx$/.test(dl.suggestedFilename()));
    const x=execSync(`unzip -p ${f} word/document.xml`).toString();ok(`Word #${k} has cards, crawl and music`,/Directed by/.test(x)&&/Leo Marsh/.test(x)&&/Radio song/.test(x)&&/w:tbl/.test(x));await w(500)}
  try{execSync('cd /tmp && rm -rf dx && mkdir dx && cd dx && cp ../credits-1.docx c.docx && soffice --headless --convert-to pdf c.docx >/dev/null 2>&1');ok('Word file opens in LibreOffice',fs.existsSync('/tmp/dx/c.pdf'))}catch(e){ok('Word file opens in LibreOffice',false)}
  {await page.locator('.cr-top button:text-is("Export ▾")').click();await w(300);const [dl]=await Promise.all([page.waitForEvent('download',{timeout:20000}),page.locator('.cr-menu button:text-is("Draft · Text (.txt)")').click()]);const f='/tmp/credits.txt';await dl.saveAs(f);const t=fs.readFileSync(f,'utf8');
    ok('text: tab between role and name',/1st Assistant Director\tLeo Marsh/.test(t)&&/^OPENING TITLES/m.test(t)&&/^CRAWL/m.test(t))}
  await page.locator('.cr-top button:text-is("Export ▾")').click();await w(300);await page.locator('.cr-menu button:text-is("Draft · Copy text")').click();await w(600);ok('copy makes the same text',await ev(()=>window._crLast&&window._crLast.fmt==='copy'&&/Leo Marsh/.test(window._crLast.t)));
  for(let k=1;k<=2;k++){await page.locator('.cr-top button:text-is("Export ▾")').click();await w(300);await page.locator('.cr-menu button:text-is("Draft · PDF")').click();await w(2500);ok('PDF #'+k,await ev(k=>window._printed===k,k))}
  // preview: plays, pause / play, jump, restart, close, Esc — twice
  for(let k=0;k<2;k++){await page.locator('.cr-top button:text-is("Preview")').click();await w(800);ok('preview opens #'+(k+1),await page.locator('#crPv').count()===1);
    ok('first card shows',/a film by/i.test(await page.locator('#crPvC').textContent()));if(!k)await shot('04-preview-card');
    await page.locator('#crPv button:text-is("Pause")').click();await w(300);ok('pause',await page.locator('#crPv button:text-is("Play")').count()===1);
    await page.locator('#crPv button:text-is("Play")').click();await w(300);ok('play',await page.locator('#crPv button:text-is("Pause")').count()===1);
    await page.locator('#crPv button:text-is("Crawl")').click();await w(2500);const y=await ev(()=>getComputedStyle(document.querySelector('#crPvR .crv-in')).transform);ok('crawl rolls',/matrix/.test(y)&&await ev(()=>document.querySelector('#crPvR').style.display==='block'));
    if(!k)await shot('05-preview-crawl');
    await page.locator('#crPv button:text-is("End cards")').click();await w(500);ok('jump to end cards',/Directed by/i.test(await page.locator('#crPvC').textContent()));
    await page.keyboard.press(' ');await w(200);ok('space pauses',await page.locator('#crPv button:text-is("Play")').count()===1);await page.keyboard.press(' ');await w(200);
    await page.locator('#crPv button:text-is("Restart")').click();await w(400);ok('restart goes to the first card',/a film by/i.test(await page.locator('#crPvC').textContent()));
    if(k){await page.keyboard.press('Escape')}else await page.locator('#crPv button:text-is("Close")').click();await w(400);ok('closed #'+(k+1),await page.locator('#crPv').count()===0)}
  // refresh keeps everything
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:30000});await w(3000);await ev(()=>{window.print=()=>{window._printed=(window._printed||0)+1}});await go();
  ok('after refresh: list intact',(await M()).crawl.some(x=>x.r==='Steadicam Operator')&&(await R()).len===115&&(await M()).crawl.some(x=>x.n&&x.n[0]==='Teddy Vance'));
  // Music: new credit fields on a piece
  await ev(()=>GroveShell.tool('clear','Music'));await w(1200);
  await page.locator('tr[data-q]').filter({hasText:'Radio song'}).first().locator('td').nth(6).click().catch(async()=>{await ev(()=>{const p=GroveBoard.handle().all('clc').find(r=>!r.x&&r.d.kind==='Music'&&/Radio/.test(r.d.n));GroveMusic.pick(p.id)})});await w(800);
  if(!await page.locator('.clp input[aria-label="Performed by"]').count())await ev(()=>{const p=GroveBoard.handle().all('clc').find(r=>!r.x&&r.d.kind==='Music'&&/Radio/.test(r.d.n));GroveMusic.pick(p.id)});await w(600);
  await page.locator('.clp details:has(summary:text-is("Credits")) > summary').click().catch(()=>{});await w(300);
  for(const [k,v] of [['Performed by','The Shallows'],['Courtesy of','Low Tide Records']]){const i=page.locator(`.clp input[aria-label="${k}"]`);await i.fill(v);await i.press('Tab');await w(700)}
  await shot('06-music-fields');
  await go();ok('music credit has performed by + courtesy',await ev(()=>{const m=GroveCredits._model().crawl.find(x=>x.k==='m');return m&&m.L[0].l.includes('Performed by The Shallows')&&m.L[0].l.includes('Courtesy of Low Tide Records')}));
  await ev(()=>GroveShell.tool('clear','Music'));await w(1000);await ev(()=>{const p=GroveBoard.handle().all('clc').find(r=>!r.x&&r.d.kind==='Music'&&/Radio/.test(r.d.n));GroveMusic.pick(p.id)});await w(700);
  {const i=page.locator('.clp textarea[aria-label="License wording"]');await i.fill('“Radio Song in the Kitchen”\nUsed by permission of Low Tide Songs');await i.press('Tab');await w(800)}
  await go();ok('license wording replaces the built lines',await ev(()=>{const m=GroveCredits._model().crawl.find(x=>x.k==='m');return m&&m.L[0].l.join('|')==='“Radio Song in the Kitchen”|Used by permission of Low Tide Songs'}));
  // Post Schedule shows the credits length in the cut runtime
  await ev(()=>GroveShell.tool('postsch','Cuts'));await w(1200);{const i=page.locator('input[aria-label="Runtime"]');await i.fill('14:00');await i.press('Tab');await w(900)}ok('Post Schedule cut shows runtime with credits',/with 1:55 of credits/.test(await ev(()=>document.querySelector('#main').textContent)));console.log('PS',await ev(()=>[GroveCredits.length(),document.querySelector('input[aria-label="Runtime"]')&&document.querySelector('input[aria-label="Runtime"]').value,(document.querySelector('.ps-wc')||{}).textContent].join('|')));
  // Promised
  await go('Promised');ok('Promised opens',await ev(()=>document.querySelector('.cr-top h1').textContent==='Promised'));
  ok('grant not met by a heading word',await ev(()=>GroveCredits._prom().find(p=>/NYU Production Grant/.test(p.who)).met===false));
  await shot('07-promised');
  for(let k=0;k<2;k++){const row=page.locator('table.cr-pr tr.cr-r').filter({hasText:'Farmhouse'}).filter({hasText:'Location agreement'});await row.locator('button[title="Not owed"]').click();await w(800);ok('not owed #'+(k+1),await ev(()=>!!GroveCredits._rec().pdis['loc:Farmhouse']));
    if(!await ev(()=>{const d=[...document.querySelectorAll('details.cr-g')].find(d=>/Not owed/.test(d.querySelector('summary').textContent));return d&&d.open}))await page.locator('details.cr-g:has(summary:has-text("Not owed")) > summary').click();await w(300);await page.locator('details.cr-g:has(summary:has-text("Not owed")) button:text-is("Restore")').click();await w(800);ok('restored #'+(k+1),await ev(()=>!GroveCredits._rec().pdis['loc:Farmhouse']))}
  {const row=page.locator('table.cr-pr tr.cr-r').filter({hasText:'NYU Production Grant'});await row.locator('button:text-is("Add to list")').click();await w(900);ok('Add to list meets it',await ev(()=>GroveCredits._prom().find(p=>/NYU Production Grant/.test(p.who)).met)&&(await M()).crawl.some(x=>x.x==='Made with support from NYU Production Grant'))}
  {const row=page.locator('table.cr-pr tr.cr-r').filter({hasText:'Farm Stand'}).filter({hasText:'Location agreement'});await row.locator('button:text-is("Add to list")').click();await w(900);ok('location thanks added to Thanks',(await M()).crawl.find(x=>x.k==='thx').L.some(x=>/Farm Stand/.test(x)))}
  // her own requirement: twice through the form, logo checkboxes twice, close wording counts
  await page.locator('.cr-top button:text-is("+ Requirement")').click();await w(800);ok('requirement form opens',await page.locator('.cr-req').count()===1);
  {const i=page.locator('.cr-req input[aria-label="Wording"]');await i.fill('A Tisch Graduate Film Production');await i.press('Tab');await w(600)}
  await page.locator('.cr-req select[aria-label="Placement"]').selectOption('End cards');await w(500);
  {const i=page.locator('.cr-req input[aria-label="Who asked"]');await i.fill('Faculty advisor');await i.press('Tab');await w(600)}
  await page.locator('.cr-req label:has-text("Logo") input[type=checkbox]').first().check();await w(600);{const i=page.locator('.cr-req input[aria-label="Logo"]');await i.fill('Tisch Graduate Film logo');await i.press('Tab');await w(600)}
  await page.locator('.cr-req button:text-is("Done")').click();await w(600);ok('form closes',await page.locator('.cr-req').count()===0);
  ok('requirement missing',await ev(()=>!GroveCredits._prom().find(p=>p.key.startsWith('req:')).met));
  await page.locator('table.cr-pr tr.cr-r').filter({hasText:'Your requirement'}).locator('button:text-is("Edit")').click();await w(500);ok('edit reopens the form',await page.locator('.cr-req').count()===1);await page.locator('.cr-req button:text-is("Done")').click();await w(500);
  for(const [k,lab] of [['f','File in hand'],['p','Permission in hand']])for(const v of [true,false,true]){const c=page.locator(`details.cr-g:has(summary:has-text("Logos")) label:has-text("${lab}") input`).first();if(v)await c.check();else await c.uncheck();await w(500);ok(`${lab} ${v}`,await ev(([k,v])=>!!(GroveCredits._rec().lg[Object.keys(GroveCredits._rec().lg)[0]]||{})[k]===v,[k,v]))}
  await go('Credit List');if(!await ev(()=>document.querySelector('details.cr-g[data-sec="end"]').open))await page.locator('details.cr-g[data-sec="end"] > summary').click();await w(400);{const a=page.locator('details.cr-g[data-sec="end"] button:text-is("+ Line of text")');await a.click();await w(800);await page.keyboard.type('a Tisch Graduate Film production.');await page.keyboard.press('Tab');await w(800)}
  ok('close wording meets the requirement',await ev(()=>GroveCredits._prom().find(p=>p.key.startsWith('req:')).met));
  // Sign-Off: producer signs, director signs in person; locked; names written to People
  await go('Sign-Off');ok('Sign-Off opens, v1 ready',/Ready to Sign|Open/.test(await page.locator('.cr-vh').textContent()));
  await page.locator('button:text-is("Sign as Producer")').click();await w(1000);ok('producer signed',await ev(()=>!!GroveCredits._rec().v[0].P));
  await page.locator('button:text-is("Director signs in person")').click();await w(800);ok('in-person pad opens',await page.locator('#gsPad').count()===1);
  {await w(600);const st=async pts=>{const b=await page.locator('#gsPad').boundingBox();await page.mouse.move(b.x+pts[0][0]*b.width,b.y+pts[0][1]*b.height);await page.mouse.down();for(const p of pts.slice(1))await page.mouse.move(b.x+p[0]*b.width,b.y+p[1]*b.height,{steps:6});await page.mouse.up();await w(150)};
    await st([[.15,.7],[.2,.28],[.25,.72],[.3,.4],[.36,.7],[.42,.5],[.5,.68],[.6,.55],[.75,.66]]);await st([[.18,.5],[.32,.48]]);await w(400);
    await page.locator('button:text-is("Place")').click();await w(1200)}
  ok('director signed in person',await ev(()=>{const v=GroveCredits._rec().v[0];return !!(v.D&&v.D.ip&&v.D.img)}));
  ok('locked chip',/v1 signed/.test(await page.locator('.cr-st').textContent()));
  ok('locked: retyped name written to People',await ev(()=>(GrovePeople.all().find(p=>p.name==='Theo Vance')||{}).credit==='Teddy Vance'));
  ok('no name flag after write-back',await ev(()=>![...GroveCredits._flags().values()].flat().some(f=>f.key.startsWith('name:'))));
  await shot('08-signed');
  {const n0=await ev(()=>window._printed||0);await page.locator('button:text-is("Download v1 (PDF)")').click();await w(2200);ok('signed v1 PDF',await ev(n=>window._printed===n+1,n0))}
  // change after signing → bar on Sign-Off and tags on the list, Sign v2
  await go('Credit List');{const i=page.locator('tr.cr-r:has(input[value="Key Grip"]) input[aria-label="Role"]');await i.fill('Key Grip / Dolly');await i.press('Tab');await w(900)}
  ok('changed tag on the row',await page.locator('tr.cr-r:has(input[value="Key Grip / Dolly"]) .cr-new').count()===1);ok('bar on the list',await page.locator('.cr-bar').count()===1);
  await page.locator('.cr-bar button:text-is("Open Sign-Off")').click();await w(800);ok('bar lists the change',/1 changed/.test(await page.locator('.cr-bar').textContent()));
  await shot('09-changed');
  await page.locator('button:text-is("Sign as Producer")').click();await w(1000);ok('v2 started with producer signature',await ev(()=>{const V=GroveCredits._rec().v;return V.length===2&&!!V[1].P&&!V[1].D}));
  // Print page: festival add, fields twice, select, short list; press kit; logo checklist; delete festival
  await go('Print');ok('Print opens',await ev(()=>document.querySelector('.cr-top h1').textContent==='Print'));
  for(let k=0;k<2;k++){await page.locator('button:text-is("+ Festival")').click();await w(800)}
  ok('two festivals',(await R()).fest.length===2);
  {const i=page.locator('input[aria-label="Festival name"]');await i.fill('Sundance');await i.press('Tab');await w(600)}
  for(const [k,v] of [['Principal cast','6'],['Producers','6'],['Titles','10'],['Names','24'],['Principal cast','2']]){const i=page.locator(`input[aria-label="${k}"]`);await i.fill(v);await i.press('Tab');await w(500)}
  ok('limits saved',await ev(()=>{const f=GroveCredits._rec().fest.find(f=>f.n==='Sundance');return f&&f.cast===2&&f.prod===6&&f.titles===10&&f.names===24}));
  await page.locator('select[aria-label="Festival"]').selectOption({index:0});await w(600);await page.locator('select[aria-label="Festival"]').selectOption({label:'Sundance'});await w(600);ok('festival select (her own pick, not saved for everyone)',await ev(()=>document.querySelector('input[aria-label="Festival name"]').value==='Sundance'&&!GroveCredits._rec().fsel));
  await page.locator('.cr-pi.f button:text-is("Copy")').click();await w(500);ok('short list: two cast',await ev(()=>{const t=window._crLast.t;return /PRINCIPAL CAST\nTess Albright\nHarold Brenner\n\n(DAY PLAYERS|FEATURED EXTRAS|PRODUCERS)/.test(t)}));
  for(let k=1;k<=2;k++){const [dl]=await Promise.all([page.waitForEvent('download',{timeout:20000}),page.locator('.cr-pi.f button:text-is("Word")').click()]);ok('short list Word #'+k,/Short List/.test(dl.suggestedFilename()));await w(400)}
  {const [dl]=await Promise.all([page.waitForEvent('download',{timeout:20000}),page.locator('.cr-pi:has(b:text-is("Press-kit credits")) button:text-is("Word")').click()]);await dl.saveAs('/tmp/press.docx');ok('press kit Word',/Directed by/.test(execSync('unzip -p /tmp/press.docx word/document.xml').toString()))}
  for(const [r,f] of [['Draft Credits','PDF'],['Approval copy','PDF'],['Short list for a festival','PDF'],['Logo checklist','PDF']]){const n0=await ev(()=>window._printed||0);await page.locator(`.cr-pi:has(b:text-is("${r}")) button:text-is("${f}")`).click();await w(2200);ok(`${r} PDF`,await ev(n=>window._printed===n+1,n0))}
  await shot('10-print');
  await page.locator('.cr-fs button:text-is("Delete")').click();await w(300);ok('delete asks first',(await R()).fest.length===2);await page.locator('.cr-fs button:text-is("Remove?")').click();await w(700);ok('festival deleted',(await R()).fest.length===1);
  // refresh on each page
  for(const p of ['Promised','Sign-Off','Print']){await go(p);await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:30000});await w(3000);await go(p);ok('refresh on '+p,await ev(p=>document.querySelector('.cr-top h1').textContent===p,p))}
  // hub tile + badge
  ok('hub sub-line',await ev(()=>/credits|signed/.test(GroveCredits.sub(GroveBoard.handle()))));
  ok('no page errors',!errs.length);
};
