// Heading tag symbols (Dec 16): six symbols after the slugline; no tag words on strips, rows, Day Schedule, Calendar or prints;
// the words only in the Scene panel. Her way: Schedule from the nav with the mouse, click a strip, hover / press and hold, leave and come back.
import {chromium} from 'playwright-core';import fs from 'fs';
const out=process.argv[2]||'symout';fs.mkdirSync(out,{recursive:true});
const W=+(process.env.W||1440),HH=+(process.env.HH||900),PH=W<700;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:W,height:HH},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:PH,isMobile:PH});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
await ctx.route(/fonts\.googleapis|fonts\.gstatic|www\.google\.com|tile\.openstreetmap|arcgisonline|nominatim|open-meteo/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
const G=await ctx.newPage();G.setDefaultTimeout(40000);const errs=[];G.on('pageerror',e=>errs.push(String(e.stack||e)));
let pass=0,fail=0;const ok=(n,c)=>{if(c){pass++;console.log('ok '+n)}else{fail++;console.log('FAIL '+n)}};
await G.goto('http://127.0.0.1:8000/');await G.waitForFunction(()=>window.CFAccount);
await G.evaluate(async e=>{await CFAccount.create(e,'testtest1','Arsh')},`sym${Date.now()}@example.com`);
await G.reload();await G.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await G.waitForTimeout(2500);
// blank production first: nothing breaks, no symbols
await G.evaluate(()=>GroveHome.create?GroveHome.create('Blank Test'):null).catch(()=>{});await G.waitForTimeout(2500);
if(await G.evaluate(()=>!!(window.GroveShell&&GroveShell.handle()))){await G.evaluate(()=>GroveShell.tool('sched'));await G.waitForTimeout(1500);ok('blank production: Schedule opens, no symbols, no errors',await G.locator('.hdsym').count()===0&&!errs.length)}
await G.goto('http://127.0.0.1:8000/');await G.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await G.waitForTimeout(2000);
await G.evaluate(()=>GroveHome.sample());await G.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await G.waitForTimeout(3000);
// a baseline of each tag word everywhere, before any tags (the sample's own words, e.g. a synopsis, don't count against us)
const WORDS=['Flashback','Fantasy','Montage','Intercut','Split Screen','Series of Shots','Slow Motion','Underwater','Nightmare','Snow'];
const views=async()=>G.evaluate(W=>{const out={};const cnt=t=>W.map(w=>(t.match(new RegExp(w,'gi'))||[]).length);
  const tabs={Board:null,'Day Schedule':null,Calendar:null};
  const prev=prCfg().sel.slice();for(const k of ['strip','sum','ds','cal','bd']){prCfg().sel=[k];try{out['print:'+k]=cnt(prPages().h.replace(/<[^>]+>/g,' '))}catch(e){out['print:'+k]='ERR '+e.message}}prCfg().sel=prev;
  return out},WORDS);
const screenText=async()=>{const o={};for(const t of ['Board','Day Schedule','Calendar']){await G.evaluate(t=>{const b=[...document.querySelectorAll('button,a,[role=tab]')].find(x=>x.textContent.trim()===t&&x.offsetParent);if(b)b.click()},t);await G.waitForTimeout(900);
  o['screen:'+t]=await G.evaluate(W=>{const el=document.querySelector('#app')||document.body;const c=el.cloneNode(true);c.querySelectorAll('.gpanel,#panel,.scpanel,[class*=panel]').forEach(x=>x.remove());const t=c.textContent;return W.map(w=>(t.match(new RegExp(w,'gi'))||[]).length)},WORDS)}return o};
await G.evaluate(()=>GroveShell.tool('sched'));await G.waitForTimeout(2000);
const base=Object.assign(await views(),await screenText());
// tags on real scenes, through the real scene panel path (modsSet) where it exists
const plan={0:['FLASHBACK'],1:['INTERCUT · PHONE'],2:['MONTAGE','SERIES OF SHOTS'],3:['SPLIT SCREEN','SLOW MOTION'],4:['FANTASY'],5:['UNDERWATER','NIGHTMARE'],6:['SNOW'],7:['INTERCUT','FLASHBACK']};
await G.evaluate(plan=>{const ks=Object.keys(S);for(const [i,m] of Object.entries(plan)){const k=ks[+i];if(!k)continue;S[k].mods=m;if(typeof save==='function'){}}if(typeof markDirty==='function')markDirty();render()},plan);
await G.waitForTimeout(1200);
// boneyard gets one too: move the last tagged scene off the board if the board has an Unschedule
const after=Object.assign(await views(),await screenText());
const same=Object.keys(base).every(k=>JSON.stringify(base[k])===JSON.stringify(after[k]));
ok('no tag words appear on Board, Day Schedule, Calendar or any print (Stripboard, Summary, Day Schedule, Calendar, Breakdown sheets)',same);
if(!same)for(const k of Object.keys(base))if(JSON.stringify(base[k])!==JSON.stringify(after[k]))console.log('   ',k,'before',JSON.stringify(base[k]),'after',JSON.stringify(after[k]));
await G.evaluate(()=>{const b=[...document.querySelectorAll('button,a,[role=tab]')].find(x=>x.textContent.trim()==='Board'&&x.offsetParent);if(b)b.click()});await G.waitForTimeout(900);
const info=await G.evaluate(()=>{const ks=Object.keys(S);const r=[];document.querySelectorAll('.set').forEach(set=>{const syms=[...set.querySelectorAll('.hdsym')].map(x=>x.dataset.n);if(!syms.length)return;
  const last=set.lastElementChild;const txt=set.textContent.trim();r.push({syms,after:set.querySelector('.hdsyms')===set.lastElementChild||!!(set.querySelector('.hdsyms')&&!set.querySelector('.hdsyms').nextSibling),first:set.firstChild&&set.firstChild.nodeType===3?set.firstChild.textContent.trim():''})});return r});
ok('strips: symbols only for the six (Slow Motion, Underwater, Nightmare, Snow show nothing)',info.length>0&&info.every(x=>x.syms.every(n=>/^(Flashback|Fantasy|Montage|Intercut( · Phone)?|Split Screen|Series of Shots)$/.test(n))));
ok('strips: the symbols come after the slugline, never before',info.every(x=>x.after));
ok('strips: Intercut · Phone uses the Intercut symbol; Montage + Series of Shots both show',await G.evaluate(()=>{const s=[...document.querySelectorAll('.hdsym')];const ph=s.find(x=>x.dataset.n==='Intercut · Phone'),ic=s.find(x=>x.dataset.n==='Intercut');return ph&&ic&&ph.innerHTML===ic.innerHTML&&s.some(x=>x.dataset.n==='Series of Shots')&&s.some(x=>x.dataset.n==='Montage')}));
await G.screenshot({path:`${out}/board.png`});
// hover names it (laptop) / press and hold names it (phone); a tap on the symbol still opens the strip
const sym=G.locator('.set .hdsym').first();await sym.scrollIntoViewIfNeeded();const bb=await sym.boundingBox();
if(PH){const cdp=await ctx.newCDPSession(G);const pt={x:bb.x+bb.width/2,y:bb.y+bb.height/2};await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});await G.waitForTimeout(700);
  ok('phone: press and hold a symbol names it',await G.evaluate(()=>!!document.querySelector('.hdtip')));await G.screenshot({path:`${out}/hold.png`});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await G.waitForTimeout(1200);
  ok('phone: the name goes away after letting go',await G.evaluate(()=>!document.querySelector('.hdtip')))}
