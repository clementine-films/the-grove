export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Test')});await ev(()=>GroveShell.npCreate());
  await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
  // an outside production keeps Safety / Hazards as it is
  await ev(()=>{GroveShell.handle().doc.settings.school='Other'});await ev(()=>GroveShell.tool('clear','Safety / Hazards'));await w(2000);
  ok('outside: Safety / Hazards page, no Production Book tab',await ev(()=>/Safety \/ Hazards/.test(document.querySelector('.cl-top h1').textContent)&&![...document.querySelectorAll('.nav')].some(n=>n.dataset.p==='Production Book')));
  ok('outside: tabs Safety · Reviews & filings',await ev(()=>[...document.querySelectorAll('.pb-tabs button')].map(b=>b.textContent).join('|'))==='Safety|Reviews & filings');
  for(const t of ['rf','ss','rf','ss']){await ev(t=>GroveSpecial.tab(t),t);await w(300);ok('outside tab '+t,await ev(()=>!!document.querySelector('.cl-top h1')&&!document.querySelector('.pbk-strip')))}
  await ev(()=>go('Releases'));await w(400);ok('outside: Releases as before',await ev(()=>/Releases/.test(document.querySelector('.cl-top h1').textContent)));
  // NYU, nothing triggered: only the items every production has
  await ev(()=>{GroveShell.handle().doc.settings.school='NYU'});await ev(()=>GroveShell.tool('clear','Production Book'));await w(2000);await ev(()=>GroveSpecial.tab('book'));await w(500);
  const ids=await ev(()=>GrovePB.items().map(x=>x.id));
  ok('NYU with no triggers: only the always items',ids.join()==='F1|script,F1|spa,F1|csi,F1|irm,F1|sched,F1|budget,F2|sp,F5|list',ids);
  ok('strip and five folders draw',await ev(()=>document.querySelectorAll('.pbk-strip .sg').length===5&&document.querySelectorAll('.pbk-f').length===5));
  ok('Level 1, no deadline yet without a first shoot day or shown when one exists',await ev(()=>/Level 1/.test(document.querySelector('.pbk-strip .lv').innerText)));
  ok('nothing says N/A or Not needed',await ev(()=>!/\bN\/A\b|Not needed|Not used/i.test(document.getElementById('main').innerText)));
  for(const k of ['sp','spa','sp']){await ev(k=>GroveNYUF.open(k),k);await w(600);ok('blank form '+k,await ev(()=>!!document.querySelector('.nf-top h1')))}
  await ev(()=>GroveNYUF.close());await w(300);
  for(const k of ['sched','budget','list']){await ev(k=>GrovePB.dl(k),k);await w(700)}ok('downloads with nothing to print do not break',await ev(()=>!!document.querySelector('.pbk-strip')));
  await page.locator('.cl-top .cl-btn.o',{hasText:'Download Book'}).click();await w(1200);ok('Download Book with nothing in it does not break',await ev(()=>!!document.querySelector('.pbk-strip')));
  ok('no page errors',errs.length===0,errs.slice(0,3));await shot('blank');}
