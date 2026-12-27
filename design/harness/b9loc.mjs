// Stage B (9), Dec 27: Locking a place, the Schedule's cards, the Fix List, images; Casting's first click; forms. STEPS=./b9loc.mjs CLOCK=12 node jb.mjs out
import fs from 'fs';
export default async(page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a),W=+(process.env.W||1440);
 const T=(n,c,x)=>{ok(n,c);if(!c)console.log('    ',JSON.stringify(x))};const tool=async(a,p,ms)=>{await ev(([a,p])=>GroveShell.tool(a,p||undefined),[a,p]);await w(ms||1200)};
 await tool('loc','Scouting',2000);await page.mouse.click(5,300);
 // a place the sets sit on, not locked, only used by one set
 const o=await ev(()=>{const k=Object.keys(S).find(k=>S[k].set&&S[k].loc&&!S[k].cut);const set='TEST ROOM';const d=+dayOf(dayBoard(),k)||1;const ks=Object.keys(S).filter(x=>dayOf(dayBoard(),x)).slice(0,3);const was=ks.map(x=>[x,S[x].set,S[x].loc]);ks.forEach(x=>{S[x].set=set;S[x].loc='Old Barn'});LOCS['Old Barn']={stage:'Scouting',address:'9 Typed Rd, Warwick, NY',notes:'Typed note',bath:''};
   const h=GroveBoard.handle();const id='scand~t9';const rep=GroveScout.newRep();for(const g in rep)for(const l of rep[g]){if(l.l==='Bathrooms')l.n='Scout bath';if(l.l==='House rules')l.n='No shoes'}rep.space[1]={id:'spx',l:'Floor creaks',s:'p',n:'Floor creaks loudly',ph:[]};
   h.put(id,{t:'scand',ar:'loc',w:['loc'],d:{name:'New Barn',stage:'Scouting',address:'1 Scout Rd, Warwick, NY',owner:'Ann Owner',sets:[set],free:{[d]:'n'},rep,pwr:[],ph:[]}});saveSoon();render();return {id,ks,was,d,iso:DAYS[d].iso}});await w(5000);await ev(()=>GroveBoard.handle().undoStep&&GroveBoard.handle().undoStep());
 await ev(id=>GroveScout.lock(id),o.id);await w(500);
 const tick=()=>ev(()=>Object.fromEntries([...document.querySelectorAll('#mdl .scLF')].map(x=>[x.value,x.checked])));const t1=await tick();T('PL26 only what the location lacks is ticked',!t1.address&&t1.contact&&t1.bath&&t1.notes,t1);
 await page.locator('#scLN').selectOption('New Barn');await w(200);const t2=await tick();T('PL26 a new name for the same place: its typed facts still win',!t2.address&&t2.bath,t2);await page.locator('#scLN').selectOption('Old Barn');await w(200);await page.locator('#scLN').selectOption('New Barn');await shot('lock');
 await ev(id=>GroveScout.lockGo(id),o.id);await w(900);
 const a=await ev(o=>({L:LOCS['New Barn'],old:!!LOCS['Old Barn'],at:o.ks.map(k=>S[k].loc),q:((GroveBoard.handle().get('locq')||{}).d||{}).q||[]}),o);
 T('PL34 the location takes the scouted name',!a.old&&a.at.every(x=>x==='New Barn')&&!a.q.some(x=>x.to==='New Barn'),a);T('PL26 typed facts stay, notes are added to',a.L.address==='9 Typed Rd, Warwick, NY'&&/Typed note/.test(a.L.notes)&&/No shoes/.test(a.L.notes)&&a.L.bath==='Scout bath',a.L);
 T('PL32 the scout’s no is on the Schedule',(a.L.av||[]).some(x=>x.kind==='out'&&x.from===o.iso)&&await ev(o=>!!avOn(LOCS['New Barn'].av,o.iso),o),a.L.av);
 await ev(()=>GroveKeys.undo());await w(800);T('Undo: the old name and stage back',await ev(()=>!!LOCS['Old Barn']&&!LOCS['New Barn']),await ev(()=>Object.keys(LOCS)));
 await ev(()=>GroveKeys.redo&&GroveKeys.redo());await w(800);
 if(await ev(()=>!LOCS['New Barn'])){await ev(id=>GroveScout.lock(id),o.id);await w(400);await page.locator('#scLN').selectOption('New Barn');await ev(id=>GroveScout.lockGo(id),o.id);await w(800)}
 await ev(id=>GroveScout.stage(id,'Scouting'),o.id);await w(500);T('PL32 unlocked: the day is free again',await ev(()=>!(LOCS['New Barn'].av||[]).length));
 // lock to another place: one card for the Schedule
 await ev(o=>{LOCS['Third Place']={stage:'Scouting'};S[o.ks[0]].loc='Third Place';S[o.ks[1]].loc='Third Place';S[o.ks[2]].loc='Third Place';const x=Object.keys(S).find(k=>!o.ks.includes(k));o.x=x;S[x].loc='Third Place';saveSoon()},o);await w(300);await ev(id=>GroveScout.lock(id),o.id);await w(400);await page.locator('#scLN').selectOption('New Barn');await ev(id=>GroveScout.lockGo(id),o.id);await w(800);
 T('PL34 another scene uses the old place: it stays',await ev(()=>!!LOCS['Third Place']));
 await tool('sched','Schedule',1800);const cards=page.locator('#gpWait .gch, #gpWait > *');T('PL36 one card for the scenes that move together',await page.locator('#gpWait button:has-text("Accept")').count()===1,await page.locator('#gpWait').innerText().catch(()=>''));await shot('card');
 await page.locator('#gpWait button:has-text("Accept")').first().click();await w(800);T('PL36 Accept moves them all',await ev(o=>o.ks.every(k=>S[k].loc==='New Barn'),o)&&await page.locator('#gpWait').count()===0);
 await ev(()=>GroveKeys.undo());await w(800);T('PL36 Undo puts them all back',await ev(o=>o.ks.every(k=>S[k].loc==='Third Place'),o)&&await page.locator('#gpWait button:has-text("Accept")').count()===1);
 // PL37
 const f=await ev(id=>{const h=GroveBoard.handle();h.put('tscout~t9',{t:'tscout',ar:'loc',w:['loc'],d:{loc:'New Barn',date:'',notes:[{id:'n1',dept:'Camera',n:'floor creaks loudly.',fix:true,done:false}]}});const F=GroveScout._fixes?GroveScout._fixes():null;return {due:GroveScout.fixDue()}},o.id);
 await tool('loc','Scouting');await ev(()=>{GroveScout.view?GroveScout.view('Fix List'):0});await w(800);const rows=page.locator('tr',{hasText:/floor creaks/i});T('PL37 one fix, not two',await rows.count()===1,await rows.count());await shot('fixes');
 if(await rows.count()){await rows.first().locator('input[type=checkbox]').click();await w(600);T('PL37 done on both',await ev(id=>{const h=GroveBoard.handle();return h.get('tscout~t9').d.notes[0].done&&h.get(id).d.rep.space[1].fd&&GroveScout.fixDue()<9999},o.id)&&await ev(d=>GroveScout.fixDue()===d-1,f.due))}
 // PL33
 fs.writeFileSync('/tmp/p.png',Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mNk+M9Qz0AEYBxVSF+FAAhKDveksOjmAAAAAElFTkSuQmCC','base64'));
 await tool('sched','Elements',1800);for(const [t,set] of [['loc',"elCat='Locations';locSel='New Barn'"],['el',"locSel=null;elSel=Object.keys(EL)[0];elCat=EL[elSel].cat"],['cast',"elSel=null;castSel=Object.keys(CAST)[0];elCat='Cast'"]]){await ev(s=>{eval(s);render()},set);await w(700);const b=page.locator('.sec:has(h3:text-is("Images")) button',{hasText:/^Upload$/}).first();T('PL33 '+t+' has Upload',await b.count()===1);if(!await b.count())continue;
  const [ch]=await Promise.all([page.waitForEvent('filechooser'),b.click()]);await ch.setFiles('/tmp/p.png');await w(1500);T('PL33 '+t+' keeps the picture',await page.locator('.uppg img[src]').count()===1&&await ev(t=>{const x=t==='loc'?LOCS['New Barn']:t==='el'?EL[elSel]:CAST[castSel];return (x.ims||[]).length===1},t));await shot('img-'+t);
  await page.locator('.uppg .pic').first().click();await w(400);/* an element's panel makes the Schedule wider than a phone (GS66), so the button is pressed directly there */const press=async t=>{const r=page.locator('#mdl button',{hasText:t});W<700?await r.evaluate(b=>b.click()):await r.click()};await press('Remove');await press('Confirm remove');await w(600);T('PL33 '+t+' removes it',await page.locator('.uppg').count()===0)}
 // PL44: Casting, a candidate open, then Sessions with a real mouse
 await tool('people','Casting',1500);for(let i=0;i<4;i++){await ev(()=>{GroveCast.view('Candidates');const c=GroveBoard.handle().all('cand').find(r=>!r.d.bg);GroveCast.pick(c.id,encodeURIComponent(c.d.roles[0]))});await w(600);
  if(W<700){continue}const box=page.locator('#pp input:visible').first();if(i%2){await box.click();await page.keyboard.press('End');await page.keyboard.type('x')}
  await page.locator('.cl-seg button,.gp-seg button',{hasText:/^Sessions/}).first().click();await w(500);T('PL44 the first click opens Sessions '+(i+1)+(i%2?' with a box being typed in':''),await ev(()=>GroveCast.state().view==='Sessions'))}
 T('no page errors',!errs.length,errs.slice(0,3))};
