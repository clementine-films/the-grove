import {chromium} from 'playwright-core';
import fs from 'fs';
const out='out';fs.mkdirSync(out,{recursive:true});
const BASE='http://127.0.0.1:8000/';
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await browser.newContext({viewport:{width:1440,height:1000},serviceWorkers:'block',acceptDownloads:true});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
const page=await ctx.newPage();
const errs=[];page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
let pass=0,fail=0;const ok=(c,l)=>{if(c)pass++;else{fail++;console.log('FAIL',l)}};
await page.goto(BASE);await page.waitForFunction(()=>window.CFAccount);
await page.evaluate(async e=>{await CFAccount.create(e,'testtest1','Arsh')},`arsh${Date.now()}@example.com`);
await page.reload();await page.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await page.waitForTimeout(2500);
const SAMPLE=process.env.BLANK!=='1';const W0=ms=>page.waitForTimeout(ms);
if(SAMPLE){await page.evaluate(()=>GroveHome.sample())}else{await page.evaluate(()=>GroveShell.newProduction());await W0(800);await page.evaluate(()=>GroveShell.np('title','Blank Test'));await page.evaluate(()=>GroveShell.npCreate())}
await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await page.waitForTimeout(4000);
const W=ms=>page.waitForTimeout(ms);
const dl=async(fn,name)=>{const [d]=await Promise.all([page.waitForEvent('download',{timeout:30000}),fn()]);await d.saveAs(`${out}/${name}`);return d.suggestedFilename()};
await page.evaluate(()=>GroveShell.tool('clear','Forms'));await W(2500);
const nForms0=await page.evaluate(()=>document.querySelectorAll('tr.r').length);
// + Form, twice (open, cancel, open again)
await page.click('text=+ Form');await W(600);ok(await page.isVisible('text=Your own form'),'own form offered');
await page.click('text=Cancel');await W(400);
await page.click('text=+ Form');await W(600);ok(await page.isVisible('text=Your own form'),'own form offered 2nd open');
await page.screenshot({path:`${out}/1-add.png`});
await page.click('text=Your own form');await W(1200);
ok(await page.isVisible('#clTxt'),'editor open');
const mOpen=()=>page.evaluate(()=>{const m=document.querySelector('#clIns .cl-insm');return !!m&&!m.hidden});
for(let k=0;k<4;k++){await page.click('#clIns > button');await W(350);ok((await mOpen())===(k%2===0),'menu toggle right after opening, click '+k)}
await page.click('#clIns > button');await W(200);await page.evaluate(()=>render());await W(300);ok(await mOpen(),'menu stays open through a redraw');await page.keyboard.press('Escape');await W(200);ok(!(await mOpen()),'Escape closes the menu');
await page.click('#clIns > button');await W(200);await page.click('h1, input[aria-label="Form name"]');await W(200);ok(!(await mOpen()),'clicking elsewhere closes the menu');
await page.click('#clTxt');await page.keyboard.type('Typed before ');await page.evaluate(()=>render());await W(200);await page.keyboard.type('and after a redraw');
ok((await page.inputValue('#clTxt'))==='Typed before and after a redraw','typing survives a redraw: '+await page.inputValue('#clTxt'));
ok(await page.evaluate(()=>document.activeElement&&document.activeElement.id==='clTxt'),'cursor stays in the wording');
await W(1200);ok(await page.evaluate(()=>{for(const [id,r] of GroveShell.handle().records)if(r&&!r.x&&r.t==='clf'&&r.d&&r.d.doc&&r.d.doc.t==='text')return r.d.doc.text==='Typed before and after a redraw'}),'saved while typing, no click away');
await page.keyboard.press('Meta+a');await page.keyboard.press('Control+a');await page.keyboard.press('Backspace');
await page.fill('input[aria-label="Form name"]','Crowd Release');await page.press('input[aria-label="Form name"]','Tab');await W(800);
ok(await page.inputValue('input[aria-label="Form name"]')==='Crowd Release','name kept');
const text=`I understand that  is filming a motion picture titled , directed by , and that I may appear in it.\n\nGRANT: I give the production and its producer, [Producer], the right to photograph and record me on [Shoot dates] at [Location], and to use my name, voice and likeness in the film and its advertising, in any media, forever. [not a field]\n\nI am over 18 and I am signing this freely.\n\nPRINTED NAME\nName: [Name]   Phone: [Phone]\nEmail: [Email]\nAnything else: [Blank line]`;
await page.fill('#clTxt',text);
// put the caret after "that " and insert Company; then title; then director
const put=async(after,label)=>{await page.evaluate(a=>{const t=document.getElementById('clTxt');const i=t.value.indexOf(a)+a.length;t.focus();t.selectionStart=t.selectionEnd=i},after);
  await page.click('#clIns > button');await W(250);ok(await page.evaluate(()=>{const m=document.querySelector('.cl-insm');const r=m.getBoundingClientRect();return !m.hidden&&document.elementFromPoint(r.left+8,r.top+8)===m||m.contains(document.elementFromPoint(r.left+8,r.top+8))}),'menu opens for '+label);await page.click(`.cl-insm button:text-is("${label}")`);await W(300);ok(!(await page.isVisible('.cl-insm')),'menu closes after '+label)};
