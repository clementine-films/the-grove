// Equipment (agreed Dec 20): merge / unmerge, look-alikes in the send step, days and Qty typed over the plan, department, edited lines ask first
export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);const BL=!!process.env.BLANK,PH=+(process.env.W||1440)<700;
 const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await w(1200)};
 if(BL){await ev(()=>GroveShell.newProduction());await w(1000);await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-28')});await ev(()=>GroveShell.npCreate());await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&document.querySelector('#gShell:not([hidden])'));await w(3500)}
 const I=()=>ev(()=>JSON.parse(JSON.stringify(SEQ.gear.items))),by=async n=>Object.entries(await I()).filter(([k,x])=>x.name===n).map(([id,x])=>Object.assign({id},x));
 const add=async(dept,n)=>{await page.locator('.eqhh',{has:page.locator('h3',{hasText:new RegExp('^'+dept+'$')})}).locator('xpath=.').first().evaluate(h=>{const b=h.querySelector('.eqlink')||h.nextElementSibling.querySelector('tr:last-child .eqlink');b.setAttribute('data-ad','1')});await page.locator('[data-ad]').first().click();await w(300);await page.keyboard.type(n);await page.keyboard.press('Enter');await w(500)};
 const cell=(id,f)=>page.locator(`[id="eqc_${id}_${f}"]`);const type=async(id,f,v)=>{await cell(id,f).click();await page.keyboard.press('ControlOrMeta+a');v===''?await page.keyboard.press('Delete'):await page.keyboard.type(v);await page.keyboard.press('Tab');await w(350)};
 const tick=async id=>{await page.locator('tr',{has:page.locator(`[id="eqc_${id}_q"]`)}).locator('input[aria-label=Select]').click();await w(250)};const sendBtn=()=>page.locator('.sqbar .btn').first();
 await tool('seq','Equipment');const D=await ev(()=>Object.keys(DAYS).map(Number).sort((a,b)=>a-b));
 // ---- items added by hand: every shoot day is a field
 await add('Sound','Boom pole');await add('Sound','Boom Poles');let a=(await by('Boom pole'))[0],b=(await by('Boom Poles'))[0];ok('two added',a&&b);
 ok('a field for every shoot day',await ev(([id,D])=>D.every(d=>document.getElementById(`eqc_${id}_${d}`)),[a.id,D]));
 ok('a new item shows on every day',await cell(a.id,D[1]).inputValue()==='1');
 for(const v of ['3','']){await type(a.id,D[0],v);ok('day typed "'+v+'"',await ev(([id,d])=>eqOn(SEQ.gear.items[id],d),[a.id,D[0]])===(+v||0))}
 await type(a.id,D[1],'2');a=(await by('Boom pole'))[0];ok('Qty follows the highest day',a.q===2&&await cell(a.id,D[2]).inputValue()==='1',a);ok('Tab goes to the next day',await ev(()=>document.activeElement.id)===`eqc_${a.id}_${D[2]}`,await ev(()=>document.activeElement.id));
 ok('On-Set leaves it off a day with none',await ev(([n,d])=>{const G=SEQ.gear.items;return Object.values(G).filter(x=>x.name===n&&eqOn(x,d)).length===0},['Boom pole',D[0]]));
 await cell(a.id,D[2]).click();for(const [k,x] of [['ArrowDown',b.id],['ArrowUp',a.id],['Enter',b.id]]){await page.keyboard.press(k);await w(150);ok(k+' moves a line',await ev(()=>document.activeElement.id)===`eqc_${x}_${D[2]}`,await ev(()=>document.activeElement.id))}
 // ---- merge, with the mouse, then take it apart, twice
 for(let r=1;r<3;r++){await tick(a.id);ok('one ticked: no Merge',await page.locator('#eqbar button',{hasText:/^Merge$/}).count()===0);await tick(b.id);if(r===1)await shot('bar');
  await page.locator('#eqbar button',{hasText:/^Merge$/}).click();await w(400);if(r===1)await shot('merge');await page.locator('#eqmN').fill('Boom Pole Kit');await page.locator('#mdl button[type=submit]').click();await w(500);
  const m=(await by('Boom Pole Kit'))[0];ok('one line '+r,!!m&&Object.values(await I()).filter(x=>/Boom/.test(x.name)).length===1&&m.q===2,m);ok('days kept: the most of the two '+r,await ev(([id,D])=>D.map(d=>eqOn(SEQ.gear.items[id],d)),[m.id,D]).then(v=>v[0]===1&&v[1]===2),m);ok('bar gone '+r,await page.locator('#eqbar').count()===0);
  await page.locator('.eqmg').first().click();await w(500);const n=await I();ok('unmerged as they were '+r,n[a.id]&&n[b.id]&&n[a.id].name==='Boom pole'&&n[a.id].q===2&&n[a.id].od[D[0]]===0&&n[b.id].name==='Boom Poles',n)}
 // ---- Esc and Clear let go of the ticks
 await tick(a.id);await page.keyboard.press('Escape');await w(300);ok('Esc clears the ticks',await page.locator('#eqbar').count()===0);await tick(a.id);await page.locator('#eqbar button',{hasText:'Clear'}).click();await w(300);ok('Clear does too',await page.locator('#eqbar').count()===0);
 // ---- department
 const dep=()=>page.locator('tr',{has:page.locator(`[id="eqc_${b.id}_q"]`)}).locator('select');for(const v of ['Grip','Sound']){await dep().selectOption(v);await w(400);ok('department '+v,(await I())[b.id].dept===v)}
 // ---- kit still works from the bar
 await tick(a.id);await tick(b.id);await page.locator('#eqbar button',{hasText:'Group As Kit'}).click();await w(300);await page.keyboard.type('Sound Kit');await page.keyboard.press('Enter');await w(500);ok('kit',await page.locator('tr.eqkit').count()===1);await page.locator('tr.eqkit button').click();await w(400);ok('ungrouped',await page.locator('tr.eqkit').count()===0);
 if(!BL){// ---- look-alikes from the plan and the shots
  await ev(()=>{const X=Object.values(SEQ.shots).filter(x=>x.sc==='14');GroveShots.saved(()=>{X[0].gne=['8x8 Frame','C-stand'];X[1].gne=['8×8 frame','C-Stands','Boom pole'];render()})});await w(500);
  await sendBtn().click();await w(500);const tw=()=>page.locator('.eqtw');ok('look-alikes offered',await tw().count()===3,await tw().allInnerTexts());await shot('send');
  for(let r=0;r<2;r++){await tw().first().locator('button').click();await w(200);ok('merge pressed',await tw().count()===2);if(!r){await page.locator('.eqdr button',{hasText:'Undo'}).first().click();await w(200);ok('undone',await tw().count()===3)}}
  while(await tw().count()){await tw().first().locator('button').click();await w(200)}await page.locator('#mdl .btn.or',{hasText:'Send'}).click();await w(600);
  const st=Object.values(await I()).filter(x=>/stand/i.test(x.name)),fr=Object.values(await I()).filter(x=>/^8[x×]/.test(x.name));ok('one C-stand line, one 8x8',st.length===1&&fr.length===1&&st[0].keys.length===2,[st,fr]);
  const bp=(await by('Boom pole'))[0];ok('a hand line takes the plan’s name and keeps its Qty',bp&&bp.src==='plan'&&bp.q===2,bp);
  ok('nothing left to send',!/\(/.test(await sendBtn().innerText()),await sendBtn().innerText());await shot('list');
  // Qty typed over the plan's, and back
  let c=st[0];c=(await by(c.name))[0];await type(c.id,'q','4');ok('Qty typed, nothing pending',(await I())[c.id].ed&&!/\(/.test(await sendBtn().innerText()));await type(c.id,'q','');ok('cleared: the plan’s Qty is back',(await I())[c.id].q===1&&!(await I())[c.id].ed);
  // a day typed holds through a change in the plan; cleared, the plan's is back
  const d4=+Object.keys(c.days)[0];await type(c.id,d4,'5');ok('day typed over the plan',await ev(([i,d])=>eqOn(SEQ.gear.items[i],d),[c.id,d4])===5&&(await I())[c.id].q===5);
  ok('the checklist and the truck count it',await ev(([n,d])=>{const t=SEQ.gear.items;return Object.values(t).some(x=>x.name===n&&eqOn(x,d)===5)},[c.name,d4]));
  await type(c.id,d4,'');ok('cleared: the plan’s day is back',await ev(([i,d])=>eqOn(SEQ.gear.items[i],d),[c.id,d4])===1&&(await I())[c.id].q===1);
  const fx=Object.entries(await I()).find(([k,x])=>/^fix:/.test(x.key||'')&&Object.keys(x.days).length);
  if(fx){const n=fx[1].key.slice(4);await type(fx[0],d4,'6');await ev(n=>GroveShots.saved(()=>{for(const k of Object.values(SEQ.key))for(const r of k.rows||[])for(const f of r.fix||[])if(f.n===n)f.q=(+f.q||1)+1;render()}),n);await w(500);ok('the plan changed: waiting to send',/\(1\)/.test(await sendBtn().innerText()),await sendBtn().innerText());await sendBtn().click();await w(400);ok('says yours stays',/Yours 6 Stays/.test(await page.locator('.eqbox').innerText()),await page.locator('.eqbox').innerText());await shot('update');await page.locator('#mdl .btn.or').click();await w(500);ok('typed day kept',await ev(([i,d])=>eqOn(SEQ.gear.items[i],d),[fx[0],d4])===6);await type(fx[0],d4,'');ok('cleared: the plan’s new count',await ev(([i,d])=>eqOn(SEQ.gear.items[i],d),[fx[0],d4])===2);ok('nothing pending',!/\(/.test(await sendBtn().innerText()));
   // merge two departments' lines; the fixture leads
   await tick(fx[0]);await tick(c.id);ok('no kit across departments',await page.locator('#eqbar button',{hasText:'Group As Kit'}).count()===0);await page.locator('#eqbar button',{hasText:/^Merge$/}).click();await w(400);await page.locator('#mdl button[type=submit]').click();await w(500);const mx=(await I())[fx[0]];ok('merged across departments, counted together',mx&&mx.keys.length===3&&mx.q===3,mx);ok('nothing pending after a merge',!/\(/.test(await sendBtn().innerText()),await sendBtn().innerText());
   await page.locator('tr',{has:page.locator(`[id="eqc_${fx[0]}_q"]`)}).locator('.eqmg').click();await w(500);ok('apart again',(await I())[fx[0]].q===2&&(await I())[c.id].q===1&&!/\(/.test(await sendBtn().innerText()),[(await I())[fx[0]],(await I())[c.id]])}
  // a source in Needs follows a merged line
  await ev(id=>GroveNeeds.gearSrc(id),c.id);await w(300);await tool('seq','Equipment');const f1=(await I());const fid=Object.keys(f1).find(k=>/^8[x×]/.test(f1[k].name));await tick(fid);await tick(c.id);await page.locator('#eqbar button',{hasText:/^Merge$/}).click();await w(300);await page.locator('#mdl button[type=submit]').click();await w(500);
  const me=Object.entries(await I()).find(([k,x])=>(x.was||[]).includes(fid)&&(x.was||[]).includes(c.id));ok('still shows its source',me&&/Rent/i.test(await ev(id=>GroveNeeds.coverText(Object.assign({id},SEQ.gear.items[id])),me[0])),me&&me[0]);await tool('needs','Gear');await shot('needs');await tool('seq','Equipment');
  // the plan drops an edited line: it asks
  await ev(()=>GroveShots.saved(()=>{for(const x of Object.values(SEQ.shots))x.gne=[];render()}));await w(400);await sendBtn().click();await w(400);ok('edited lines ask',/Needs Review/.test(await page.locator('.eqbox').innerText()));await page.locator('#mdl .btn.or').click();await w(500);ok('waiting for Keep or Remove',await page.locator('.eqrr').count()>=2,await page.locator('.eqrr').allInnerTexts());await shot('review');
  await page.locator('.eqrr',{hasText:'Boom pole'}).locator('button',{hasText:'Keep'}).click();await w(400);const k=(await by('Boom pole'))[0];ok('Keep keeps its days',k&&k.src==='hand'&&await ev(([i,d])=>eqOn(SEQ.gear.items[i],d),[k.id,d4])>=1,k);
  // a shoot day deleted: the typed days move with the rest
  ok('days follow a deleted day',await ev(id=>{const all=JSON.stringify(SEQ.gear.items);const it=SEQ.gear.items[id],o=JSON.stringify(it.od);const rk=x=>{const r={};for(const d in x){if(+d===1)continue;r[+d>1?+d-1:d]=x[d]}return r};eqDayMap(rk);const y=it.od[1]===JSON.parse(o)[2];SEQ.gear.items=JSON.parse(all);return y},k.id))}
 // ---- On-Set checklist and Travel read it
 await tool('onset');ok('On-Set opens',await page.locator('#main').innerText().then(t=>t.length>20));await tool('travel').catch(()=>{});
 // ---- leave, come back, refresh
 const before=JSON.stringify(await I());await w(2500);await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&typeof SEQ!=='undefined',null,{timeout:60000});await w(4500);const srt=o=>JSON.stringify(Object.entries(o).sort((x,y)=>x[0]<y[0]?-1:1).map(([k,v])=>[k,v.name,v.q,v.dept,Object.entries(v.od||{}).sort()]));
 const A=JSON.parse(srt(await I())),B=JSON.parse(srt(JSON.parse(before)));ok('the same after a refresh',JSON.stringify(A)===JSON.stringify(B));for(let i=0;i<Math.max(A.length,B.length);i++)if(JSON.stringify(A[i])!==JSON.stringify(B[i]))console.log('DIFF',JSON.stringify(A[i]),JSON.stringify(B[i]));await tool('seq','Equipment');await shot('end');ok('page does not run wide',await ev(()=>document.documentElement.scrollWidth<=innerWidth+1),await ev(()=>[document.documentElement.scrollWidth,innerWidth]));
 ok('no page errors',!errs.length);if(errs.length)console.log(errs.slice(0,4).join('\n').slice(0,900))}
