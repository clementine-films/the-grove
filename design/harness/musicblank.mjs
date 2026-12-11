// Music on a blank production (BLANK=1 STEPS=./musicblank.mjs node jb.mjs out): empty page, first cue makes a piece, export works.
import fs from 'fs';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const id=await ev(()=>GroveData.create({title:'Blank test'}));await ev(id=>GroveShell.open(id),id);await page.waitForFunction(()=>GroveShell.handle(),null,{timeout:30000});await w(2500);
  for(let k=0;k<2;k++){await ev(()=>GroveShell.tool('clear','Music'));await w(1200);ok('blank Music opens #'+(k+1),await ev(()=>document.querySelector('.cl-top h1').textContent==='Music'&&!document.querySelector('tr[data-q]')));await ev(()=>GroveShell.tool('clear','Releases'));await w(600)}
  await ev(()=>GroveShell.tool('clear','Music'));await w(1000);
  ok('no export buttons with no cues',await page.locator('.cl-top button:text-is("Export Excel")').count()===0);
  ok('no bar, no checks',await ev(()=>!document.querySelector('.mu-bar')&&!document.querySelector('.cl-sum .bad')||/need/.test(document.querySelector('.cl-sum').textContent)));
  await shot('b1-empty');
  const add=page.locator('input[aria-label="Add a cue"]');await add.fill('Opening Theme');await add.press('Enter');await w(900);
  ok('first cue made a piece',await ev(()=>GroveBoard.handle().all('clc').filter(r=>!r.x&&r.d.kind==='Music').length===1&&document.querySelectorAll('tr[data-q]').length===1));
  const r=page.locator('tr[data-q]').first();await r.locator('select[aria-label="Usage"]').selectOption('MT');await w(400);
  for(const [k,v] of [['In (h:mm:ss)','0:00'],['Out (h:mm:ss)','0:45']]){const i=r.locator(`input[aria-label="${k}"]`);await i.fill(v);await i.press('Tab');await w(500)}
  ok('length 00:45',await page.locator('tr[data-q] .mu-len').first().textContent()==='00:45');
  const [dl]=await Promise.all([page.waitForEvent('download',{timeout:20000}),page.locator('.cl-top button:text-is("Export Excel")').click()]);await dl.saveAs('/tmp/music-blank.xlsx');
  ok('blank Excel downloads',fs.statSync('/tmp/music-blank.xlsx').size>20000);
  ok('sheet details flag empty fields',await ev(()=>/empty/.test([...document.querySelectorAll('details.cl-g summary')].find(s=>/Sheet details/.test(s.textContent)).textContent)));
  await shot('b2-one-cue');
  console.log('PAGE ERRORS:',errs.length?errs.slice(0,8).join('\n'):'none')};