await put('I understand that ','Company');await put('picture titled ','Production');await put('directed by ','Director');
let v=await page.inputValue('#clTxt');ok(v.includes('that [Company] is')&&v.includes('titled [Production],')&&v.includes('by [Director],'),'inserted at caret: '+v.slice(0,140));
// open and close the menu twice without choosing
for(let k=0;k<2;k++){await page.click('#clIns > button');await W(200);ok(await page.isVisible('.cl-insm'),'menu open '+k);await page.click('#clIns > button');await W(200);ok(!(await page.isVisible('.cl-insm')),'menu shut '+k)}
await page.screenshot({path:`${out}/2-menu-closed.png`});
await page.click('#clIns > button');await W(300);await page.screenshot({path:`${out}/2-menu.png`});await page.click('#clIns > button');
// signature lines
const sg='textarea[onchange*="signs"]';await page.fill(sg,'Signature\nParent or guardian, if under 18');await page.press(sg,'Tab');await W(600);
const saved=await page.evaluate(()=>{const h=GroveShell.handle();for(const [id,r] of h.records)if(r&&r.t==='clf'&&r.d&&r.d.doc&&r.d.doc.t==='text')return {id,d:r.d}});
ok(saved&&saved.d.n==='Crowd Release'&&saved.d.doc.text.includes('[Director]')&&saved.d.doc.signs.length===2,'saved record '+JSON.stringify(saved&&saved.d).slice(0,200));
const fid=saved.id;
// preview (opens a tab) twice
for(let k=0;k<2;k++){const [p2]=await Promise.all([ctx.waitForEvent('page',{timeout:15000}),page.click('button:text-is("Preview")')]);ok(!!p2,'preview '+k);await p2.close()}
// used for: change and change back
await page.selectOption('select[onchange*="\'kind\'"]','other');await W(600);ok(await page.isVisible('#clTxt')&&(await page.inputValue('#clTxt')).includes('[Director]'),'wording kept after Used for change');
await page.selectOption('select[onchange*="\'kind\'"]','release');await W(600);
// watermark on, off
await page.selectOption('select[aria-label="Watermark"]','seal');await W(500);await page.selectOption('select[aria-label="Watermark"]','none');await W(500);ok((await page.inputValue('#clTxt')).includes('[Company]'),'wording kept after watermark');
// show as a person
const opts=await page.$$eval('select[aria-label="Show as"] option',o=>o.map(x=>[x.value,x.textContent]));console.log('show as',opts.length,opts.slice(0,4));
await page.screenshot({path:`${out}/3-editor.png`,fullPage:true});
// leave to the list and come back, twice
for(let k=0;k<2;k++){await page.click('text=‹ Forms');await W(700);ok(await page.isVisible('tr.r:has-text("Crowd Release")'),'in list '+k);if(k===0)await page.screenshot({path:`${out}/4-list.png`});await page.click('tr.r:has-text("Crowd Release")');await W(700);ok((await page.inputValue('#clTxt')).includes('[Director]'),'reopened '+k)}
// leave the tool and come back
await page.evaluate(()=>GroveShell.tool('budget'));await W(2500);await page.evaluate(()=>GroveShell.tool('clear','Forms'));await W(2000);
ok(await page.isVisible('#clTxt')||await page.isVisible('tr.r:has-text("Crowd Release")'),'back in Forms');
if(!(await page.isVisible('#clTxt'))){await page.click('tr.r:has-text("Crowd Release")');await W(700)}
await put('Anything else: ','Fee');v=await page.inputValue('#clTxt');ok(v.includes('Anything else: [Fee][Blank line]'),'insert after re-entering');
await page.evaluate(()=>{const t=document.getElementById('clTxt');t.value=t.value.replace('[Fee][Blank line]','[Blank line]');t.dispatchEvent(new Event('change',{bubbles:true}))});await W(1500);
// refresh twice
for(let k=0;k<2;k++){await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000});await W(5000);
  if(!(await page.isVisible('#clTxt'))){if(!(await page.isVisible('tr.r:has-text("Crowd Release")'))){await page.evaluate(()=>GroveShell.tool('clear','Forms'));await W(2000)}await page.click('tr.r:has-text("Crowd Release")');await W(800)}
  v=await page.inputValue('#clTxt');ok(v.includes('[Company]')&&!v.includes('[Fee]'),'after refresh '+k)}
