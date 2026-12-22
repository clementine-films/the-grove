// Elements › an element › Linked Elements: pick from what exists, ask before creating, links follow a rename / merge / delete.
export default async function(page,ok,shot){const w=ms=>page.waitForTimeout(ms),ev=(f,x)=>page.evaluate(f,x),L=s=>page.locator(s);const B=!!process.env.BLANK;
 if(B){const id=await ev(()=>GroveData.create({title:'Blank Links',start:'pre'}));await ev(id=>GroveShell.open(id),id);await w(5000)}
 await ev(()=>GroveShell.tool('sched'));await w(1500);await ev(()=>{go('Elements')});await w(700);
 if(B)await ev(()=>{elFind('Props','Frog',true);elFind('Props','Lily pad',true);render()});
 const id=await ev(()=>{const e=Object.values(EL).find(x=>elScenes(x.id).length)||Object.values(EL)[0];elCat=e.cat;elSel=e.id;render();return e.id});await w(600);
 const links=()=>ev(id=>EL[id].links.map(l=>l.name+'/'+l.cat),id),n0=await ev(()=>Object.keys(EL).length),cnt=()=>ev(()=>Object.keys(EL).length);const N=L('#lkN'),O=L('#lkL [role=option]');
 const l0=(await links()).length;
 await N.scrollIntoViewIfNeeded();await N.click();await w(200);ok('click shows the elements there are ('+await O.count()+')',await O.count()===n0-1-l0);await shot('l1-list');
 const pos=()=>ev(()=>{const p=document.getElementById('panel');return [scrollY,p?p.scrollTop:0]});
 const first=await O.first().locator('b').textContent();const y0=await pos();await O.first().click();await w(500);const y1=await pos();ok('mouse: picks '+first,(await links()).some(x=>x.startsWith(first+'/')));ok('page stays put '+y0+' '+y1,Math.abs(y0[0]-y1[0])<90&&Math.abs(y0[1]-y1[1])<90);ok('nothing new was made',await cnt()===n0);
 ok('its scenes have it too',await ev(id=>{const l=EL[id].links.at(-1),x=elFind(l.cat,l.name);return elScenes(id).every(s=>S[s].els.includes(x.id))},id));
 await N.click();await N.fill(first);await w(200);ok('already linked says so',/Already Linked/.test(await L('#lkL').textContent())&&await O.count()===0);await N.press('Enter');await w(200);ok('and Enter does nothing',(await links()).length===l0+1&&await cnt()===n0);
 for(let k=0;k<2;k++){await N.fill('');await N.fill('Zebra Rug '+k);await w(200);ok('new name offers Create #'+k,await O.count()===1&&/Create “Zebra Rug/.test(await O.first().textContent()));await N.press('Enter');await w(400);ok('asks first, nothing made yet #'+k,await L('.lknew').count()===1&&await cnt()===n0+k);if(!k)await shot('l2-ask');
  await L('#lkNo').click();await w(300);ok('Cancel makes nothing, keeps the words #'+k,await cnt()===n0+k&&await N.inputValue()==='Zebra Rug '+k);await N.click();await w(200);await O.last().click();await w(400);await L('#lkC').selectOption('Set dressing');await L('#lkGo').click();await w(500);ok('created in its department and linked #'+k,(await links()).includes('Zebra Rug '+k+'/Set dressing')&&await cnt()===n0+k+1)}
 await N.press('Escape').catch(()=>0);
 // keys: down, up, Escape, Enter
 await N.click();await w(150);const c=await O.count();if(c>1){await page.keyboard.press('ArrowDown');await w(100);ok('arrow moves',await O.nth(1).getAttribute('aria-selected')==='true');await page.keyboard.press('ArrowUp');await w(100);ok('and back',await O.first().getAttribute('aria-selected')==='true')}
 await page.keyboard.press('Escape');await w(150);ok('Escape closes the list, panel stays',await L('#lkL').isHidden()&&await N.count()===1);
 // unticked: linked, scenes left alone
 const other=await ev(()=>{const e=elFind('Vehicles','Canoe',true);render();return e.id});await L('#lkR').uncheck();await N.fill('cano');await w(200);await N.press('Enter');await w(400);ok('unticked: scenes left alone, tick stays off',(await links()).includes('Canoe/Vehicles')&&await ev(i=>elScenes(i).length===0,other)&&!await L('#lkR').isChecked());
 await ev(i=>elRename(i,'Red canoe'),other);ok('rename follows',(await links()).includes('Red canoe/Vehicles'));
 const m=await ev(()=>{const e=elFind('Vehicles','Red canoe old',true);return e.id});await ev(([a,b])=>elMerge(a,b),[other,m]);ok('merge keeps one link',(await links()).filter(x=>/canoe/.test(x)).length===1);
 await ev(()=>delEl(elFind('Set dressing','Zebra Rug 1').id));await ev(i=>{elSel=i;render()},id);await w(300);ok('delete clears the link',!(await links()).includes('Zebra Rug 1/Set dressing'));
 await L('.sec:has(h3:text-is("Linked Elements")) .chip button').first().click();await w(300);ok('✕ unlinks',!(await links()).some(x=>x.startsWith(first+'/')));
 await ev(()=>go('Scene Data'));await w(500);await ev(i=>{go('Elements');elSel=i;render()},id);await w(500);await N.click();await w(200);ok('leave and come back: list opens',await O.count()>0);ok('no sideways scroll',await ev(()=>document.documentElement.scrollWidth<=innerWidth+1));
 const before=await links();await w(1500);await page.reload();await w(6000);ok('after a refresh',JSON.stringify(await links())===JSON.stringify(before));
}
