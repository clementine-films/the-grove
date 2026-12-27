// Stored signatures test: sample + blank production. Every control twice, leave and come back, refresh.
import {chromium} from 'playwright-core';
import fs from 'fs';
const out='shots-sign';fs.mkdirSync(out,{recursive:true});
const BASE='http://127.0.0.1:8000/';
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:2,serviceWorkers:'block'});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
const page=await ctx.newPage();
const errs=[];page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|Failed to load resource/.test(m.text()))errs.push(m.text())});
let fails=0,n=0;const ok=(c,l,x)=>{n++;if(!c){fails++;console.log('FAIL',l,x!==undefined?JSON.stringify(x):'')}else if(process.env.V)console.log('ok',l)};
const W=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
const shot=(nm)=>page.screenshot({path:`${out}/${nm}.png`});
const elShot=async(sel,nm)=>{await W(700);const el=await page.$(sel);if(!el)return;await el.scrollIntoViewIfNeeded().catch(()=>{});await W(300);const b=await page.$eval(sel,e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top,width:r.width,height:r.height}});
  await page.screenshot({path:`${out}/${nm}.png`,clip:{x:Math.max(0,b.x-8),y:Math.max(0,b.y-8),width:b.width+16,height:b.height+16}})};
const has=sel=>page.$(sel).then(x=>!!x);const txt=sel=>page.$eval(sel,e=>e.textContent.trim());
const vis=sel=>page.isVisible(sel);
const dis=sel=>page.$eval(sel,e=>e.disabled);
const reload=async(sel)=>{await page.reload();await page.waitForFunction(s=>window.GroveShell&&window.GroveHome&&(s?document.querySelector(s):true),sel||null,{timeout:60000});await W(4500)};
const toastTxt=()=>ev(()=>{const t=document.getElementById('toast');return t&&t.style.display!=='none'?t.textContent:''});

// pictures to upload: a photo of a signature on shadowed paper (JPG), a blank sheet, and a text file
await page.goto(BASE);await page.waitForFunction(()=>window.CFAccount);
const pics=await ev(()=>{const mk=(ink,blue)=>{const c=document.createElement('canvas');c.width=1100;c.height=700;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,1100,700);g.addColorStop(0,'#f3efe6');g.addColorStop(1,'#b9b4aa');x.fillStyle=g;x.fillRect(0,0,1100,700);
    if(ink){x.strokeStyle=blue?'#1c2f8a':'#1a1a1a';x.lineWidth=7;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(250,420);x.bezierCurveTo(300,150,360,520,420,300);x.bezierCurveTo(470,180,520,520,600,330);x.bezierCurveTo(680,260,760,430,880,340);x.stroke();x.beginPath();x.moveTo(300,360);x.lineTo(540,330);x.stroke()}return c.toDataURL('image/jpeg',0.9).split(',')[1]};
  return {sig:mk(true,false),blue:mk(true,true),blank:mk(false)}});
fs.writeFileSync('up-sig.jpg',Buffer.from(pics.sig,'base64'));fs.writeFileSync('up-blue.jpg',Buffer.from(pics.blue,'base64'));fs.writeFileSync('up-blank.jpg',Buffer.from(pics.blank,'base64'));fs.writeFileSync('up-notes.txt','not a picture');

