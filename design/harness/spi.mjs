// Shot Plot setups → Light IDs / fixtures / shots import (grove-spimp.js). Sample "Orchard Hours":
// Light IDs A (6A–6C), B (14A,14B,14D), C (14C,14E), every shot sequenced on Day 4. Scene 7 has no shots.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const PNG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAGCAYAAAD+Bd/7AAAAFklEQVR4nGP8z8Dwn4EIwESMolGF1FUIAPXpAgmYHXdUAAAAAElFTkSuQmCC';
  await ev(()=>GroveShell.tool('seq','Lighting Plan'));await w(2000);
  // the plan as Shot Plot would write it
  await ev(PNG=>{window.LT=(n,w,role,o)=>Object.assign({n,w,role,gel:'',mod:'',int:100,k:3200,mt:'C-stand'},o||{});
    window.PLAN={id:'plan1',title:'Orchard Hours plot',up:Date.now(),by:'Dana (gaffer)',scenes:[
      {id:'c6',num:'6',head:'INT. FARMHOUSE – JUNE’S ROOM – NIGHT',setups:[{id:'u6',name:'Light ID A',h:'h1',shots:['6A','6B','6C'],g:null,tn:false,
        lt:[LT('Baby 1K Fresnel',1000,'Key',{mod:'Barn doors',gel:'1/4 CTO',int:80}),LT('Kino Flo 4ft 4Bank',220,'Fill',{k:5600}),LT('Kino Flo 4ft 4Bank',220,'Fill',{k:5600})],
        sx:[{id:'x6a',num:'6A',d:'',sz:'WS',mv:'Static'},{id:'x6b',num:'6B',d:'',sz:'MS',mv:'Static'},{id:'x6c',num:'6C',d:'',sz:'CU',mv:'Static'}]}]},
      {id:'c7',num:'7',head:'EXT. ORCHARD – BARN – DAY',setups:[
        {id:'u7',name:'Setup 1',h:'h2',shots:['7A','7B'],g:null,tn:false,lt:[LT('Aputure 300d II',350,'Key',{k:5600})],
          sx:[{id:'x7a',num:'7A',d:'Mara walks the rows',sz:'MS',mv:'Dolly / track'},{id:'x7b',num:'7B',d:'Her hands on the bark',sz:'Insert',mv:'Static'}]},
        {id:'u7w',name:'Window',h:'h3',shots:['7C'],g:null,tn:false,lt:[],sx:[{id:'x7c',num:'7C',d:'Wide of the orchard',sz:'EWS',mv:'Static'}]}]},
      {id:'c22',num:'22',head:'INT. BARN – NIGHT',setups:[{id:'u22',name:'Setup 1',h:'h4',shots:['22A'],g:null,tn:false,lt:[],sx:[{id:'x22',num:'22A',d:'',sz:'WS',mv:'Static'}]}]}]};
    window.PUT=()=>{const h=GroveBoard.handle();PLAN.up=Date.now();h.put('sp~plan1',{t:'spsrc',ar:'seq',w:['seq'],d:JSON.parse(JSON.stringify(PLAN))});render()};
    window.su=id=>{for(const c of PLAN.scenes)for(const s of c.setups)if(s.id===id)return s};
    const h=GroveBoard.handle();for(const id of ['u6','u7','u7w'])h.put('spi~plan1~'+id,{t:'spimg',ar:'seq',w:['seq'],d:{u:PNG,w:8,h:6,hh:'h',at:Date.now()}});
  },PNG);
  await ev(()=>GroveShell.tool('seq','Lighting Plan'));await w(2000);
  ok('no import button before a plan is linked',await ev(()=>!/Import From Shot Plot/.test(document.querySelector('.sqbar').textContent)));
  await ev(async()=>{const h=GroveBoard.handle();const st=Object.assign({},h.doc.settings||{},{sp:[{id:'plan1',title:'Orchard Hours plot',team:false,by:'x',at:Date.now()}]});h.doc.settings=st;await h.update({settings:st});PUT()});await w(800);
  ok('Import from Shot Plot in the bar',await ev(()=>/Import From Shot Plot/.test(document.querySelector('.sqbar').textContent)));
  const rowsA0=await ev(()=>JSON.stringify(SEQ.key.A.rows));
  // open, close, open again
  for(let i=0;i<2;i++){await page.locator('.sqbar button',{hasText:'Import From Shot Plot'}).click();await w(400);ok('import list opens '+(i+1),await ev(()=>!!document.querySelector('.spi .spi-t')));
    if(i===0){await page.locator('.spi .x').click();await w(300);ok('closes',await ev(()=>!document.querySelector('.spi')))}}
  await shot('spi1-import');
  ok('four setups listed',await ev(()=>document.querySelectorAll('.spi-t tbody tr').length===4));
  ok('Sc 22 not in the script: unticked + said',await ev(()=>{const r=[...document.querySelectorAll('.spi-t tbody tr')].find(t=>/Sc 22/.test(t.textContent));return !r.querySelector('input').checked&&/Scene 22 Isn’t In This Production/.test(r.textContent)}));
  ok('Light ID A setup joins A (named after it)',await ev(()=>{const r=[...document.querySelectorAll('.spi-t tbody tr')][0];return r.querySelector('select.btn').value==='A'&&[...r.querySelectorAll('.spi-keep option')].map(o=>o.textContent).join('|')==='Keep|Add Beside|Replace'}));
  ok('GS1: opens on Keep, Replace is not picked',await ev(()=>document.querySelector('.spi-keep select').value==='k'));
  ok('new letters D, E in story order',await ev(()=>{const t=[...document.querySelectorAll('.spi-t tbody tr')];return /New · D/.test(t[1].querySelector('select.btn').selectedOptions[0].textContent)&&/New · E/.test(t[2].querySelector('select.btn').selectedOptions[0].textContent)}));
  ok('fixtures merged: Kino ×2',await ev(()=>/Kino Flo 4ft 4Bank ×2/.test(document.querySelector('.spi-t tbody tr').textContent)));
  ok('new shots tagged Suggested',await ev(()=>/7A Suggested/.test(document.querySelectorAll('.spi-t tbody tr')[1].textContent)));
  ok('diagram option offered, unticked',await ev(()=>{const c=document.querySelector('.spi-pic input');return c&&!c.checked}));
  ok('button counts three',await ev(()=>/Import 3 setups/.test(document.querySelector('.spi .btn.or').textContent)));
  // untick and tick again (twice)
  for(let i=0;i<2;i++){await page.locator('.spi-t tbody tr').nth(2).locator('input').click();await w(200);ok('untick Window '+(i+1),await ev(()=>/Import 2 setups/.test(document.querySelector('.spi .btn.or').textContent)));
    await page.locator('.spi-t tbody tr').nth(2).locator('input').click();await w(200);ok('tick Window '+(i+1),await ev(()=>/Import 3 setups/.test(document.querySelector('.spi .btn.or').textContent)))}
  // keep A's rows, then back to replace
  await page.locator('.spi-keep select').selectOption('k');await w(200);ok('keep chosen',await ev(()=>document.querySelector('.spi-keep select').value==='k'));
  await page.locator('.spi-keep select').selectOption('r');await w(200);
  ok('a setup with lights: no warning',await ev(()=>!/Replace Empties/.test(document.querySelector('.spi').textContent)));
  await page.locator('.spi .btn.or').click();await w(1200);
  ok('import done, dialog closed',await ev(()=>!document.querySelector('.spi')));
  ok('A rows replaced from Shot Plot',await ev(()=>{const r=SEQ.key.A.rows;return r.length===2&&r[0].fix[0].n==='Baby 1K Fresnel'&&r[0].dim==='80% · 3200K'&&r[0].gel[0]==='1/4 CTO'&&r[0].grip[0]==='Barn doors'&&r[1].fix[0].q===2}));
  ok('A shots unchanged (6A–6C)',await ev(()=>['6A','6B','6C'].every(n=>Object.values(SEQ.shots).find(x=>x.sc+x.sh===n).light==='A')));
  ok('D made; 7A, 7B, 7C are not on the Shot List',await ev(()=>!!SEQ.key.D&&!Object.values(SEQ.shots).some(x=>x.sc==='7')));
  ok('E natural light',await ev(()=>SEQ.key.E&&SEQ.key.E.nat));
  // they wait in the Suggested group: Add, one by one
  await ev(()=>GroveShell.tool('seq','Shot List'));await w(1500);
  const sg=page.locator('tr.sdq-r[data-sg="7"]');ok('Suggested 3 under Scene 7',/Suggested\s*3/.test(await sg.textContent()));
  for(let i=0;i<3;i++){await sg.locator('.sdq-h').click();await w(200);ok('fold '+(i+1),await ev(i=>document.querySelectorAll('.sdq-q').length===(i%2?0:3),i))}
  await shot('spi1b-suggested');for(let i=0;i<3;i++){await sg.locator('.sdq-q button',{hasText:'Add'}).first().click();await w(500)}
  ok('added: 7A, 7B on D, 7C on E, with size + move + action',await ev(()=>{const L=Object.values(SEQ.shots).filter(x=>x.sc==='7');const f=n=>L.find(x=>x.sh===n);const a=f('A'),b=f('B'),c=f('C');return L.length===3&&a.light==='D'&&b.light==='D'&&c.light==='E'&&a.type[0]==='Medium'&&a.mv[0]==='Tracking'&&a.act==='Mara walks the rows'&&b.type[0]==='Insert'&&a.spx==='x7a'}),await ev(()=>Object.values(SEQ.shots).filter(x=>x.sc==='7')));
  ok('the group is gone',await sg.count()===0);await ev(()=>GroveShell.tool('seq','Lighting Plan'));await w(1500);
  ok('no diagrams attached (not ticked)',await ev(()=>!SEQ.key.D.img&&!SEQ.key.E.img));
  ok('fixture library learned the watts',await ev(()=>SEQ.lib.fix['Aputure 300d II']===350));
  ok('bar now says Shot Plot setups',await ev(()=>/Shot Plot Setups/.test(document.querySelector('.sqbar').textContent)&&!/Import From/.test(document.querySelector('.sqbar').textContent)));
  ok('nothing waiting after import',await ev(()=>!document.querySelector('.spi-gc')&&GroveSPI.pending().length===0));
  await shot('spi2-after');
  // LIVE: a change with no sequenced shots applies by itself
  await ev(()=>{su('u7').lt.push(LT('Aputure 300d II',350,'Back',{k:5600}));su('u7').sx.push({id:'x7d',num:'7D',d:'Mara looks back',sz:'CU',mv:'Static'});su('u7').shots.push('7D');PUT()});await w(800);
  ok('live: D rows updated',await ev(()=>SEQ.key.D.rows.length===2));
  ok('live: 7D waits in Suggested, on no Light ID',await ev(()=>!Object.values(SEQ.shots).some(x=>x.sc==='7'&&x.sh==='D')&&GroveSPI.suggested().some(g=>g.sh==='D')));
  ok('live: no card',await ev(()=>!document.querySelector('.spi-gc')));
  ok('live: applying again changes nothing',await ev(()=>GroveSPI.sync()===false));
  // touching sequenced shots: waits
  await ev(()=>{const s=su('u6');s.sx=s.sx.filter(x=>x.num!=='6C');s.shots=['6A','6B'];s.lt.push(LT('Litemat 2',75,'Kicker'));PUT()});await w(800);
  ok('sequenced change waits as a card',await ev(()=>{const c=document.querySelector('.spi-gc');return c&&/SETUP CHANGED/.test(c.textContent)&&/6C/.test(c.textContent)&&/comes off Light ID A/.test(c.textContent)&&/Day 4/.test(c.textContent)}));
  ok('nothing applied yet',await ev(()=>Object.values(SEQ.shots).find(x=>x.sc+x.sh==='6C').light==='A'&&SEQ.key.A.rows.length===2));
  ok('Accept · Deny · Ignore · Review Shot Plot',await ev(()=>{const t=[...document.querySelectorAll('.spi-gc .gc-b button')].map(b=>b.textContent);return t.join('|').replace(/ All/g,'')==='Accept|Deny|Ignore|Review Shot Plot'}));
  await shot('spi3-card');
  await ev(()=>GroveShell.tool('seq','Day Shooting Order'));await w(1200);await ev(()=>{seqDay=4;render()});await w(500);
  ok('card also on Day 4 Shooting Order',await ev(()=>!!document.querySelector('.spi-gc')));
  await shot('spi4-day');
  await ev(()=>GroveShell.tool('seq','Lighting Plan'));await w(1200);
  // Ignore → Waiting, then Accept from Waiting
  await page.locator('.spi-gc .gc-b button',{hasText:'Ignore'}).click();await w(500);
  ok('ignored: under Waiting · 1',await ev(()=>/Waiting · 1/.test(document.querySelector('.spk-wait summary').textContent)&&!document.querySelector('.spi-gc:not(.spk-wait .spi-gc)')));
  // Ignore covers only the change it was pressed on (rec 60): a later change to the same setup asks again
  await ev(()=>{su('u6').lt.push(LT('Tube light',40,'Practical'));PUT()});await w(600);
  ok('asks again after another change',await ev(()=>!document.querySelector('.spi-wait')&&!!document.querySelector('.spi-gc')));
  await page.locator('.spi-gc .gc-b button',{hasText:'Accept'}).click();await w(600);
  ok('accepted: 6C off A, rows now 4',await ev(()=>Object.values(SEQ.shots).find(x=>x.sc+x.sh==='6C').light===''&&SEQ.key.A.rows.length===4));
  ok('nothing marked after the decision',await ev(()=>!document.querySelector('.spi-gc')&&!document.querySelector('.spk-wait')));
  await ev(()=>render());await w(300);ok('second draw: still nothing',await ev(()=>!document.querySelector('.spi-gc')));
  // a new setup in the live plan comes in; a sequenced shot in it waits
  await ev(()=>{PLAN.scenes.find(c=>c.num==='6').setups.push({id:'u6b',name:'Setup 2',h:'h5',shots:['6C'],g:null,tn:true,lt:[LT('Baby 1K Fresnel',1000,'Key')],sx:[{id:'x6c2',num:'6C',d:'',sz:'CU',mv:'Static'}]});PUT()});await w(800);
  ok('new setup → new Light ID F (turnaround)',await ev(()=>SEQ.key.F&&SEQ.key.F.sp&&SEQ.key.F.turn&&SEQ.key.F.rows[0].fix[0].n==='Baby 1K Fresnel'));
  ok('its own 6C is asked about, never matched by letter',await ev(()=>GroveSPI.suggested().some(g=>g.sh==='C'&&g.sc==='6')&&!document.querySelector('.spi-gc')));
  await ev(()=>GroveShell.tool('seq','Shot List'));await w(1200);const s6=page.locator('tr.sdq-r[data-sg="6"]');await s6.locator('.sdq-h').click();await w(200);ok('6C Is Already on the Shot List',/6C Is Already on the Shot List/.test(await s6.textContent()));await shot('spi4b-same');
  await s6.locator('button',{hasText:/^Same Shot$/}).click();await w(700);await ev(()=>GroveShell.tool('seq','Lighting Plan'));await w(1200);
  ok('6C (sequenced, no Light ID) waits',await ev(()=>/6C<\/b> moves onto Light ID F/.test(document.querySelector('.spi-gc').innerHTML)&&Object.values(SEQ.shots).find(x=>x.sc+x.sh==='6C').light===''));
  // Deny, twice-safe
  await page.locator('.spi-gc .gc-b button',{hasText:'Deny'}).click();await w(500);
  ok('denied: 6C stays off, card gone',await ev(()=>Object.values(SEQ.shots).find(x=>x.sc+x.sh==='6C').light===''&&!document.querySelector('.spi-gc')));
  await ev(()=>render());ok('denied stays denied',await ev(()=>!document.querySelector('.spi-gc')&&GroveSPI.sync()===false));
  // rows edited here, then changed in Shot Plot: waits even with nothing sequenced
  await ev(()=>{lpSet('D',0,'mount','Rooftop combo')});await w(300);
  await ev(()=>{su('u7').lt[0].int=50;PUT()});await w(800);
  ok('hand-edited rows: card says so',await ev(()=>/Rows edited here/.test((document.querySelector('.spi-gc')||{}).textContent||'')&&SEQ.key.D.rows[0].mount==='Rooftop combo'));
  await page.locator('.spi-gc .gc-b button',{hasText:'Accept'}).click();await w(500);
  ok('accepted: rows from Shot Plot, power kept where it can be',await ev(()=>SEQ.key.D.rows[0].dim==='50% · 5600K'&&SEQ.key.D.rows[0].mount==='C-stand'));
  // picking a diagram never changes rows
  const before=await ev(()=>JSON.stringify(SEQ.key.D.rows));await ev(()=>GroveSPD.attach('lid','D','plan1','u7'));await w(400);
  ok('picking a diagram never changes fixture rows',await ev(b=>JSON.stringify(SEQ.key.D.rows)===b&&!!SEQ.key.D.img,before));
  // setup removed in Shot Plot: always waits
  await ev(()=>{const c=PLAN.scenes.find(c=>c.num==='7');c.setups=c.setups.filter(s=>s.id!=='u7w');PUT()});await w(800);
  ok('removed setup waits',await ev(()=>/SETUP REMOVED/.test((document.querySelector('.spi-gc')||{}).textContent||'')&&!!SEQ.key.E));
  await shot('spi5-removed');
  await page.locator('.spi-gc .gc-b button',{hasText:'Accept'}).click();await w(500);
  ok('accepted: E out, 7C off',await ev(()=>!SEQ.key.E&&Object.values(SEQ.shots).find(x=>x.sc==='7'&&x.sh==='C').light===''&&!document.querySelector('.spi-gc')));
  // the panel: Shot Plot section, Unlink
  await ev(()=>lpOpen('D'));await w(400);ok('panel names the setup',await ev(()=>/Sc 7 · Setup 1/.test(document.querySelector('#pp .spi-src').textContent)));
  await ev(()=>lpOpen('D'));await w(300);ok('panel again: one section',await ev(()=>document.querySelectorAll('#pp .spi-src').length===1));
  await shot('spi6-panel');
  // the list again (live): linked rows, bring Sc 22 in? (disabled), unlink D from here
  for(let i=0;i<2;i++){await page.locator('.sqbar button',{hasText:'Shot Plot Setups'}).click();await w(400);ok('live list opens '+(i+1),await ev(()=>/Linked/.test(document.querySelector('.spi').textContent)));await page.locator('.spi .btn',{hasText:'Cancel'}).click();await w(300)}
  await page.locator('#pp .spi-src button',{hasText:'Unlink'}).click();await w(400);
  ok('unlinked: D stays, no link',await ev(()=>SEQ.key.D&&!SEQ.key.D.sp&&!document.querySelector('#pp .spi-src')));
  await ev(()=>{su('u7').lt=[];PUT()});await w(600);ok('unlinked D no longer updates',await ev(()=>SEQ.key.D.rows.length===2));
  // bring D back in from the list
  await page.locator('.sqbar button',{hasText:'Shot Plot Setups'}).click();await w(400);
  const r7=page.locator('.spi-t tbody tr',{hasText:'Sc 7 · Setup 1'});ok('left-out setup listed unticked',await r7.locator('input').isChecked()===false);
  await r7.locator('input').click();await w(200);await r7.locator('select.btn').selectOption('D');await w(200);await page.locator('.spi .btn.or').click();await w(800);
  ok('relinked to D',await ev(()=>SEQ.key.D.sp&&SEQ.key.D.sp.su==='u7'));
  // leave the tool and come back, refresh
  await ev(()=>GroveShell.tool('board','Schedule'));await w(1200);await ev(()=>GroveShell.tool('seq','Lighting Plan'));await w(1500);
  ok('re-entered: Shot Plot setups still there',await ev(()=>/Shot Plot Setups/.test(document.querySelector('.sqbar').textContent)));
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&typeof SEQ!=='undefined'&&SEQ.key,null,{timeout:60000});await w(4000);
  if(await ev(()=>page!=='Lighting Plan')){await ev(()=>GroveShell.tool('seq','Lighting Plan'));await w(1500)}
  ok('after refresh: links kept',await ev(()=>SEQ.spl&&SEQ.spl.plan1&&SEQ.key.A.sp&&SEQ.key.F.sp&&SEQ.key.D.sp));
  ok('after refresh: nothing re-applied or waiting',await ev(()=>GroveSPI.sync()===false&&!document.querySelector('.spi-gc')));
  await shot('spi7-refresh');
  // unlink the plan in Settings: everything stays, nothing updates
  await ev(async()=>{const h=GroveBoard.handle();const st=Object.assign({},h.doc.settings,{sp:[]});h.doc.settings=st;await h.update({settings:st});render()});await w(600);
  ok('plan unlinked: Light IDs kept, links gone',await ev(()=>SEQ.key.A&&SEQ.key.D&&!SEQ.key.A.sp&&!(SEQ.spl||{}).plan1&&!/Shot Plot/.test(document.querySelector('.sqbar').textContent)));
}
