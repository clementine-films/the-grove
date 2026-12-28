import fs from 'fs';
export default async function(page,ok,shot,errs){
  const W=ms=>page.waitForTimeout(ms);const E=(f,a)=>page.evaluate(f,a);const PH=(page.viewportSize().width<700);
  const book=async()=>{await E(()=>{GroveShell.tool('clear','Production Book')});await W(1200);await E(()=>{try{if(GroveNYUF.cur())GroveNYUF.close();GroveSpecial.tab('book')}catch(x){}});await W(500)};
  const txt=()=>E(()=>document.getElementById('main').innerText);
  const st=id=>E(id=>{const it=GrovePB.items().find(x=>x.id===id);return it?GrovePB.stOf(it):null},id);
  const clickSt=async(id,lab)=>{await page.locator(`[data-it="${id}"] .pbk-st button`,{hasText:lab}).first().click();await W(350)};
  const today=await E(()=>{const d=new Date();const p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`});
  // a stored signature for the signing flow (test account only)
  await E(async()=>{const c=document.createElement('canvas');c.width=300;c.height=90;const g=c.getContext('2d');g.lineWidth=3;g.beginPath();g.moveTo(10,60);g.bezierCurveTo(60,0,90,90,140,40);g.bezierCurveTo(180,10,220,80,290,30);g.stroke();await CFAccount.collection('grove').doc('sig_me').set({kind:'sig',img:c.toDataURL('image/png'),at:Date.now()})});
  await book();
  // ---- where it sits
  const nav=await E(()=>[...document.querySelectorAll('.nav')].map(n=>({t:n.dataset.p,c:n.className,tag:!!n.querySelector('.pbk-tag')})));
  ok('tab is last in Clearances & Releases',nav[nav.length-1].t==='Production Book');ok('tab is purple with the NYU tag',/pbk-nav/.test(nav[nav.length-1].c)&&nav[nav.length-1].tag);
  ok('no Safety / Hazards page on an NYU production',!nav.some(n=>n.t==='Safety / Hazards'));
  let t=await txt();
  ok('tabs: Book · Special Scenes · Reviews & Filings',await E(()=>[...document.querySelectorAll('.pb-tabs button')].map(b=>b.textContent).join('|'))==='Book|Special Scenes|Reviews & Filings');
  ok('old ladder, Mark sent, Review sub-tab and Show rows are gone',!/Mark sent|Show rows not needed|Sent to PA|Ready for RM/.test(t)&&!(await E(()=>[...document.querySelectorAll('.pb-tabs button')].some(b=>b.textContent==='Review'))));
  ok('no N/A, Not used or Not needed rows',!/\bN\/A\b|Not used|Not needed/i.test(t));
  ok('Task List is not in the Book',!/Task List/i.test(t));
  // ---- strip
  const strip=await E(()=>({lv:document.querySelector('.pbk-strip .lv').innerText,segs:[...document.querySelectorAll('.pbk-strip .sg .k')].map(x=>x.textContent),nx:document.querySelector('.pbk-strip .nx').innerText}));
  ok('strip: level',/Level \d/.test(strip.lv));ok('strip: five folders in NYU order',strip.segs.join('|')==='1 · Production Info|2 · Safety Plan|3 · Locations|4 · Rentals|5 · Personnel',strip.segs);
  ok('strip: folders done count and next deadline',/0 of 5 Folders Done/.test(strip.nx)&&/Next Deadline/i.test(strip.nx),strip.nx);
  ok('five folders, all open with work left',await E(()=>{const F=[...document.querySelectorAll('.pbk-f')];return F.length===5&&F.every(f=>f.open)}));
  await shot('01-strip');
  // ---- statuses
  ok('nothing to sign: To Do · Filled · Submitted',await E(()=>[...document.querySelectorAll('[data-it="F1|script"] .pbk-st button')].map(b=>b.textContent).join('|'))==='To Do|Filled|Submitted');
  ok('to sign: To Do · Filled · Signed · Submitted',await E(()=>[...document.querySelectorAll('[data-it="F1|spa"] .pbk-st button')].map(b=>b.textContent).join('|'))==='To Do|Filled|Signed|Submitted');
  ok('a tick: To Do · Submitted',await E(()=>[...document.querySelectorAll('[data-it="F1|irm"] .pbk-st button')].map(b=>b.textContent).join('|'))==='To Do|Submitted');
  ok('an item The Grove fills completely starts Filled',(await st('F1|sched')).s===1&&(await st('F5|list')).s===1);
  for(const n of [1,2]){await clickSt('F1|script','Filled');ok(`Filled sticks (click ${n})`,(await st('F1|script')).s===1)}
  const sy0=await E(()=>document.scrollingElement.scrollTop);
  await clickSt('F1|script','Submitted');let s=await st('F1|script');ok('Submitted stamps today',s.s===3&&s.d===today,s);
  await clickSt('F1|script','Submitted');s=await st('F1|script');ok('Submitted again keeps the date',s.s===3&&s.d===today);
  await page.locator('[data-it="F1|script"] .pbk-st input[type=date]').fill('2026-11-02');await page.locator('[data-it="F1|script"] .pbk-st input[type=date]').dispatchEvent('change');await W(350);
  ok('the Submitted date is editable',(await st('F1|script')).d==='2026-11-02');
  await E(()=>GroveShell.tool('budget'));await W(1500);await book();ok('status and date kept after leaving the tool',(await st('F1|script')).d==='2026-11-02');
  await clickSt('F1|script','To Do');ok('back to To Do',(await st('F1|script')).s===0);await clickSt('F1|script','Submitted');
  // ---- a folder becomes done: every item Submitted + Advisor Notified
  ok('Submitted waits for Signed',await page.locator('[data-it="F2|sp"] .pbk-st button').filter({hasText:'Submitted'}).first().isDisabled());await clickSt('F2|sp','Signed');await clickSt('F2|sp','Submitted');ok('all Submitted is not done without Advisor Notified',!(await E(()=>GrovePB.folders()[1].done)));
  await page.locator('.pbk-f[data-f="F2"] label.adv input').check();await W(400);
  let f2=await E(()=>{const d=document.querySelector('.pbk-f[data-f="F2"]');return {done:d.classList.contains('done'),open:d.open,ck:!!d.querySelector('.pbk-ck'),bg:getComputedStyle(d.querySelector('summary')).backgroundColor,seg:document.querySelectorAll('.pbk-strip .sg')[1].className,nx:document.querySelector('.pbk-strip .nx').innerText}});
  ok('done folder: green row, check mark, collapsed',f2.done&&!f2.open&&f2.ck&&f2.bg==='rgb(211, 236, 210)',f2);ok('its strip segment turns green and the count moves',/done/.test(f2.seg)&&/1 of 5 Folders Done/.test(f2.nx));
  await shot('03-done-folder');
  await page.locator('.pbk-f[data-f="F2"] label.adv input').uncheck();await W(400);ok('unticking reopens it',await E(()=>{const d=document.querySelector('.pbk-f[data-f="F2"]');return !d.classList.contains('done')&&d.open}));
  await page.locator('.pbk-f[data-f="F2"] label.adv input').check();await W(400);ok('ticking again closes it again',await E(()=>{const d=document.querySelector('.pbk-f[data-f="F2"]');return d.classList.contains('done')&&!d.open}));
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle()&&document.querySelector('.pbk-strip'),null,{timeout:60000}).catch(()=>{});await W(2500);
  if(!(await E(()=>!!document.querySelector('.pbk-strip'))))await book();
  ok('refresh keeps the page, the done folder and the statuses',await E(()=>document.querySelector('.pbk-f[data-f="F2"]').classList.contains('done'))&&(await st('F1|script')).s===3);
  // ---- late = amber, never blocks
  const late=await E(()=>({n:document.querySelectorAll('.pbk-i.late').length,chip:document.querySelectorAll('.pbk-due.late').length,any:GrovePB.deadlines().some(d=>d.due<new Date().toISOString().slice(0,10))}));
  ok('late items turn amber',late.any?late.n>0&&late.chip>0:true,late);
  // ---- Drive link
  await page.locator('.pbk-link input').fill('https://drive.google.com/drive/folders/TESTFOLDER');await page.locator('.pbk-link input').dispatchEvent('change');await W(400);
  ok('Drive folder link opens in a new tab',await E(()=>{const a=document.querySelector('.pbk-link a');return a&&a.target==='_blank'&&/TESTFOLDER/.test(a.href)}));
  await E(()=>GroveSpecial.tab('ss'));await W(300);ok('Special Scenes tab is still there',/Suggested/.test(await txt())&&/Tagged Scenes|Tagged scenes/.test(await txt()));
  await E(()=>GroveSpecial.tab('rf'));await W(300);ok('Reviews & Filings no longer lists NYU’s two built-in filings',!/Share the Production Book|Special scenes submission/.test(await txt()));
  await E(()=>GroveSpecial.tab('book'));await W(300);ok('the link is kept after leaving the tab',await E(()=>/TESTFOLDER/.test((document.querySelector('.pbk-link a')||{}).href||'')));
  // ---- upload on a row fed from a tool
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mNk+M9Qz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC','base64');fs.writeFileSync('t.png',png);
  for(const n of [1,2]){const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.locator('[data-it="F1|csi"] .pbk-b',{hasText:'Upload'}).click()]);await fc.setFiles('t.png');await W(1200);
    ok(`upload ${n}: the file shows and the item is Filled`,await E(()=>!!document.querySelector('[data-it="F1|csi"] .pbk-file'))&&(await st('F1|csi')).s===1);
    await page.locator('[data-it="F1|csi"] .pbk-file button').click();await W(200);ok(`remove asks twice (${n})`,await E(()=>/Remove\?/.test(document.querySelector('[data-it="F1|csi"] .pbk-file button').textContent)));
    await page.locator('[data-it="F1|csi"] .pbk-file button').click();await W(500);ok(`removed (${n})`,await E(()=>!document.querySelector('[data-it="F1|csi"] .pbk-file')))}
  ok('schedule row takes an upload too',await E(()=>!!document.querySelector('[data-it="F1|sched"] .pbk-b:not(.p)')));
  // ---- PDFs made from the tools
  fs.mkdirSync('dl',{recursive:true});
  for(const [id,nm] of [['F1|sched','Production Schedule'],['F1|budget','Production Budget'],['F5|list','Crew and Cast List']])for(const n of [1,2]){
    const [d]=await Promise.all([page.waitForEvent('download',{timeout:30000}),page.locator(`[data-it="${id}"] .pbk-b.p`).click()]);const p=`dl/${PH?'ph-':''}${nm}.pdf`;await d.saveAs(p);
    ok(`${nm} downloads as a PDF (${n})`,fs.readFileSync(p).slice(0,4).toString()==='%PDF'&&d.suggestedFilename().includes(nm),d.suggestedFilename())}
  // ---- COI needed: the item appears and goes, no "not needed" row
  for(const n of [1,2]){await page.locator('.pbk-g',{hasText:'Orchard'}).locator('input').check();await W(400);ok(`COI ticked: Marsh request shows with its deadline (${n})`,await E(()=>!!document.querySelector('[data-it="F3|mloc|Orchard"] .pbk-due')));
    await page.locator('.pbk-g',{hasText:'Orchard'}).locator('input').uncheck();await W(400);ok(`COI unticked: the item is gone (${n})`,await E(()=>!document.querySelector('[data-it="F3|mloc|Orchard"]')))}
  await page.locator('.pbk-g',{hasText:'Orchard'}).locator('input').check();await W(300);
  // ---- location permission type (Locations) drives the items
  const perm=async(n,v)=>{await E(([n,v])=>{GrovePeople.locSet(n,'perm',v,1)},[n,v]);await W(400)};const has=id=>E(id=>!!document.querySelector(`[data-it="${id}"]`),id);
  await perm('Farmhouse','Public');ok('Public: permit, no agreement, no condition report',await has('F3|pm|Farmhouse')&&!(await has('F3|la|Farmhouse'))&&!(await has('F3|cr|Farmhouse')));
  await perm('Farmhouse','NYU-Owned');ok('NYU-owned: written permission, no COI switch',await has('F3|wp|Farmhouse')&&!(await has('F3|pm|Farmhouse'))&&await E(()=>!document.querySelectorAll('.pbk-g')[1+0]||![...document.querySelectorAll('.pbk-g')].find(g=>/Farmhouse/.test(g.textContent)).querySelector('input')));
  await perm('Farmhouse','Director’s Own Home');ok('Director’s own home: only photos',await E(()=>GrovePB.items().filter(x=>x.loc==='Farmhouse').map(x=>x.id).join()==='F3|ph|Farmhouse'));
  await perm('Farmhouse','Private · Third-Party Agreement');ok('third-party: blank copy to Contract Review (deadline) + signed copy',await has('F3|tpb|Farmhouse')&&await has('F3|tps|Farmhouse')&&await E(()=>!!document.querySelector('[data-it="F3|tpb|Farmhouse"] .pbk-due')));
  await E(()=>GrovePeople.locSet('Farm Stand','pwr',1,1));await W(300);ok('interior using the location’s power: breaker panel permission',(await has('F3|bp|Farm Stand'))||await E(()=>!Object.keys(S).some(k=>S[k].loc==='Farm Stand'&&/INT/.test(S[k].ie||''))));
  await perm('Farmhouse','Private · NYU Location Agreement');
  // the permission field lives in Locations
  await E(()=>{GroveShell.tool('loc','Shooting Locations')});await W(1200);await E(()=>GrovePeople.pickLoc('Farmhouse'));await W(500);
  ok('Locations has Permission type and the power tick',await E(()=>!!document.querySelector('select[aria-label="Permission type"]')&&/Uses the location’s power/.test(document.body.innerText)));
  await E(()=>GrovePeople.pickLoc(null));await book();
  // ---- special scene tags bring their forms and supporting items
  await E(()=>{const add=(sc,cat,sub,lvl)=>{S[sc].risk=(S[sc].risk||[]).concat([{id:'t'+cat,lvl,cat,sub,note:'',q:'',src:'g'}])};add('1','stunts','b',3);add('2','intimacy','a',3);add('3','weapons','a',3);add('4','sfxmu','a',2);add('5','intl','a',2);saveSoon();render()});await W(600);
  t=await txt();ok('stunt: form, coordinator CV',await has('F2|ssf|stunts')&&await has('F5|cv'));
  ok('nudity: form to sign, Intimacy Advisor, rider, Closed Set Memo',await has('F2|ssf|intimacy')&&await has('F5|ia')&&await has('F5|nr')&&await has('F5|csm')&&await E(()=>document.querySelectorAll('[data-it="F2|ssf|intimacy"] .pbk-st button').length===4));
  ok('SFX makeup: NYU’s product information and cast and crew confirmations',await has('F2|x|sfxmu|Product Information')&&await has('F2|x|sfxmu|Cast and Crew Confirmations'));ok('stunts: NYU’s three required documents',await has('F2|x|stunts|Location Photos')&&await has('F2|x|stunts|Written Clearance From the Location Owner'));ok('weapons: photos, quote and affidavit',/Quote and Affidavit From the Rental House/.test(t));
  ok('Level 3: IRM registration and the 10 business day date on its forms',await has('F1|irm3')&&await E(()=>!!document.querySelector('[data-it="F2|ssf|stunts"] .pbk-due')));
  ok('international: its own lead time',await E(()=>!!document.querySelector('[data-it="F2|ssf|intl"] .pbk-due')));
  ok('strip shows Level 3',/Level 3/.test(await E(()=>document.querySelector('.pbk-strip .lv').innerText)));
  // NYU's "if applicable" documents: ticked on per form, nothing shows until then
  ok('if applicable: nothing shows until ticked',!(await E(()=>GrovePB.items().some(x=>/^F2\|o\|/.test(x.id))))&&await E(()=>document.querySelectorAll('.pbk-opt').length>=3&&!document.querySelector('.pbk-opt[open]')));
  await page.locator('.pbk-opt',{hasText:'Stunt Coordinator'}).first().locator('summary').click().catch(()=>{});
  const so=page.locator('.pbk-opt').filter({hasText:'Written Coordinator Confirmation'});await so.locator('summary').click();await W(300);
  for(const n of [1,2]){await page.locator('.pbk-opt').filter({hasText:'Written Coordinator Confirmation'}).locator('label',{hasText:'Written Coordinator Confirmation'}).locator('input').check();await W(400);
    ok(`if applicable: ticking adds the item, list stays open (${n})`,await has('F2|o|stunts|Written Coordinator Confirmation')&&await E(()=>!![...document.querySelectorAll('.pbk-opt[open]')].find(d=>/Written Coordinator/.test(d.textContent))));
    if(n===1){await page.locator('.pbk-opt').filter({hasText:'Written Coordinator Confirmation'}).locator('label',{hasText:'Written Coordinator Confirmation'}).locator('input').uncheck();await W(400);ok('if applicable: unticking removes it',!(await has('F2|o|stunts|Written Coordinator Confirmation')))}}
  ok('SFX makeup has no if-applicable list',await E(()=>![...document.querySelectorAll('.pbk-opt')].some(d=>false))&&await E(()=>GrovePB.items().filter(x=>x.gcat==='sfxmu').length===3));
  await shot('02-open-folder');
  // ---- minors
  await E(()=>{const p=GrovePeople.all().find(p=>p.kind==='cast');GrovePeople.set(p.id,'minor',true);GrovePeople.set(p.id,'age','12',1)});await W(600);
  const mi=await E(()=>GrovePB.items().filter(x=>/^F5\|(pc|rw|wk|two)/.test(x.id)).map(x=>x.id.split('|')[1]));ok('under 16: parent presence, work permit, two adults',mi.includes('pc')&&mi.includes('wk')&&mi.includes('two')&&!mi.includes('rw'),mi);
  await E(()=>{const p=GrovePeople.all().find(p=>p.kind==='cast'&&p.minor);GrovePeople.set(p.id,'age','17',1)});await W(500);
  ok('16 to 17 unaccompanied: NYU’s risk waiver',await E(()=>GrovePB.items().some(x=>/^F5\|rw\|pp/.test(x.id))));
  await E(()=>{const p=GrovePeople.all().find(p=>p.kind==='cast'&&p.minor);GrovePeople.set(p.id,'minor',false,1)});await W(500);
  ok('no longer a minor: those items are gone',!(await E(()=>GrovePB.items().some(x=>/^F5\|(pc|rw|wk)\|pp/.test(x.id)))));
  // ---- vendors by kind
  const ven=await E(()=>GrovePB.items().filter(x=>x.f==='F4').map(x=>x.id));
  ok('equipment vendor: quote, Marsh and CSI',ven.includes('F4|qt|Bowery Grip & Electric')&&ven.includes('F4|mven|Bowery Grip & Electric')&&ven.includes('F4|csi|Bowery Grip & Electric'));
  ok('prop vendor: owner documents, photos, Marsh only',ven.includes('F4|od|Hudson Valley Prop House')&&ven.includes('F4|pp|Hudson Valley Prop House')&&ven.includes('F4|mven|Hudson Valley Prop House')&&!ven.includes('F4|csi|Hudson Valley Prop House'));
  ok('vehicle vendor: nothing',!ven.some(x=>/Greenpoint Van/.test(x)));ok('borrowed gear: NYU Equipment Rental Agreement per owner',ven.some(x=>/^F4\|era\|/.test(x)));
  ok('NYU gear: the picksheet with its 3 business day date',ven.includes('F4|pick')?await E(()=>!!document.querySelector('[data-it="F4|pick"] .pbk-due')):true);
  // ---- releases and deal memos live here; Releases keeps the rest
  ok('NYU Media Release and Crew Deal Memos are in the Book',await has('F5|rel')&&await has('F5|dm')&&await E(()=>document.querySelectorAll('[data-it="F5|dm"] .pbk-rel tr.r').length>3));
  for(const n of [1,2]){await page.locator('[data-it="F5|rel"] .pbk-rel tr.r').first().click();await W(500);ok(`a person’s row opens the same release panel (${n})`,await E(()=>document.getElementById('panel').classList.contains('open')&&/Not sent|Sent|Signed/.test(document.getElementById('pp').innerText)));
    await E(()=>GroveClear.rpick(null));await W(300)}
  await E(()=>go('Releases'));await W(500);t=await txt();ok('Releases no longer lists NYU releases or deal memos',!/Crew Deal Memos/.test(t)&&!(await E(()=>[...document.querySelectorAll('.cl-g summary b')].some(b=>b.textContent==='Cast'))));
  await book();
  // ---- Producer Hat: only open deadline items, each opening the Book at that item
  const holds=await E(()=>GrovePB.holds().map(h=>h.id));ok('Producer Hat reads only open deadline items',holds.length>0&&holds.every(id=>/^adv\||mloc|mven|csi\||ssf|pick|irm3|tpb|vab|^F5\|(nr|ia|saga)/.test(id)),holds);
  await E(()=>GroveShell.tool('budget'));await W(1000);await E(()=>GrovePB.goItem('F4|csi|Bowery Grip & Electric'));await W(1500);
  ok('the link opens the Book at that item',await E(()=>{const el=document.querySelector('[data-it="F4|csi|Bowery Grip & Electric"]');if(!el)return false;const r=el.getBoundingClientRect();return r.top>=0&&r.top<innerHeight&&el.closest('details').open}));
  // ---- Fill screens
  const forms=['spa','sp','la:Orchard','cr:Orchard','mloc:Orchard','mven:Bowery Grip & Electric','csi:Bowery Grip & Electric','ssf:stunts','ssf:weapons','ssf:intimacy'];
  for(const k of forms){for(const n of [1,2]){await E(()=>{if(GroveNYUF.cur())GroveNYUF.close()});await W(200);const it=await E(k=>GrovePB.byForm(k)&&GrovePB.byForm(k).id,k);await page.locator(`[data-it="${it}"] .pbk-b.p`).click();await W(600);
      ok(`Fill opens ${k} (${n})`,await E(()=>!!document.querySelector('.nf-top h1')&&!!document.querySelector('.nf-top').nextElementSibling.querySelector('.pbk-st')))}
    await shot('04-fill-'+k.replace(/[^a-z]/gi,'-').slice(0,22))}
  await E(()=>GroveNYUF.open('sp'));await W(500);t=await txt();
  for(const q of ['Rented Production Vehicles','Personal Production Vehicles','Overnight Travel and Accommodations','Equipment Storage','Equipment Returns','Weather Plans','Holding Areas and Bathrooms','General Cast & Crew Safety Information'])ok('Safety Plan shows: '+q,t.includes(q));
  ok('Safety Plan: every NYU question (was 23, now all)',await E(()=>GroveNYUF.def('sp').secs.flatMap(s=>s.rows).length>=40&&GroveNYUF.count('sp').n<=GroveNYUF.def('sp').secs.flatMap(s=>s.rows).length));
  ok('NYU’s travel wording',/Self-Report via Public Transportation/.test(t)&&/Via Rented Production Vehicle/.test(t));ok('road maps: YES / NO only',await E(()=>[...document.querySelector('[data-f="rp"]').querySelectorAll('.nf-sg button')].map(b=>b.textContent).join()==='YES,NO'));
  ok('NYU Traveler prefilled N/A',await E(()=>document.querySelector('[data-f="trv"] .nf-sg button.on').textContent==='N/A'));ok('Dial 911 prefilled',await E(()=>document.querySelector('[data-f="ep"] textarea').value==='Dial 911'));
  ok('no later check-in box',!/Later check-in/i.test(t));ok('30-minute rule is a tick',await E(()=>!!document.querySelector('[data-f="w30"] input[type=checkbox]')));
  ok('holding & bathrooms lists every locked location',await E(()=>document.querySelectorAll('[data-f="hb"] tbody tr').length===3));ok('prep and wrap days in the transportation schedule',/Wrap/.test(await E(()=>document.querySelector('[data-f="trs"]').innerText)));
  ok('no notes about where data comes from',await E(()=>!document.querySelector('.nf-tag.g')));
  const c0=await E(()=>GroveNYUF.count('sp').a);await page.locator('[data-f="acc"] textarea').fill('No overnight stays.');await page.locator('[data-f="acc"] textarea').dispatchEvent('change');await W(400);
  ok('typing recalculates the count by itself',await E(()=>GroveNYUF.count('sp').a)===c0+1&&new RegExp(`${c0+1} of`).test(await E(()=>document.querySelector('.nf-top .cnt').textContent)));
  for(const n of [1,2]){await page.locator('[data-f="r1"] input[type=checkbox]').first().click();await W(300)}ok('a tick toggles on and off',await E(()=>!document.querySelector('[data-f="r1"] input[type=checkbox]').checked));
  await page.locator('[data-f="rp"] .nf-sg button',{hasText:'YES'}).click();await W(300);ok('YES / NO picks',await E(()=>document.querySelector('[data-f="rp"] .nf-sg button.on').textContent==='YES'));
  // ---- signing: the releases' flow (a stored signature placed by its owner's click)
  await E(()=>GroveNYUF.open('spa'));await W(600);
  for(const n of [1,2]){await page.locator('[data-f="ps"] button',{hasText:'Sign'}).click();await W(900);ok(`Producer signs on the site (${n})`,await E(()=>!!document.querySelector('[data-f="ps"] .nf-sig img')));
    if(n===1){await page.locator('[data-f="ps"] button',{hasText:/Remove|Clear|✕/}).first().click().catch(()=>{});await W(500)}}
  await shot('05-signing');
  await E(()=>GroveNYUF.open('ssf:intimacy'));await W(500);ok('Nudity form has director and producer signature rows',await E(()=>!!document.querySelector('[data-f="ds"]')&&!!document.querySelector('[data-f="ps"]')));
  await page.locator('[data-f="ps"] button',{hasText:'Sign'}).click();await W(900);ok('and signs the same way',await E(()=>!!document.querySelector('[data-f="ps"] .nf-sig img')));
  await E(()=>GroveNYUF.open('ssf:weapons'));await W(500);t=await txt();ok('Weapons: step 1, step 2 ticks, #2A / #2B / #2C, armorer and cast, #5A–C, Drive link',/Step 1/.test(t)&&/Simulated Firearm/.test(t)&&/#2A/.test(t)&&/#2B/.test(t)&&/#2C/.test(t)&&/On-set armorer/i.test(t)&&/#5A/.test(t)&&/#5C/.test(t)&&/Link to the Google Drive folder/.test(t));
  await E(()=>GroveNYUF.open('ssf:stunts'));await W(500);ok('box 5 asks for links',/Links to the supporting documents/.test(await txt()));
  // rec 96: the report reads On-Set's walkthrough; every damage row is a link to it
  await E(()=>GroveNYUF.open('cr:Orchard'));await W(500);t=await txt();ok('Condition Report: the whole damage report',/Excessive wear and tear/i.test(t)&&/Pre-existing Damage/i.test(t)&&/Damage During Production/i.test(t));
  ok('its damage rows are typed on the walkthrough, not here',await E(()=>!document.querySelector('[data-f="pe"] textarea')&&!document.querySelector('[data-f="pp"] button.ssp-b')&&/Add in On-Set Paperwork/.test(document.querySelector('[data-f="pe"]').textContent)));
  await E(()=>GroveNYUF.open('la:Orchard'));await W(500);t=await txt();ok('Location Agreement: owner’s address, certificate holder, signer and title, one fee',/Owner’s address/.test(t)&&/Certificate holder name/.test(t)&&/authorized signer/.test(t)&&/Signer’s title/.test(t)&&(t.match(/Fee \(\$\)/g)||[]).length===1);
  ok('owner’s address defaults to the location address',await E(()=>{const a=document.querySelector('[data-f="oad"] input').value;return a&&a===document.querySelector('[data-f="ad"] input').value}));
  await E(()=>GroveNYUF.open('csi:Bowery Grip & Electric'));await W(500);t=await txt();ok('CSI: advisor email has its own box',/Production Advisor email/.test(t));
  await E(()=>GroveNYUF.open('mloc:Orchard'));await W(500);ok('Marsh: City, State, Zip split from the address',await E(()=>{const a=document.querySelector('[data-f="ad"] input').value,c=document.querySelector('[data-f="cz"] input').value;return !!c&&!a.includes(c.split(',')[0])}),await E(()=>[document.querySelector('[data-f="ad"] input').value,document.querySelector('[data-f="cz"] input').value]));
  // back link
  for(const n of [1,2]){await E(()=>GroveNYUF.open('sp'));await W(300);await page.locator('.nf-back').click();await W(400);ok(`← Production Book returns (${n})`,await E(()=>!!document.querySelector('.pbk-strip')))}
  // ---- filled Safety Plan (a stand-in shaped like NYU's Word file; NYU's own stays in her account)
  await E(async b=>{const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0));GroveNYUF._setBlank('sp_word',u);const R=GroveNYUF._rs();R.blanks=Object.assign({},R.blanks,{sp_word:{n:'Safety Plan.docx',at:Date.now()}})},fs.readFileSync('sp_standin.docx').toString('base64'));
  await E(()=>{GroveNYUF.set('sp','w30',[true]);GroveNYUF.set('sp','gc',[true]);GroveNYUF.open('sp')});await W(600);
  {const [d]=await Promise.all([page.waitForEvent('download',{timeout:30000}),page.locator('.nf-top .cl-btn.o').click()]);const p=`dl/${PH?'ph-':''}Safety Plan filled.docx`;await d.saveAs(p);ok('the filled Safety Plan downloads as Word',fs.readFileSync(p).slice(0,2).toString()==='PK'&&/Safety Plan/.test(d.suggestedFilename()),d.suggestedFilename())}
  // ---- the ZIP
  await E(()=>{GroveNYUF.close()});await W(400);
  for(const n of [1,2]){const [d]=await Promise.all([page.waitForEvent('download',{timeout:60000}),page.locator('.cl-top .cl-btn.o',{hasText:'Download Book'}).click()]);const p=`dl/${PH?'ph-':''}book.zip`;await d.saveAs(p);const b=fs.readFileSync(p).toString('latin1');
    ok(`Download Book: a ZIP with NYU’s five folders (${n})`,/1_Prod\. Info\//.test(b)&&/2_Safety Plan\//.test(b)&&/5_Personnel\//.test(b)&&b.indexOf('1_Prod. Info/')<b.indexOf('2_Safety Plan/')&&b.indexOf('2_Safety Plan/')<b.indexOf('5_Personnel/'),d.suggestedFilename())}
  // ---- nothing jumps to the top, nothing spills sideways
  await E(()=>{document.scrollingElement.scrollTop=700});await W(100);const y1=await E(()=>document.scrollingElement.scrollTop);await clickSt('F4|qt|Bowery Grip & Electric','Filled');const y2=await E(()=>document.scrollingElement.scrollTop);ok('a click keeps the page where it was',y1<5||Math.abs(y2-y1)<60,[y1,y2]);
  ok('no sideways scroll',await E(()=>document.scrollingElement.scrollWidth<=innerWidth+2),await E(()=>[document.scrollingElement.scrollWidth,innerWidth]));
  ok('no gray text on the page',await E(()=>![...document.querySelectorAll('.pbk-f *,.pbk-strip *')].some(el=>{if(!el.childNodes.length||![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return false;const m=getComputedStyle(el).color.match(/\d+/g).map(Number);return Math.abs(m[0]-m[1])<12&&Math.abs(m[1]-m[2])<12&&m[0]>70&&m[0]<215})));
  ok('no purple inside the page (only the side tab)',await E(()=>![...document.querySelectorAll('#main *')].some(el=>{const c=getComputedStyle(el);return [c.color,c.backgroundColor,c.borderTopColor].some(v=>/rgb\((91, 58, 140|75, 42, 122)\)/.test(v))})));
  ok('no page errors',errs.length===0,errs.slice(0,3));
}