await ev(async()=>{await CFAccount.create(`arsh${Date.now()}@example.com`,'testtest1','Arsh')});
await reload('.gh-av');
const pad=async()=>page.$eval('#gsPad',e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});
const stroke=async pts=>{const b=await pad();await page.mouse.move(b.x+pts[0][0]*b.w,b.y+pts[0][1]*b.h);await page.mouse.down();for(const p of pts.slice(1))await page.mouse.move(b.x+p[0]*b.w,b.y+p[1]*b.h,{steps:6});await page.mouse.up();await W(120)};
const scribble=async(k=0)=>{await stroke([[.15,.7],[.2,.28+k],[.25,.72],[.3,.4],[.36,.7],[.42,.5],[.5,.68],[.6,.55],[.75,.66-k]]);await stroke([[.18,.5],[.32,.48]])};
const inkPx=()=>ev(()=>{const c=document.getElementById('gsPad');if(!c)return -1;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>40)n++;return n});
const upload=async(sel,file)=>{const [fc]=await Promise.all([page.waitForEvent('filechooser',{timeout:8000}),page.click(sel)]);await fc.setFiles(file);await W(900)};
const openSig=async()=>{await page.click('.gh-av, .gtop .av');await W(250);await page.click('#ghMenu:not([hidden]) button:has-text("My signature"), .gtop .menu:not([hidden]) button:has-text("My signature")');await W(900)};
const done=async()=>{await page.click('.gs .mf button');await W(300)};
const store=()=>ev(async()=>{const q=await CFAccount.collection('grove').where('kind','==','sig').get();const o={};q.docs.forEach(d=>{const x=d.data();o[d.id]={name:x.name||'',len:(x.img||'').length,ok:x.ok||false}});return o});
try{
// ================= A. "My signature" on Home
await page.click('.gh-av');await W(250);ok(await vis('#ghMenu button:has-text("My signature")'),'menu has My signature');await page.click('.gh-av');await W(250);ok(!(await vis('#ghMenu')),'menu closes on second click');
await openSig();ok(await vis('.gs h2')&&await txt('.gs h2')==='My Signature','modal opens');await shot('01-my-signature-empty');
await done();ok(!(await has('#mdl')),'Done closes');await openSig();ok(await vis('#gsPad'),'opens again, pad ready (nothing saved yet)');
ok(await dis('#gsSave')&&await dis('#gsClear'),'Save and Clear off with nothing drawn');
// Draw / Upload toggle, twice; ink survives
await scribble();const px=await inkPx();ok(px>500,'drawing leaves ink',px);ok(!(await dis('#gsSave'))&&!(await dis('#gsClear')),'Save and Clear on once drawn');
for(let i=0;i<2;i++){await page.click('.gs-seg button:has-text("Upload")');await W(250);ok(await vis('#gsDrop')&&!(await has('#gsPad')),'Upload tab '+i);ok(await dis('#gsSave'),'Save off on empty Upload '+i);
  await page.click('.gs-seg button:has-text("Upload")');await W(150);ok(await vis('#gsDrop'),'Upload clicked again stays '+i);
  await page.click('.gs-seg button:has-text("Draw")');await W(250);ok(Math.abs(await inkPx()-px)<px*0.02,'Draw tab '+i+': ink still there',await inkPx())}
// a stroke that leaves the pad and comes back, and a tap
{const b=await pad();await page.mouse.move(b.x+b.w*.8,b.y+b.h*.5);await page.mouse.down();await page.mouse.move(b.x+b.w+60,b.y-40,{steps:5});await page.mouse.move(b.x+b.w*.9,b.y+b.h*.6,{steps:5});await page.mouse.up();await W(150);ok(await inkPx()>px,'stroke that leaves the pad is kept')}
await page.click('#gsClear');await W(200);ok(await inkPx()===0&&await dis('#gsSave')&&await dis('#gsClear'),'Clear empties the pad');
await scribble();await page.click('#gsClear');await W(200);ok(await inkPx()===0,'Clear works a second time');
{const b=await pad();await page.mouse.click(b.x+b.w*.5,b.y+b.h*.5);await W(150);ok(await inkPx()>0,'a tap leaves a dot');await page.click('#gsClear');await W(150)}
await scribble();await shot('02-drawn');
await page.click('#gsSave');await W(1200);ok(await vis('.gs-box img')&&!(await has('#gsPad')),'Save shows the saved signature');
let st=await store();ok(st.sig_me&&st.sig_me.len>2000&&st.sig_me.len<60000,'kept on the account, small',st);const len1=st.sig_me.len;
await shot('03-saved');
// Replace → Cancel → Replace → Upload → Choose another → Save
await page.click('.gs-row button:has-text("Replace")');await W(300);ok(await vis('#gsPad')&&await vis('.gs-row button:has-text("Cancel")'),'Replace opens the pad with Cancel');
await scribble(.05);await page.click('.gs-row button:has-text("Cancel")');await W(300);ok(await vis('.gs-box img')&&(await store()).sig_me.len===len1,'Cancel keeps the old one');
await page.click('.gs-row button:has-text("Replace")');await W(300);ok(await inkPx()===0,'Replace again: clean pad');
await page.click('.gs-seg button:has-text("Upload")');await W(250);
await upload('#gsDrop','up-notes.txt');ok(/PNG or JPG/.test(await toastTxt()),'a file that is not a picture is refused',await toastTxt());ok(await vis('#gsDrop'),'still waiting for a picture');
await upload('#gsDrop','up-blank.jpg');ok(/No signature found/.test(await toastTxt()),'a blank sheet is refused',await toastTxt());
await upload('#gsDrop','up-sig.jpg');ok(await vis('.gs-box img')&&!(await dis('#gsSave')),'photo taken, Save on');
const upInfo=await ev(()=>new Promise(res=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let clear=0,ink=0;for(let i=3;i<d.length;i+=4){if(d[i]<20)clear++;else if(d[i]>200)ink++}res({w:im.width,h:im.height,clear:clear/(d.length/4),ink:ink/(d.length/4)})};im.src=document.querySelector('.gs-box img').src}));
ok(upInfo.w<=520&&upInfo.h<=180&&upInfo.w>200&&upInfo.clear>0.7&&upInfo.ink>0.01,'paper dropped to nothing, cropped to the ink, small but legible',upInfo);
await shot('04-uploaded');
await upload('.gs-row button:has-text("Choose another")','up-blue.jpg');ok(await vis('.gs-box img'),'Choose another takes a second photo');
await upload('.gs-row button:has-text("Choose another")','up-sig.jpg');ok(await vis('.gs-box img'),'Choose another, again');
await page.click('#gsSave');await W(1000);st=await store();ok(st.sig_me.len!==len1&&await vis('.gs-row button:has-text("Remove")'),'uploaded one replaces the drawn one',st);
// Remove: click once arms, twice removes
await page.click('.gs-row button:has-text("Remove")');await W(200);ok(/Click again/.test(await txt('.gs-row button[data-sure]'))&&(await store()).sig_me,'Remove asks for a second click');
await page.click('.gs-row button[data-sure]');await W(900);ok(!(await store()).sig_me&&await vis('.gs-row button:has-text("+ Add")'),'second click removes it');
await page.click('.gs-row button:has-text("+ Add")');await W(300);ok(await vis('#gsPad')&&!(await has('.gs-row button:has-text("Cancel")')),'+ Add opens the pad');
await scribble();await page.click('#gsSave');await W(1000);ok((await store()).sig_me,'saved again');
await done();
// ---- a director's signature
await openSig();ok(await vis('.gs-box img'),'reopens on the saved signature');
const dOpen=()=>page.$eval('.gs-dir',e=>e.open);
for(let i=0;i<2;i++){await page.click('.gs-dir summary');await W(200);ok(await dOpen(),'director section opens '+i);await page.click('.gs-dir summary');await W(200);ok(!(await dOpen()),'director section closes '+i)}
await page.click('.gs-dir summary');await W(200);await page.click('.gs-dir button:has-text("+ Add")');await W(900);
ok(/People & Vendors/.test(await txt('.gs-none'))&&!(await has('#gsWho')),'empty People & Vendors: points there');
await page.click('.gs-dir button:has-text("Cancel")');await W(300);ok(await vis('.gs-dir button:has-text("+ Add")'),'Cancel returns');
await page.click('.gs-dir button:has-text("+ Add")');await W(700);await page.click('.gs-none a');await W(1500);ok(!(await has('#mdl'))&&await ev(()=>document.querySelector('.gh-tabs button.on').textContent.startsWith('People')),'link goes to People & Vendors');
await ev(async()=>{const c=CFAccount.collection('grove');await c.doc('pv_max1').set({kind:'pv',type:'person',crew:true,name:'Max Reyes',crewRoles:'Director'});await c.doc('pv_dana1').set({kind:'pv',type:'person',crew:true,name:'Dana Lee',crewRoles:'Director'});await c.doc('pv_v1').set({kind:'pv',type:'vendor',name:'Camera House'})});
await ev(()=>GroveHome.tab('prod'));await W(400);
await openSig();await page.click('.gs-dir summary');await W(200);await page.click('.gs-dir button:has-text("+ Add")');await W(900);
ok(await ev(()=>[...document.querySelectorAll('#gsWho option')].map(o=>o.textContent).join('|'))==='Choose from People & Vendors|Dana Lee|Max Reyes','picker lists people, no vendors',await ev(()=>[...document.querySelectorAll('#gsWho option')].map(o=>o.textContent)));
ok(await dis('#gsOk')&&await dis('#gsSave'),'tick and Save off before a person is chosen');
await scribble(.04);ok(await dis('#gsSave'),'ink alone is not enough');
await page.selectOption('#gsWho','max1');await W(300);ok(/Saved with Max Reyes’s OK/.test(await txt('.gs-ok'))&&!(await dis('#gsOk')),'tick names the person',await txt('.gs-ok'));ok(await inkPx()>500,'ink kept when the person is chosen');
ok(await dis('#gsSave'),'still off without the tick');
await page.check('#gsOk');ok(!(await dis('#gsSave')),'tick turns Save on');await page.uncheck('#gsOk');ok(await dis('#gsSave'),'untick turns it off');await page.check('#gsOk');
await page.selectOption('#gsWho','dana1');await W(300);ok(!(await page.isChecked('#gsOk'))&&await dis('#gsSave'),'changing the person clears the tick');
await page.selectOption('#gsWho','max1');await W(300);await page.check('#gsOk');await shot('05-director-add');
await page.click('#gsSave');await W(1000);st=await store();ok(st.sig_d_max1&&st.sig_d_max1.name==='Max Reyes'&&st.sig_d_max1.ok===true,'director’s kept on my account with the OK',st);
ok(await ev(()=>document.querySelectorAll('.gs-held').length)===1&&await txt('.gs-held b')==='Max Reyes','listed');
// second, by upload
await page.click('.gs-dir button:has-text("+ Add")');await W(700);ok(await ev(()=>[...document.querySelectorAll('#gsWho option')].length)===2,'someone already held is not offered again');
await page.selectOption('#gsWho','dana1');await W(300);await page.click('.gs-new .gs-seg button:has-text("Upload")');await W(250);await upload('#gsDrop','up-blue.jpg');await page.check('#gsOk');await page.click('#gsSave');await W(1000);
ok(await ev(()=>document.querySelectorAll('.gs-held').length)===2,'two held');
await page.click('.gs-dir button:has-text("+ Add")');await W(700);ok(/Everyone in People & Vendors has one/.test(await txt('.gs-none')),'nobody left to add');await page.click('.gs-dir button:has-text("Cancel")');await W(300);
// replace one (cancel first), remove the other
const lenMax=(await store()).sig_d_max1.len;
await page.click('.gs-held:has-text("Max Reyes") button:has-text("Replace")');await W(500);ok(await vis('#gsPad')&&!(await has('#gsWho'))&&await dis('#gsSave'),'Replace a director’s: pad, same person');
await page.click('.gs-dir button:has-text("Cancel")');await W(300);ok((await store()).sig_d_max1.len===lenMax,'Cancel keeps it');
await page.click('.gs-held:has-text("Max Reyes") button:has-text("Replace")');await W(500);await scribble(.1);ok(await dis('#gsSave'),'Replace needs the tick again');await page.check('#gsOk');await page.click('#gsSave');await W(1000);
ok((await store()).sig_d_max1.len!==lenMax&&await ev(()=>document.querySelectorAll('.gs-held').length)===2,'replaced');
await page.click('.gs-held:has-text("Dana Lee") button:has-text("Remove")');await W(200);ok((await store()).sig_d_dana1,'director Remove asks twice');await page.click('.gs-held:has-text("Dana Lee") button[data-sure]');await W(900);ok(!(await store()).sig_d_dana1&&await ev(()=>document.querySelectorAll('.gs-held').length)===1,'removed');
await shot('06-director-held');await done();
await reload('.gh-av');await openSig();ok(await vis('.gs-box img')&&await dOpen()&&await txt('.gs-held b')==='Max Reyes','after a refresh: mine and the director’s are still there');await done();
// what another role would get (no second account in this test): the rules themselves
const rules=await ev(()=>{const mk=(r,own)=>({member:()=>({r}),isOwner:()=>own});const G=GroveSign;return {dirOwn:!!G.can('Director',mk('Director',false)),dirProd:G.can('Producer',mk('Director',false)),adAny:[G.can('Producer',mk('1st AD',false)),G.can('Director',mk('1st AD',false))],co:!!G.can('Producer',mk('Co-producer',true)),
  over:!!G.open2('Director',{img:'x',by:'someone',for:'Max Reyes'},mk('Director',false)),notOver:G.open2('Producer',{img:'x',by:'someone'},mk('Producer',true))}});