// PDFs: a blank of everything, then a person's copy
await page.evaluate(()=>GroveClear.fpick(null));await W(400);await page.evaluate(()=>GroveShell.tool('clear','Releases'));await W(1500);for(let k=0;k<2;k++){const b1=await dl(()=>page.click('button:text-is("Print blanks")'),'blanks-all.pdf').catch(e=>'ERR '+e);ok(!/^ERR/.test(b1),'Print blanks '+k+' '+b1)}
const single=await page.evaluate(async id=>{const h=GroveShell.handle();const f=Object.assign({},h.get(id).d,{id});const mk=async v=>GroveForms.toB64(new Uint8Array(await GroveForms.make(f,v,{})));return {blank:GroveForms.toB64(new Uint8Array(await GroveForms.blank([{form:f,n:1}],{title:'Orchard Hours',company:'Clementine Films',director:'Sample Director',producer:'Sample Producer'}))),keys:GroveForms.docKeys(f)}},fid);
fs.writeFileSync(`${out}/own-blank.pdf`,Buffer.from(single.blank,'base64'));console.log('keys',single.keys);
// a person's release: pick the form on a cast row
await page.evaluate(()=>GroveShell.tool('clear','Releases'));await W(2000);
const rows=await page.evaluate(()=>GroveClear.rows().filter(r=>r.id).slice(0,40).map(r=>[r.id,r.g,r.n,r.dk]));console.log(rows.slice(0,6));
const cast=rows.find(r=>r[1]==='Cast');if(cast){
await page.evaluate(id=>GroveClear.rpick(id),cast[0]);await W(800);
const formSel='.clp select[onchange*="\'form\'"]';const fo=await page.$$eval(formSel+' option',o=>o.map(x=>[x.value,x.textContent]));console.log('form options',fo);
await page.selectOption(formSel,fid);await W(800);
const labs=await page.$$eval('.clp details .g2 label span',s=>s.map(x=>x.textContent));console.log('on the form',labs);
ok(labs.includes('Director')&&labs.includes('Name'),'on-the-form fields listed');
await page.screenshot({path:`${out}/5-release-panel.png`});
for(let k=0;k<2;k++){const n=await dl(()=>page.click('.clp button:text-is("Download")'),`person-${k}.pdf`);console.log('download',n)}
// the row keeps the form after closing and reopening the panel
await page.evaluate(()=>GroveClear.rpick(null));await W(400);await page.evaluate(id=>GroveClear.rpick(id),cast[0]);await W(600);ok(await page.inputValue(formSel)===fid,'row keeps its form');await page.evaluate(()=>GroveClear.rpick(null))}else console.log('no cast rows (blank production)');
// a location row offers it only when used for locations/other
// second own form, then delete it (click twice)
await page.evaluate(()=>GroveShell.tool('clear','Forms'));await W(1500);if(await page.isVisible('#clTxt')){await page.click('text=‹ Forms');await W(500)}
await page.click('text=+ Form');await W(900);await page.screenshot({path:`${out}/6-add-again.png`});ok(await page.isVisible('button:text-is("Your own form")'),'own form offered again');await page.click('button:text-is("Your own form")');await W(900);
ok((await page.inputValue('#clTxt'))==='','second form starts empty');
await page.click('button:text-is("Delete form")');await W(300);ok(await page.isVisible('#clTxt'),'first delete click only arms');await page.evaluate(()=>render());await W(300);ok(await page.isVisible('button:has-text("Delete? Click again")'),'delete stays armed through a redraw');await page.click('button:has-text("Delete? Click again")');await W(800);
ok(!(await page.isVisible('#clTxt'))&&await page.isVisible('tr.r:has-text("Crowd Release")'),'deleted second, first remains');
const cnt=await page.evaluate(()=>{let n=0;for(const [id,r] of GroveShell.handle().records)if(r&&!r.x&&r.t==='clf'&&r.d&&r.d.doc&&r.d.doc.t==='text')n++;return n});ok(cnt===1,'one written form left: '+cnt);
// widths
for(const w of [760,1000,1240]){await page.setViewportSize({width:w,height:900});await page.click('tr.r:has-text("Crowd Release")').catch(()=>{});await W(600);const ov=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);ok(ov<=1,'no sideways scroll at '+w+' ('+ov+')');if(w===760){await page.click('#clIns > button');await W(300);await page.screenshot({path:`${out}/7-narrow.png`});const r=await page.evaluate(()=>{const m=document.querySelector('.cl-insm').getBoundingClientRect();return [m.left,m.right,window.innerWidth]});console.log('menu box',r);await page.click('#clIns > button')}await page.click('text=‹ Forms');await W(400)}
console.log('pass',pass,'fail',fail);if(errs.length)console.log('PAGE ERRORS\n'+[...new Set(errs)].slice(0,20).join('\n'));
await browser.close();