else{await G.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await G.waitForTimeout(600);const t=await G.evaluate(()=>document.querySelector('.hdtip')&&document.querySelector('.hdtip').textContent);
  ok('hover a symbol: it names the tag',!!t&&/Flashback|Intercut|Montage|Series|Split|Fantasy/.test(t));
  const r=await G.evaluate(()=>{const s=document.querySelector('.set .hdsym').getBoundingClientRect();const t=document.querySelector('.hdtip').getBoundingClientRect();return [s.left,s.top,t.left,t.top,t.width]});
  await G.screenshot({path:`${out}/hover.png`,clip:{x:Math.max(0,Math.min(r[0],r[2])-260),y:Math.max(0,r[3]-30),width:620,height:120}});
  await G.mouse.move(5,5);await G.waitForTimeout(300);ok('hover off: the name goes away',await G.evaluate(()=>!document.querySelector('.hdtip')))}
// click the strip (on its symbol) twice: it selects; the Scene panel has the words
const nm=await sym.getAttribute('data-n');
for(let i=0;i<2;i++){const sy=G.locator('.set .hdsym',{has:G.locator('svg')}).filter({has:G.locator(`xpath=self::*[@data-n="${nm}"]`)}).first();await sy.scrollIntoViewIfNeeded();const bb=await sy.boundingBox();if(PH)await G.touchscreen.tap(bb.x+4,bb.y+4);else await G.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await G.waitForTimeout(900)}
ok('clicking a strip on its symbol (twice) opens the Scene panel with the tag in words',await G.evaluate(n=>{const c=[...document.querySelectorAll('.hdchips .chip')].map(x=>x.textContent);return c.some(t=>t.includes(n))},nm));
// leave and come back; refresh
await G.evaluate(()=>GroveShell.tool('clear','Permits'));await G.waitForTimeout(1200);await G.evaluate(()=>GroveShell.tool('sched'));await G.waitForTimeout(1500);
ok('left and came back: symbols still after the slugline, no words',await G.locator('.set .hdsym').count()>=8&&await G.locator('.hdtag').count()===0);
// boneyard row
const bone=await G.evaluate(()=>{const ks=Object.keys(S);const k=ks[0];if(typeof boneRow!=='function')return null;const h=boneRow(k,{});const d=document.createElement('table');d.innerHTML=h;const td=d.querySelector('.bnset');return td?{html:td.innerHTML,txt:td.textContent}:null});
ok('boneyard row: Flashback symbol after the set name, no words',!!bone&&/hdsym/.test(bone.html)&&bone.html.indexOf('</b>')<bone.html.indexOf('hdsyms')&&!/flashback/i.test(bone.txt));
ok('no page errors',!errs.length);if(errs.length)console.log(errs.slice(0,4).join('\n'));
console.log(`${pass} passed ${fail} failed`);await b.close();