ok(rules.dirOwn&&rules.dirProd===null&&rules.adAny[0]===null&&rules.adAny[1]===null&&rules.co&&rules.over&&rules.notOver===null,'rules: own box only; a Director’s own goes over one placed for them; nobody signs over another',rules);

// ================= B. Sample: DPR
await ev(()=>GroveHome.sample());
await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000);
await page.click('.gtop .av');await W(250);ok(await vis('.gtop .menu button:has-text("My signature")'),'inside a production the menu has it too');await page.click('.gtop .menu button:has-text("My signature")');await W(900);ok(await vis('.gs-box img'),'opens inside a production');await done();
await page.click('.gtop .av');await W(250);await page.click('.gtop .menu button:has-text("My signature")');await W(900);ok(await vis('.gs-box img'),'and a second time');await done();
await ev(()=>GroveShell.tool('dpr'));await W(4500);await ev(()=>GroveDPR.day(1));await W(1200);await ev(()=>GroveDPR.side('back'));await W(1500);
const recSig=d=>ev(d=>{const r=GroveShell.handle().get('dpr~'+d);const s=(r&&r.d&&r.d.sig)||{};const o={};for(const k in s)o[k]={at:s[k].at,by:!!s[k].by,for:s[k].for||'',len:s[k].img.length};return o},d);
const cell=r=>`.dq-sig .dq-sgc:has(b:text-is("${r} signature"))`;
const before1=await ev(()=>JSON.stringify(GroveShell.handle().get('dpr~1').d));
ok(await has(cell('Producer')+' button:has-text("Sign")')&&await has(cell('Director')+' button:has-text("Sign")'),'Sign in the Producer box (mine) and the Director box (Max Reyes, held)');
ok(!(await has(cell('1st AD')+' button.dq-sn:text-is("Sign")')),'1st AD box has no Sign');ok(!(await has('.dq-sig img')),'nothing placed by itself');
ok(await ev(()=>JSON.stringify(GroveShell.handle().get('dpr~1').d))===before1,'opening changes nothing recorded');
const fit0=await txt('#dpFit');
await elShot('.dq-cell[data-s="appr"]','07-dpr-approval-before');
for(let i=0;i<2;i++){await page.click(cell('Producer')+' button:has-text("Sign")');await W(1300);let s=await recSig(1);
  ok(s.Producer&&s.Producer.by&&!s.Producer.for&&Math.abs(s.Producer.at-Date.now())<60000,'Producer Sign '+i+': on the record with the time',s);ok(await has(cell('Producer')+' img')&&/\w{3} \d+, 20\d\d/.test(await txt(cell('Producer')+'+div .dq-sd')),'signature and date show '+i);
  ok(!(await has(cell('Producer')+' button:has-text("Sign")'))&&await has(cell('Producer')+' button:has-text("Remove")'),'Sign becomes Remove '+i);
  if(i===0){await page.click(cell('Producer')+' button:has-text("Remove")');await W(1300);s=await recSig(1);ok(!s.Producer&&!(await has(cell('Producer')+' img'))&&await has(cell('Producer')+' button:has-text("Sign")'),'Remove clears it, Sign is back',s)}}
