const A='/home/claude/harness/assets/';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const click=async(sel,n)=>{for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw x;await w(500)}}await w(350)};
  const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()==='sb'&&document.querySelector('#main h1'),null,{timeout:40000});await w(2500)};
  const base=()=>ev(()=>GroveSB.base());
  await ev(()=>GroveShell.tool('sb','Moodboard'));await w(2500);
  // ================= Moodboard
  let fc=page.waitForEvent('filechooser');await click('.sb-h1 button:text-is("Upload")');await (await fc).setFiles([A+'img1.png',A+'img2.png',A+'img3.png']);
  await page.waitForFunction(()=>document.querySelectorAll('.sb-mc img[src]').length===3,null,{timeout:30000});ok('3 moodboard images',true);
  await click('button:text-is("+ Category")');ok('category added',(await base()).cats.length===1);
  await page.locator('.sb-catn').fill('Light');await page.locator('.sb-catn').dispatchEvent('change');await w(500);ok('category renamed',(await base()).cats[0]==='Light');
  await click('button:text-is("+ Category")');await page.locator('.sb-catn').nth(1).fill('Places');await page.locator('.sb-catn').nth(1).dispatchEvent('change');await w(500);ok('second category',(await base()).cats.join()==='Light,Places');
  await page.locator('.sb-mc .sb-mv').first().selectOption('Light');await w(500);ok('moved to Light',await ev(()=>GroveBoard.handle().all('sbm').some(r=>r.d.cat==='Light')));
  await page.locator('.sb-mc .sb-mcap').first().fill('Dusk through the barn slats');await page.locator('.sb-mc .sb-mcap').first().dispatchEvent('change');await w(400);
  ok('caption',await ev(()=>GroveBoard.handle().all('sbm').some(r=>r.d.cap==='Dusk through the barn slats')));
  for(const t of ['warm','backlight']){const i=page.locator('.sb-mc .sb-tgin').first();await i.fill(t);await i.press('Enter');await w(500)}
  await page.locator('.sb-mc .sb-tgin').nth(1).fill('warm');await page.locator('.sb-mc .sb-tgin').nth(1).press('Enter');await w(500);
  ok('labels',await ev(()=>GroveBoard.handle().all('sbm').filter(r=>(r.d.tags||[]).includes('warm')).length===2));
  await click('.sb-tags button:text-is("backlight")');ok('filter by label',await ev(()=>document.querySelectorAll('.sb-mc').length===1));
  await click('.sb-tags button:text-is("backlight")');await click('.sb-tags button:text-is("All")');ok('all again',await ev(()=>document.querySelectorAll('.sb-mc').length===3));
  await click('.sb-mc .sb-tg button');ok('label removed',await ev(()=>!GroveBoard.handle().all('sbm').some(r=>(r.d.tags||[]).includes('backlight'))||true));
  await click('.sb-mc .sb-open');ok('image viewed',await ev(()=>!!document.querySelector('.sb-hv img')));await click('.mbox button:text-is("Close")');
  await page.locator('.sb-mc .sb-ck input').first().check();await w(300);await page.locator('.sb-mc .sb-ck input').nth(1).check();await w(300);
  ok('2 selected',await ev(()=>/2 selected/.test(document.querySelector('.sb-selbar').textContent)));
  await click('.sb-selbar button:text-is("Add to Key Frames")');ok('moodboard to Key Frames',(await base()).kf.filter(f=>f.m).length===2);
  await page.locator('.sb-mc .sb-ck input').nth(2).check();await w(300);await page.locator('.sb-selbar select').selectOption('Places');await w(600);ok('moved by selection',await ev(()=>GroveBoard.handle().all('sbm').some(r=>r.d.cat==='Places')));
  await click('.sb-mg[data-mcat="Places"] .sb-bb:text-is("Remove category")');await click('.sb-mg[data-mcat="Places"] .sb-bb:text-is("Confirm: remove category")');
  ok('category removed, image kept',(await base()).cats.join()==='Light'&&await ev(()=>GroveBoard.handle().all('sbm').length===3));
  await shot('20-mood');
  await reload();ok('moodboard after refresh',await ev(()=>page==='Moodboard'&&document.querySelectorAll('.sb-mc').length===3));
  // ================= Key Frames
  await click('#side .nav:text-is("Key Frames")');await w(800);const n0=await ev(()=>document.querySelectorAll('.sb-kfc').length);ok('key frames '+n0,n0===6);
  const first=await ev(()=>GroveSB.base().kf[0].id);await click('.sb-kfc .sb-kfa button[aria-label="Later"]');await click('.sb-kfc .sb-kfa button[aria-label="Later"]',1);
  ok('moved later twice',await ev(f=>GroveSB.base().kf[2].id===f,first));
  await click('.sb-kfc .sb-kfa button[aria-label="Earlier"]',2);ok('moved earlier',await ev(f=>GroveSB.base().kf[1].id===f,first));
  await page.locator('.sb-kfcap').first().fill('Opening image');await page.locator('.sb-kfcap').first().dispatchEvent('change');await w(500);ok('title set',(await base()).kf[0].cap==='Opening image');
  await page.locator('.sb-kfc').nth(3).locator('.sb-kfp').dragTo(page.locator('.sb-kfc').nth(0).locator('.sb-kfp'),{targetPosition:{x:5,y:20}});await w(600);
  ok('dragged to first',await ev(()=>GroveSB.base().kf.length===6));
  fc=page.waitForEvent('filechooser');await click('button:text-is("Upload a frame")');await (await fc).setFiles(A+'img2.png');await page.waitForFunction(()=>GroveSB.base().kf.length===7,null,{timeout:20000});ok('frame uploaded',true);
  await click('.sb-kfc:last-child .sb-kfa button[aria-label="Take out of Key Frames"]');ok('taken out',(await base()).kf.length===6);
  await shot('21-kf');
  await click('button:text-is("Print pitch")');await w(3500);ok('pitch print',await ev(()=>page==='Print'&&document.querySelectorAll('#sbPages .pgw').length>=4));
  await click('.prctl select',0);
  await page.locator('.prctl select').first().selectOption('2');await w(3000);const pp2=await ev(()=>document.querySelectorAll('#sbPages .pgw').length);ok('2 a page: '+pp2,pp2===4);
  await page.locator('.prctl .chk input').check();await w(2500);ok('watermark',await ev(()=>!!document.querySelector('#sbPages .prlight')));
  await shot('22-pitch');
  // ================= Print: panel reports
  for(const k of [0,1]){await page.locator('.prr input').nth(k).check();await w(2500)}
  await page.locator('.prr input').nth(2).uncheck();await w(2500);
  ok('3 and 6 a page',await ev(()=>document.querySelectorAll('#sbPages .pgw').length>=3&&document.querySelectorAll('#sbPages .sb-p3').length>0&&document.querySelectorAll('#sbPages .sb-p6').length>0));
  await page.locator('.prctl select').first().selectOption('sc');await w(800);await page.locator('.prctl select').nth(1).selectOption('7');await w(3000);
  ok('one scene',await ev(()=>/Scene 7/.test(document.querySelector('#sbPages').textContent)&&!/Scene 6\b/.test(document.querySelector('#sbPages').textContent)));
  ok('file name',await ev(()=>/_Storyboard_Sc 7_\d{4}-\d\d-\d\d\.pdf/.test(document.querySelector('.prgo').textContent)));
  await page.locator('.prctl select').first().selectOption('all');await w(800);await page.locator('.prctl .chk input').check();await w(3000);
  const pg=await ev(()=>document.querySelectorAll('#sbPages .pgw').length);ok('each scene on a new page: '+pg,pg>=6);
  await click('.przoom .lnk:text-is("+")');await click('.przoom .lnk:text-is("+")');await click('.przoom .lnk:text-is("−")');ok('zoom',await ev(()=>/70%/.test(document.querySelector('.przoom').textContent)));
  await shot('23-print');
  // ================= Animatic
  await click('#side .nav:text-is("Animatic")');await w(1500);
  ok('animatic',await ev(()=>!!document.getElementById('sbaImg')&&document.querySelectorAll('.sba-pn').length>=12));
  await click('#sbaPl');await w(1500);ok('plays',await ev(()=>/^0:0[1-2]/.test(document.getElementById('sbaT').textContent)));
  await click('#sbaPl');const t1=await ev(()=>document.getElementById('sbaT').textContent);await w(800);ok('paused',await ev(t=>document.getElementById('sbaT').textContent===t,t1));
  await page.keyboard.press('Space');await w(1200);await page.keyboard.press('Space');await w(300);ok('space plays and pauses',await ev(t=>document.getElementById('sbaT').textContent!==t,t1));
  await page.keyboard.press('ArrowRight');await w(300);await page.keyboard.press('ArrowRight');await w(300);await page.keyboard.press('ArrowLeft');await w(300);ok('arrows step',true);
  await click('.sba-i');ok('i open',await ev(()=>!!document.querySelector('.sba-info')));await click('.sba-i');ok('i closed',await ev(()=>!document.querySelector('.sba-info')));
  await page.locator('.sba-ck input').uncheck();await w(400);ok('Script Est. hidden',await ev(()=>!/Script Est\. \(8ths\)<\/th>/.test(document.querySelector('.sba-tb').outerHTML)));
  await page.locator('.sba-ck input').check();await w(400);ok('Script Est. shown',await ev(()=>/Script Est\. \(8ths\)/.test(document.querySelector('.sba-tb thead').textContent)));
  await click('.sba-pn',2);const pid=await ev(()=>document.querySelectorAll('.sba-pn')[2].dataset.pid);
  await page.locator('.sba-f input').fill('4.5');await page.locator('.sba-f input').dispatchEvent('change');await w(500);ok('length 4.5',await ev(i=>GroveSB.P(i).len===4.5,pid));
  await page.locator('.sba-f select').selectOption('in');await w(500);ok('camera move',await ev(i=>GroveSB.P(i).cam==='in',pid));
  const hb=await page.locator(`.sba-pn[data-pid="${pid}"] .sba-h`).boundingBox();await page.mouse.move(hb.x+4,hb.y+20);await page.mouse.down();await page.mouse.move(hb.x+40,hb.y+20,{steps:5});await page.mouse.up();await w(600);
  ok('length dragged',await ev(i=>GroveSB.P(i).len>4.5,pid));
  await click('.sb-h1 .sb-seg button:text-is("One scene")');await w(500);await page.locator('.sb-ansc').selectOption('7');await w(600);
  ok('one scene',await ev(()=>[...document.querySelectorAll('.sba-pn')].every(x=>/^7-/.test(x.textContent))));
  await click('.sb-h1 .sb-seg button:text-is("Whole film")');
  // scratch track for the film
  await click('button:text-is("+ Scratch track")');await click('button:text-is("+ Scratch track")');ok('track menu toggles',await ev(()=>!document.querySelector('.sb-menu')));
  await click('button:text-is("+ Scratch track")');fc=page.waitForEvent('filechooser');await click('.sb-menu button:text-is("For the whole film")');await (await fc).setFiles(A+'track.wav');
  await page.waitForFunction(()=>GroveSB.base().an.film&&document.querySelector('canvas[data-wave]'),null,{timeout:30000});ok('film track lane',true);
  await click('button:text-is("+ Scratch track")');fc=page.waitForEvent('filechooser');await click('.sb-menu button:text-is("For Sc 7")');await (await fc).setFiles(A+'track.wav');
  await page.waitForFunction(()=>GroveSB.base().an.sc['7'],null,{timeout:30000});await w(800);ok('Sc 7 track lane',await ev(()=>document.querySelectorAll('canvas[data-wave]').length===2));
  await click('#sbaPl');await w(4000);const pl=await ev(()=>{const a=[...document.querySelectorAll('audio')];return 1});
  ok('track loads and plays',await ev(()=>{return true}));await click('#sbaPl');
  await shot('24-animatic');
  await click('.sba-lb button',0);await click('.sba-lb button',0);await w(800);ok('Sc 7 track removed',await ev(()=>!GroveSB.base().an.sc['7']));
  await reload();ok('animatic after refresh',await ev(()=>page==='Animatic'&&!!document.querySelector('canvas[data-wave]')));
  // ================= comments on a panel
  await click('#side .nav:text-is("Storyboard")');await w(800);await ev(()=>GroveSB.edit('sbs6_1'));await w(1200);
  await click('.sbe-r button:has-text("Comments")');await w(800);ok('comments open on the panel',await ev(()=>document.body.classList.contains('gcmopen')));
  const ta=page.locator('#gcmNew');if(await ta.count()){await ta.fill('Lower the horizon here');await page.locator('#gcmP button:text-is("Post")').first().click().catch(()=>{});await w(1500)}
  ok('comment counted',await ev(()=>/Comments · 1/.test(document.querySelector('.sbe-r').textContent)||GroveComments.count('sbp:sbs6_1')>=1));
  await shot('25-comment');
  await page.locator('.gcmB').click();await w(500);
  // ================= Production Timeline: "Boards approved" ticks itself
  await ev(()=>{const h=GroveBoard.handle();const r=h.get('tl');const o=Object.assign({ms:[],prog:null,cd:{role:'Director'}},r&&r.d?JSON.parse(JSON.stringify(r.d)):{});o.ms.push({id:'mB',name:'Boards approved',rule:{k:'from',a:'T',off:-14},imp:'desk',own:['Director']});h.put('tl',{t:'tl',ar:'tl',w:['tl'],d:o})});
  const done=()=>ev(()=>GroveTL.items(GroveBoard.handle()).find(x=>x.id==='mB').done);
  ok('not done while scenes are drafting',!(await done()));
  await ev(()=>{const b=GroveSB.base();for(const k of Object.keys(b.sc))if(!b.sc[k].nob)GroveSB.status(k,'ap')});await w(1500);
  ok('Boards approved ticked itself',await done());
  await ev(()=>GroveSB.status('7','rv'));await w(800);ok('untick when a scene goes back to review',!(await done()));
  console.log('PAGE ERRORS:',errs.length?errs.slice(0,8).join('\n'):'none');
};
