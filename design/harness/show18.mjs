// Dec 18: G&E stays on the Shot List when shots go on a Light ID, and comes back when they leave it. Picking shots with gaps.
export default async function(page,ok,shot,errs){const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a),K=k=>page.keyboard.press(k);const PH=(+process.env.W||1440)<700,B=!!process.env.BLANK;const eq=(n,a,b)=>{ok(n,a===b);if(a!==b)console.log('   got',JSON.stringify(a),'want',JSON.stringify(b))};
 const tool=async p=>{await ev(p=>GroveShell.tool('seq',p),p);await w(900);if(p==='Shot List')await ev(()=>GroveShots.wake())};
 if(B){await ev(async()=>{await GroveHome.newProd?.()});await w(1200);await page.locator('input:visible').first().fill('Blank Show');await page.locator('button:has-text("Create")').first().click();await w(4500);await tool('Shot List');await ev(()=>{S['2']=mk({src:'manual',ie:'INT',dn:'DAY',set:'ROOM',syn:'x',loc:'',e8:8,cast:[],bg:0});BONE.push('2');render()})}else{await tool('Shot List');await ev(()=>{const h=GroveBoard.handle();h.quiet(()=>h.remove('live~4'));render()})}
 const D=['String Lights','Aputure 600d','8×8 Half Grid Cloth'];
 await ev(D=>{const G={A:D,B:[...D,'Flag'],C:['Battery LED'],D:D,E:D,F:['Flexfill'],G:[],H:D};for(const s in G){const x=seqNew('q2'+s,'2');x.sh=s;x.gne=G[s].slice();SEQ.shots[x.id]=x}render()},D);await w(900);await tool('Shot List');
 const n=t=>String(t).replace(/8x8/g,'8×8'),td=(s,c)=>page.locator(`tr[data-shot="q2${s}"] td[data-col=${c}]`);
 const cell=async s=>n(await ev(s=>{const g=document.querySelector(`tr[data-shot="q2${s}"] .slg[data-c=gne]`),i=g.querySelector('.slf');return i?i.value:g.textContent.replace(/\u200b/g,'')},s));
 const own=s=>ev(s=>(SEQ.shots['q2'+s].gne||[]).join(', '),s),L=s=>ev(s=>SEQ.shots['q2'+s].light||'',s),P=()=>ev(()=>GroveShots.picked().map(i=>i.slice(2)).join('')),lt=page.locator('#slbar .lt');
 const press=async(s,c,key)=>{const l=td(s,c);await l.scrollIntoViewIfNeeded();if((await l.boundingBox()).y>(+process.env.HH||900)-160){await l.evaluate(e=>e.scrollIntoView({block:'center'}));await w(150)}const b=await l.boundingBox();if(key)await page.keyboard.down(key);await w(60);{const h=await ev(([x,y,s])=>{const e=document.elementFromPoint(x,y),r=e&&e.closest('tr');return r&&r.dataset.shot==='q2'+s?'':(e?e.tagName+'.'+e.className+' in '+((e.closest('[id]')||{}).id||''):'none')},[b.x+14,b.y+12,s]);if(h)console.log('   COVERED',s,c,Math.round(b.y),h)}await page.mouse.move(b.x+14,b.y+12);await page.mouse.down();await w(80);await page.mouse.up();if(key)await page.keyboard.up(key);await w(150)};
 const pick=async T=>{await w(500);if(PH){await page.locator('tr.sqsc[data-scn="2"] .slhd').tap();await w(100);for(const o of 'ABCDEFGH')if(!T.includes(o)){await td(o,'sh').tap();await w(50)}}else for(const s of T)await press(s,'sh','Meta');eq('picked '+T,await P(),T)};
 const d=D.join(', ');
 for(const t of [1,2]){
  await pick('ABD');await lt.selectOption('__new');await w(500);eq('still on the Shot List '+t,[await cell('A'),await cell('B'),await cell('D')].join(' | '),[d,d+', Flag',d].join(' | '));
  eq('one home: the Light ID '+t,await own('A')+'|'+await own('B'),'|Flag');if(t===1)await shot('kept');
  await lt.selectOption('none');await w(400);eq('No Light ID: it comes back '+t,[n(await own('A')),n(await own('B')),await L('A')].join(' | '),[d,d+', Flag',''].join(' | '));eq('and shows '+t,await cell('A'),d);await K('Escape');await w(300)}
 await pick('ABD');await lt.selectOption('__new');await w(400);const N=await L('A');await K('Escape');await w(400);
 // Equipment counts it once
 eq('counted once',await ev(()=>Object.entries(eqDiff().W).filter(([k])=>/600d/.test(k)).map(([k,v])=>v.q).join()),'1');
 // typing in the cell
 const type=async(s,v)=>{await ev(s=>GroveShots.at('q2'+s,'gne'),s);await K('ControlOrMeta+a');await page.keyboard.type(v);await K('Tab');await w(300)};
 await type('A',d+', Hazer');eq('an extra is typed after it',await cell('A'),d+', Hazer');eq('only the extra is the shot’s',await own('A'),'Hazer');
 await type('A','Hazer');eq('the Light ID’s gear can’t be dropped from one shot',await cell('A'),d+', Hazer');ok('and it says where it is',(await ev(()=>document.getElementById('toast').textContent)).includes('on Light ID '+N));
 await type('A',d);eq('extra taken off',await cell('A')+'|'+await own('A'),d+'|');
 await ev(()=>document.activeElement.blur());await w(700);
 // gear changed on the plan shows here
 await ev(N=>{SEQ.key[N].rows[0].grip.push('Duvetyne');render()},N);await w(400);ok('a change on the Lighting Plan shows on every shot',/Duvetyne/.test(await cell('A'))&&/Duvetyne/.test(await cell('D')));await ev(N=>{SEQ.key[N].rows[0].grip.pop();render()},N);await w(300);
 // a shot put on one before this was kept (her production now)
 await ev(()=>{delete SEQ.shots.q2D.gx;render()});await w(200);eq('one from before shows it too',await cell('D'),d);
 // a shot on one setup given a new one
 await pick('D');await lt.selectOption('__new');await w(400);ok('New Light ID from a shot on another takes the gear along',(await cell('D'))===d&&(await L('D'))!==N&&(await own('D'))==='');await K('Escape');
 // shot panel, shooting order
 await ev(()=>{seqSel='q2B';render()});await w(400);eq('shot panel shows it all',n(await ev(()=>[...document.querySelectorAll('#pp .gcbx.mul')].map(b=>[...b.querySelectorAll('.sqchip')].map(c=>c.firstChild.textContent).join(', ')).find(t=>/Flag/.test(t))||'')),d+', Flag');await shot('panel');await ev(()=>{seqSel=null;render()});await w(400);
 // off by the Lighting Plan's picker, and by deleting the Light ID
 await tool('Lighting Plan');await ev(N=>lpPick(N),N);await w(300);await page.locator('.lppr:has(b:text-is("2A")) input').uncheck();await w(200);await page.locator('.lppk .ft .btn').click();await w(400);eq('unticked in the picker: back',n(await own('A')),d);
 await ev(N=>lpDel(N),N);await w(400);eq('Light ID deleted: back',n(await own('B')),d+', Flag');await tool('Shot List');eq('and shown',await cell('B'),d+', Flag');
 await pick('AE');await lt.selectOption('__each');await w(400);eq('New Light ID For Each Setup keeps it on view',await cell('A')+'|'+await cell('E'),d+'|'+d);await K('Escape');await w(400);
 if(!PH){const go=async(nm,steps,want)=>{for(const t of [1,2]){for(const [s,c,k] of steps)await press(s,c,k);eq(nm+' '+t,await P(),want);await K('Escape');await ev(()=>{GroveShots.unpick();seqSel=null;document.activeElement.blur();render()});await w(600)}};const M='Meta';
  await go('letter, then ⌘click with gaps',[['A','sh'],['C','sh',M],['F','sh',M]],'ACF');await go('G&E first (its list was in the way)',[['A','gne'],['C','gne',M],['F','gne',M]],'ACF');await go('Action first',[['A','act'],['C','sh',M],['F','act',M]],'ACF');
  await go('a plain click on a letter adds',[['A','sh',M],['C','sh'],['F','sh']],'ACF');await go('and takes off',[['A','sh',M],['C','sh'],['A','sh']],'C');await go('a run, skipping one',[['A','sh'],['E','sh','Shift'],['C','sh',M]],'ABDE');await go('⌘ then a run keeps the first',[['A','sh',M],['C','sh',M],['F','sh','Shift']],'ACDEF');
  const b4=await cell('C');eq('no G&E changed by picking',b4,'Battery LED')}
 await ev(()=>document.activeElement&&document.activeElement.blur());const a=await cell('A');await tool('Lighting Plan');await tool('Shot List');eq('leave and come back',await cell('A'),a);await w(2500);await page.reload();await w(7000);await tool('Shot List');eq('refresh keeps it',await cell('A'),a);
 await pick('A');await lt.selectOption('none');await w(400);eq('off after a refresh: back',n(await own('A')),d);ok('no page errors',!errs.length);if(errs.length)console.log([...new Set(errs)].join('\n').slice(0,800))}