await page.click(cell('Director')+' button:has-text("Sign")');await W(1300);let s1=await recSig(1);ok(s1.Director&&s1.Director.for==='Max Reyes'&&s1.Producer,'Director Sign: Max Reyes’s, placed by me; Producer’s untouched',s1);
await page.click(cell('Director')+' button:has-text("Remove")');await W(1300);ok(!(await recSig(1)).Director,'Director Remove');await page.click(cell('Director')+' button:has-text("Sign")');await W(1300);ok((await recSig(1)).Director,'Director Sign again');
{const df=await ev(b=>{const a=JSON.parse(JSON.stringify(GroveShell.handle().get('dpr~1').d));const B=JSON.parse(b);const empty=v=>v==null||v===''||(typeof v==='object'&&!Object.keys(v).length);const ks=[...new Set(Object.keys(a).concat(Object.keys(B)))].filter(k=>k in B?JSON.stringify(a[k])!==JSON.stringify(B[k]):!empty(a[k]));return ks},before1);
  ok(df.every(k=>['sig','ws','sc','appr','frz'].includes(k)),'nothing else on the report changed (ws / sc are the first-edit stamp; appr and frz are the approval both signatures make, since Dec 24)',df)}
ok(await txt('#dpFit')===fit0||/Fits on one page/.test(await txt('#dpFit')),'page fit unchanged',[fit0,await txt('#dpFit')]);
await elShot('.dq-cell[data-s="appr"]','08-dpr-approval-signed');
{const h=await ev(()=>Math.ceil(document.querySelector('#main').scrollHeight)+140);await page.setViewportSize({width:1440,height:Math.max(1000,h)});await W(700);await shot('09-dpr-back-signed');await page.setViewportSize({width:1440,height:1000});await W(500)}
// approval comes from the Director's and the Producer's signatures (Stage B 3): there is no tick of its own any more
{ok(await ev(()=>{const d=GroveShell.handle().get('dpr~1').d;return !!d.appr&&!!d.frz}),'both signed: approved');ok(await page.locator('[data-k="appr"][type="checkbox"]').count()===0,'no Approved tick')}
// other days are untouched; front has none
await ev(()=>GroveDPR.day(2));await W(1500);ok(!(await has('.dq-sig img'))&&await has(cell('Producer')+' button:has-text("Sign")'),'Day 2 is its own report: blank, with Sign');
await ev(()=>GroveDPR.day(1));await W(1200);ok((await page.$$('.dq-sig img')).length===2,'back on Day 1: both there');
await page.click('.dp-tabs button:has-text("Front")');await W(900);await page.click('.dp-tabs button:has-text("Back")');await W(900);ok((await page.$$('.dq-sig img')).length===2,'Front and back again: both there');
// print carries them, with no buttons
const pr=await ev(()=>{const h=GroveDPR.printHTML(1);const s=typeof h==='string'?h:JSON.stringify(h);return {imgs:(s.match(/class=\\?"dq-si\\?"/g)||[]).length,btn:/dq-sn/.test(s),date:/dq-sd/.test(s)}});ok(pr.imgs===2&&!pr.btn&&pr.date,'the printed DPR carries both signatures and dates, no buttons',pr);
const pg=await ev(async()=>{const p=await GroveDPR.build(1);return p.length});ok(pg===2,'prints on two pages (front and back)',pg);
// leave the tool, come back; refresh
await ev(()=>GroveShell.tool('call'));await W(2500);await ev(()=>GroveShell.tool('dpr'));await W(3000);ok((await page.$$('.dq-sig img')).length===2,'leave the tool and return: still signed');
await reload('.dp-top h1');ok((await page.$$('.dq-sig img')).length===2&&await has(cell('Producer')+' button:has-text("Remove")'),'after a refresh: still signed, Remove still mine');
await page.click(cell('Producer')+' button:has-text("Remove")');await W(1300);ok(!(await recSig(1)).Producer,'Remove works after a refresh');await page.click(cell('Producer')+' button:has-text("Sign")');await W(1300);ok((await recSig(1)).Producer,'Sign works after a refresh');
// typing then clicking Sign straight away: both happen
await ev(()=>GroveDPR.day(3));await W(1200);await ev(()=>GroveDPR.side('back'));await W(900);await page.click('[data-k="notes"]');await page.keyboard.type('Good day.');await page.click(cell('Producer')+' button:has-text("Sign")',{delay:80});await W(1500);
ok((await recSig(3)).Producer&&await ev(()=>GroveShell.handle().get('dpr~3').d.notes)==='Good day.','typing then Sign directly: both kept',await recSig(3));
await page.click(cell('Producer')+' button:has-text("Remove")');await W(1200);await ev(()=>GroveDPR.set('notes',''));await W(900);
// B&W
await page.click('.dp-sp button:has-text("B&W"), .dp-sp label:has-text("B&W"), .dp-sp :text("B&W")').catch(()=>{});await W(700);await ev(()=>GroveDPR.day(1));await W(1000);ok((await page.$$('.dq-sig img')).length===2,'B&W: still there');await page.click('.dp-sp button:has-text("B&W"), .dp-sp label:has-text("B&W"), .dp-sp :text("B&W")').catch(()=>{});await W(700);
// my saved signature removed: nothing already placed changes, and Sign goes away
await page.click('.gtop .av');await W(250);await page.click('.gtop .menu button:has-text("My signature")');await W(900);await page.click('.gs>.gs-row button:has-text("Remove")');await W(150);await page.click('.gs>.gs-row button[data-sure]');await W(900);await page.click('.gs .mf button');await W(900);
ok((await page.$$('.dq-sig img')).length===2,'removing my saved signature leaves the signed report alone');await ev(()=>GroveDPR.day(2));await W(1500);
ok(!(await has(cell('Producer')+' button.dq-sn'))&&await has(cell('Director')+' button:has-text("Sign")'),'no saved signature: my box stays blank to sign by hand');
await elShot('.dq-cell[data-s="appr"]','10-dpr-no-saved-signature');
await page.click('.gtop .av');await W(250);await page.click('.gtop .menu button:has-text("My signature")');await W(900);await scribble();await page.click('#gsSave');await W(1000);await page.click('.gs .mf button');await W(900);
ok(await has(cell('Producer')+' button:has-text("Sign")'),'saved again: Sign is back without a refresh');

// ================= C. Sample: forms and releases made on the site
await ev(()=>GroveShell.tool('clear','Forms'));await W(3000);
const formsNow=()=>ev(()=>{const o=[];for(const [id,r] of GroveShell.handle().records)if(r&&!r.x&&r.t==='clf'&&r.d)o.push({id,n:r.d.n,kind:r.d.kind,t:r.d.doc?r.d.doc.t:'file'});return o});
let F=await formsNow();
if(!F.find(f=>f.t==='memo')){await ev(()=>GroveClear.fmake('memo'));await W(1500)}
await ev(()=>GroveClear.fmake('text'));await W(1500);F=await formsNow();const memo=F.find(f=>f.t==='memo'),own=F.filter(f=>f.t==='text').at(-1);ok(memo&&own,'a deal memo and a written form exist',F);
await ev(a=>{GroveClear.dkeep(a,'text','I agree to appear in [Production], directed by [Director].');GroveClear.dkeep(a,'signs','Signature\nParent or guardian, if under 18\nProducer, for the production')},own.id);await W(1200);
ok(JSON.stringify(await ev(a=>GroveForms.prodLines(GroveShell.handle().get(a).d).map(l=>[l.k,l.role]),own.id))==='[["s2","Producer"]]','written form: only the production’s line counts',await ev(a=>GroveForms.prodLines(GroveShell.handle().get(a).d),own.id));
ok(JSON.stringify(await ev(a=>GroveForms.prodLines(GroveShell.handle().get(a).d).map(l=>l.role),memo.id))==='["Director"]','deal memo: the Director’s line only, not the crew member’s');
// on an NYU film (the sample) deal memos and people's releases are kept in the Production Book, Folder 5 (Dec 26)
await ev(()=>{GroveShell.tool('clear','Production Book')});await W(2500);await ev(()=>{GroveClear.tog('pbk:F5',true);render()});await W(900);
const rows=await ev(()=>[...document.querySelectorAll('tr.r')].map(t=>({oc:t.getAttribute('onclick'),tx:t.innerText.slice(0,40)})));
const dmId=await ev(()=>{const m=[...document.querySelectorAll('tr.r')].map(t=>(t.getAttribute('onclick').match(/'([^']+)'/)||[])[1]);return {dm:m.find(x=>x.startsWith('clr~dm~')),cast:m.find(x=>x&&!x.startsWith('clr~dm~')&&!x.startsWith('clr~loc~')&&!x.startsWith('clr~bg'))}});
ok(dmId.dm&&dmId.cast,'release rows found',rows.slice(0,4));
const relSig=id=>ev(id=>{const r=GroveShell.handle().get(id);const s=(r&&r.d&&r.d.sig)||{};const o={};for(const k in s)o[k]={for:s[k].for||'',lab:s[k].lab,len:s[k].img.length};return o},id);
// deal memo → the Director's line
const st0=await ev(id=>{const x=GroveShell.handle().get(id);const r=(x&&x.d)||{};return JSON.stringify([r.st||1,r.so||'',r.on||''])},dmId.dm);
await ev(id=>GroveClear.rpick(id),dmId.dm);await W(900);
ok(await ev(()=>document.querySelectorAll('.clp .cl-sg').length)===1&&/Accepted by Director/i.test(await txt('.clp .cl-sg>span')),'deal memo panel: one line, the Director’s',await ev(()=>[...document.querySelectorAll('.clp .cl-sg>span')].map(x=>x.textContent)));
await elShot('.clp','11-release-panel-before');
for(let i=0;i<2;i++){await page.click('.clp .cl-sg button:has-text("Sign")');await W(1200);let s=await relSig(dmId.dm);ok(s.m0||Object.keys(s).length===1,'memo Sign '+i,s);ok(await has('.clp .cl-sg img')&&await has('.clp .cl-sg button:has-text("Remove")')&&!(await has('.clp .cl-sg button:has-text("Sign")')),'memo: shows, Sign becomes Remove '+i);
  if(i===0){await page.click('.clp .cl-sg button:has-text("Remove")');await W(1200);ok(!Object.keys(await relSig(dmId.dm)).length&&await has('.clp .cl-sg button:has-text("Sign")'),'memo Remove')}}
ok(Object.values(await relSig(dmId.dm))[0].for==='Max Reyes','memo: the Director’s held signature, placed by me');
await elShot('.clp','12-release-panel-signed');
// the PDF carries it on that line and the date, and the crew member's line stays blank
const pdf=await ev(async id=>{const h=GroveShell.handle();const r=h.get(id).d;let f=null;for(const [fid,x] of h.records)if(x&&!x.x&&x.t==='clf'&&x.d&&x.d.doc&&x.d.doc.t==='memo')f=x.d;
  const a=await GroveForms.make(f,{name:'Jo Kim'},{});const b=await GroveForms.make(f,{name:'Jo Kim'},{sig:r.sig});const L=await GroveForms.lib();const A=await L.PDFDocument.load(a),B=await L.PDFDocument.load(b);
  const dates=d=>d.getForm().getFields().filter(x=>/_date$/.test(x.getName())).map(x=>x.getText()||'');const img=d=>{let n=0;d.context.enumerateIndirectObjects().forEach(([,o])=>{const s=o.dict&&o.dict.get&&o.dict.get(L.PDFName.of('Subtype'));if(s&&String(s)==='/Image')n++});return n};
  const pn=B.getPageCount();const c=(await GroveForms.render(b,pn-1,1.6)).c;return {imgA:img(A),imgB:img(B),dA:dates(A),dB:dates(B),png:c.toDataURL('image/png')}},dmId.dm);
ok(pdf.imgA===0&&pdf.imgB>=1,'memo PDF: the signature is on the page only when placed',[pdf.imgA,pdf.imgB]);ok(pdf.dA.every(x=>!x)&&pdf.dB.filter(Boolean).length===1&&/20\d\d/.test(pdf.dB.filter(Boolean)[0]),'memo PDF: only the Director’s date is filled',[pdf.dA,pdf.dB]);
if(pdf.png)fs.writeFileSync(`${out}/13-deal-memo-pdf.png`,Buffer.from(pdf.png.split(',')[1],'base64'));
for(let k=0;k<2;k++){const [p2]=await Promise.all([ctx.waitForEvent('page',{timeout:15000}),page.click('.clp button:text-is("Preview")')]);ok(!!p2,'Preview opens '+k);await p2.close()}
for(let k=0;k<2;k++){const [dl]=await Promise.all([page.waitForEvent('download',{timeout:15000}),page.click('.clp button:text-is("Download")')]);ok(/\.pdf$/.test(dl.suggestedFilename()),'Download '+k,dl.suggestedFilename())}
// written form on a cast release → the Producer's line
await ev(id=>GroveClear.rpick(id),dmId.cast);await W(900);const hadForm=await ev(()=>{const s=document.querySelector('.clp select[onchange*="\'form\'"]');return s?s.value:''});
{const cur=await ev(()=>{const s=document.querySelector('.clp select[onchange*="\'form\'"]');return s?s.value:''});console.log('cast release form before:',JSON.stringify(cur),'own:',own.id,'rows:',await ev(()=>document.querySelectorAll('.clp .cl-sg').length))}
await page.selectOption('.clp select[onchange*="\'form\'"]',own.id);await W(1000);ok(await ev(()=>document.querySelectorAll('.clp .cl-sg').length)===1&&/Producer, for the production/.test(await txt('.clp .cl-sg>span')),'written form: the Producer line shows, the other party’s do not');
for(let i=0;i<2;i++){await page.click('.clp .cl-sg button:has-text("Sign")');await W(1200);ok((await relSig(dmId.cast)).s2&&!(await relSig(dmId.cast)).s2.for,'written form Sign '+i+' (mine)');if(i===0){await page.click('.clp .cl-sg button:has-text("Remove")');await W(1200);ok(!(await relSig(dmId.cast)).s2,'written form Remove')}}
const pdf2=await ev(async a=>{const h=GroveShell.handle();const f=h.get(a.f).d,r=h.get(a.r).d;const b=await GroveForms.make(f,{title:'Orchard Hours',director:'Max Reyes'},{sig:r.sig});const L=await GroveForms.lib();const B=await L.PDFDocument.load(b);const ds=B.getForm().getFields().filter(x=>/_date$/.test(x.getName())).map(x=>x.getText()||'');const c=(await GroveForms.render(b,0,1.6)).c;return {ds,png:c.toDataURL('image/png')}},{f:own.id,r:dmId.cast});
ok(pdf2.ds.length===3&&!pdf2.ds[0]&&!pdf2.ds[1]&&!!pdf2.ds[2],'written form PDF: only the Producer’s date is filled',pdf2.ds);if(pdf2.png)fs.writeFileSync(`${out}/14-written-form-pdf.png`,Buffer.from(pdf2.png.split(',')[1],'base64'));
// the line's wording changes after signing → that signature no longer shows; nothing is moved to another line
await ev(a=>GroveClear.dkeep(a,'signs','Signature\nProducer, for the production'),own.id);await W(1200);await ev(()=>render());await W(600);
ok(!(await has('.clp .cl-sg img'))&&await has('.clp .cl-sg button:has-text("Sign")'),'lines changed on the form: the old placement is not carried to a different line');
await page.click('.clp .cl-sg button:has-text("Sign")');await W(1200);ok((await relSig(dmId.cast)).s1,'signed on the line as it is now');
// leave and return, refresh
await ev(()=>GroveShell.tool('dpr'));await W(2500);await ev(()=>GroveShell.tool('clear','Releases'));await W(2500);await ev(id=>GroveClear.rpick(id),dmId.cast);await W(900);ok(await has('.clp .cl-sg img'),'leave the tool and return: still signed');
await reload('.cl-top h1');await ev(id=>GroveClear.rpick(id),dmId.dm);await W(900);ok(await has('.clp .cl-sg img')&&await has('.clp .cl-sg button:has-text("Remove")'),'after a refresh: memo still signed');
await page.click('.clp .cl-sg button:has-text("Remove")');await W(1200);ok(!Object.keys(await relSig(dmId.dm)).length,'Remove after a refresh');await page.click('.clp .cl-sg button:has-text("Sign")');await W(1200);ok(Object.keys(await relSig(dmId.dm)).length===1,'Sign after a refresh');
// the status and the rest of the release are untouched by signing
{const now=await ev(id=>{const r=GroveShell.handle().get(id).d;return JSON.stringify([r.st||1,r.so||'',r.on||''])},dmId.dm);ok(now===st0,'signing for the production leaves the release status as it was',[st0,now])}
// blank copies never carry a signature
const blank=await ev(async()=>{const h=GroveShell.handle();const L=[];for(const [fid,x] of h.records)if(x&&!x.x&&x.t==='clf'&&x.d&&x.d.doc)L.push({form:x.d,n:1});const b=await GroveForms.blank(L,{});const lib=await GroveForms.lib();const d=await lib.PDFDocument.load(b);let n=0;d.context.enumerateIndirectObjects().forEach(([,o])=>{const s=o.dict&&o.dict.get&&o.dict.get(lib.PDFName.of('Subtype'));if(s&&String(s)==='/Image')n++});return n});ok(blank===0,'blank copies stay blank',blank);

// ================= D. Blank production
await ev(()=>GroveShell.home());await W(1500);await ev(()=>GroveShell.newProduction());await W(1200);
await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-07')});await ev(()=>GroveShell.npCreate());
await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(3500);
await ev(()=>GroveShell.tool('dpr'));await W(4000);
if(await has('.dw-t')){await page.click('.dp-sp button:has-text("Confirm")');await W(1000)}
ok(await has('#dqPage'),'blank: the sheet shows');await page.click('.dp-tabs button:has-text("Back")');await W(900);
ok(await has(cell('Producer')+' button:has-text("Sign")')&&!(await has(cell('Director')+' button.dq-sn:not([data-k^="sigip"])'))&&!(await has(cell('1st AD')+' button.dq-sn:not([data-k^="sigip"])')),'blank: Sign in my box only (no Director on this production yet)');
const bday=await ev(()=>+Object.keys(DAYS)[0]);
for(let i=0;i<2;i++){await page.click(cell('Producer')+' button:has-text("Sign")');await W(1300);ok((await recSig(bday)).Producer&&await has(cell('Producer')+' img'),'blank: Producer Sign '+i);if(i===0){await page.click(cell('Producer')+' button:has-text("Remove")');await W(1300);ok(!(await recSig(bday)).Producer,'blank: Remove')}}
// a Director who is NOT someone I hold a signature for: still nothing
await ev(()=>{GroveShell.tool('people')});await W(2500);await ev(()=>GrovePeople.newCrew({name:'Sam Other',roles:[{dept:'PRODUCTION',title:'Director'}]}));await W(1200);
await ev(()=>GroveShell.tool('dpr'));await W(3000);ok(!(await has(cell('Director')+' button.dq-sn:not([data-k^="sigip"])')),'blank: a Director I hold nothing for: box stays blank');
// the Director is the person linked from my People & Vendors
await ev(()=>{const p=GrovePeople.all().find(x=>x.name==='Sam Other');GrovePeople.set(p.id,'name','M. Reyes');const u=CFAccount.user().uid;const h=GroveShell.handle();const r=h.get(p.id);h.put(p.id,{t:'pp',ar:'people',w:['people','call'],d:Object.assign({},r.d,{name:'M. Reyes',pv:'max1',pvBy:u})})});await W(1500);await ev(()=>render());await W(900);
ok(await has(cell('Director')+' button:has-text("Sign")'),'blank: Director linked from People & Vendors: Sign shows (even with the name typed differently)');
await page.click(cell('Director')+' button:has-text("Sign")');await W(1300);ok((await recSig(bday)).Director.for==='Max Reyes','blank: Director Sign');
await elShot('.dq-cell[data-s="appr"]','15-blank-dpr-approval');
await reload('.dp-top h1');ok((await page.$$('.dq-sig img')).length===2,'blank: after a refresh both there');
await ev(()=>GroveShell.tool('call'));await W(2500);await ev(()=>GroveShell.tool('dpr'));await W(3000);ok((await page.$$('.dq-sig img')).length===2,'blank: leave and return');
// blank: a written form and a release
await ev(()=>GroveShell.tool('clear','Forms'));await W(3000);await ev(()=>GroveClear.fmake('text'));await W(1500);
const bf=(await formsNow()).find(f=>f.t==='text');await ev(a=>{GroveClear.dkeep(a,'text','I agree to appear in [Production].');GroveClear.dkeep(a,'signs','Signature\nProducer')},bf.id);await W(1200);
await ev(()=>GroveShell.tool('clear','Releases'));await W(2500);await ev(()=>GroveClear.addBg('Pat Extra'));await W(1500);
const bgId=await ev(()=>{for(const [id,r] of GroveShell.handle().records)if(r&&!r.x&&r.t==='clr'&&r.d&&r.d.n==='Pat Extra')return id});
await ev(id=>GroveClear.rpick(id),bgId);await W(900);if(await ev(a=>{const s=document.querySelector('.clp select[onchange*="\'form\'"]');return s&&s.value!==a},bf.id)){await page.selectOption('.clp select[onchange*="\'form\'"]',bf.id);await W(1000)}
ok(await ev(()=>document.querySelectorAll('.clp .cl-sg').length)===1,'blank: the Producer line on the release');
for(let i=0;i<2;i++){await page.click('.clp .cl-sg button:has-text("Sign")');await W(1200);ok((await relSig(bgId)).s1,'blank: release Sign '+i);if(i===0){await page.click('.clp .cl-sg button:has-text("Remove")');await W(1200);ok(!(await relSig(bgId)).s1,'blank: release Remove')}}
await elShot('.clp','16-blank-release-panel');
await reload('.cl-top h1');await ev(id=>GroveClear.rpick(id),bgId);await W(900);ok(await has('.clp .cl-sg img'),'blank: release still signed after a refresh');
// sign out: nothing of mine stays in memory
await ev(()=>GroveShell.signOut());await W(2500);ok(await ev(()=>GroveSign.mine()===null&&Object.keys(GroveSign.held()).length===0),'signed out: signatures gone from memory');
}catch(x){fails++;console.log('STOPPED',x.stack||x);await shot('zz-stopped').catch(()=>{})}
console.log(`${n} checks, ${fails} failed`);console.log('page errors:',errs.length?errs:'none');
await browser.close();process.exit(fails?1:0);
