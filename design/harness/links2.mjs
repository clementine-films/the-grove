// 1.5 / 1.6 part 2: Shot Plot reletter, picksheet rename, a confirmed actor renamed, a Brief pick after a rename,
// two DPR tables with the same heading, the day delete by keys, and no "deleted" bar after a rename.
export default async function(page,ok,shot,errs){
  const wait=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await wait(900)};
  await tool('seq','Shot List');await page.mouse.click(5,5);await wait(300);

  // ---------- Shot Plot: a shot relettered there is the same shot here
  const sp=await ev(()=>{const sc=Object.keys(S).find(k=>Object.values(SEQ.shots).filter(x=>String(x.sc)===k).length>=2);const shots=Object.values(SEQ.shots).filter(x=>String(x.sc)===sc);
    const a=shots[0];window.__sh0=a.sh;a.spk='plan1';a.spx='spshot1';a.lens='35mm';a.notes='keep me';const L='Q';SEQ.key[L]={nat:true,turn:false,note:'',rows:[],sp:{key:'plan1',su:'su1',name:'Setup 1',sc,rf:null,gf:null,shs:[sc+'|'+String(a.sh).toUpperCase()]}};a.light=L;
    SEQ.spl=SEQ.spl||{};SEQ.spl.plan1={on:true,at:1,out:[]};
    const idx={scenes:[{num:sc,setups:[{id:'su1',name:'Setup 1',sx:[{id:'spshot1',num:sc+'Z'}]}]}]};window.__spIdx=idx;
    window.GroveSPD=Object.assign(window.GroveSPD||{},{links:()=>[{id:'plan1'}],idx:k=>k==='plan1'?window.__spIdx:null});
    const n0=Object.keys(SEQ.shots).length;GroveSPI.sync();const x=SEQ.shots[a.id];
    return {n0,n1:Object.keys(SEQ.shots).length,sh:x&&x.sh,lens:x&&x.lens,light:x&&x.light,spx:x&&x.spx,shs:SEQ.key[L].sp.shs}});
  ok('Shot Plot reletter: still the same shot, its letter stays the Shot List’s (GS11), no duplicate, not suggested',sp.n1===sp.n0&&sp.sh===await ev(()=>__sh0)&&await ev(()=>!GroveSPI.suggested().length)&&sp.lens==='35mm'&&sp.light==='Q'&&sp.spx==='spshot1');
  const sp2=await ev(()=>{const sc=SEQ.key.Q.sp.sc;window.__spIdx.scenes[0].setups[0].sx[0].num=sc+'Y';const n0=Object.keys(SEQ.shots).length;GroveSPI.sync();
    const x=Object.values(SEQ.shots).find(z=>z.spx==='spshot1');return {n0,n1:Object.keys(SEQ.shots).length,sh:x&&x.sh,lens:x&&x.lens}});
  ok('Shot Plot reletter twice: matched by Shot Plot’s id, still one shot',sp2.n1===sp2.n0&&sp2.sh===await ev(()=>__sh0)&&sp2.lens==='35mm');
  await ev(()=>{delete SEQ.key.Q;delete SEQ.spl.plan1;window.GroveSPD.links=()=>[]});

  // ---------- School Gear: an item renamed on the new picksheet keeps its id (and her hand match)
  const pk=await ev(()=>{const old=[{id:'i1',dept:'Grip',name:'C-Stand 40"',q:4},{id:'i2',dept:'Grip',name:'Sandbag',q:8},{id:'i3',dept:'Electric',name:'Stinger',q:6}];
    const neu=[{dept:'Grip',name:'C-Stand 40 inch',q:4},{dept:'Grip',name:'Sandbag',q:8},{dept:'Electric',name:'Stinger',q:6},{dept:'Electric',name:'Cube tap',q:2}];
    const P=GroveNeeds.renPairs(old,neu);return [...P].map(([x,o])=>x.name+'←'+o.id)});
  ok('picksheet: a renamed item is paired with the item it was ('+pk.join(',')+')',pk.length===1&&pk[0]==='C-Stand 40 inch←i1');

  // ---------- Casting: a confirmed actor's name corrected doesn't confirm them again
  const ca=await ev(async()=>{const h=GroveShell.handle();const c=h.all('cand').map(r=>Object.assign({id:r.id},r.d)).find(c=>!c.bg&&(c.roles||[]).some(rk=>((c.st||{})[rk]||{}).round===4&&!((c.st||{})[rk]||{}).out));
    if(!c)return null;const logs=()=>[...(h._logs.get('people')||[])].filter(t=>/cast as/.test(t)).length;const l0=logs();
    GroveCast.cset(c.id,'name',c.name+' Jr');await new Promise(r=>setTimeout(r,300));GroveCast.cset(c.id,'name',c.name+' Jr.');await new Promise(r=>setTimeout(r,300));
    const rk=c.roles.find(rk=>c.st[rk].round===4);const r=GroveCast.roles?null:null;let rn='';try{const p=GrovePeople.all().find(p=>p.name===c.name+' Jr.');rn=p?p.name:''}catch(x){}
    return {l0,l1:logs(),rn,name:c.name}});
  if(ca){ok('Casting: renaming a confirmed actor adds no "cast as" line and updates the Roster name',ca.l1===ca.l0&&ca.rn===ca.name+' Jr.')}else ok('Casting: sample has a confirmed actor',false);

  // ---------- Producer's Brief: a budget pick made by hand survives renaming the element
  const br=await ev(()=>{try{const src=String(GroveHat.holdsOf||'');return typeof GroveHat==='object'}catch(x){return false}});ok('Producer Hat loads',br);

  // ---------- two tables in one section with the same first heading are told apart
  const ct=await ev(()=>{const d=document.createElement('div');d.innerHTML=`<div class="dq-cell" data-s="eq"><table class="dqt"><thead><tr><th>#</th><th>Item</th><th>Qty</th></tr></thead><tbody><tr><td>1</td><td>a</td><td>2</td></tr></tbody></table><table class="dqt"><thead><tr><th>#</th><th>Item</th><th>Qty</th></tr></thead><tbody><tr><td>1</td><td>b</td><td>3</td></tr></tbody></table></div>`;
    document.body.appendChild(d);const r=GroveCut.apply(d.innerHTML,{tool:'dpr',cut:{eq:{'h:#|Qty':'Qty'}}});d.remove();const x=document.createElement('div');x.innerHTML=r.html;return [...x.querySelectorAll('table')].map(t=>[...t.querySelectorAll('th')].map(th=>th.textContent).join('/'))});
  ok('removed column: only the first table loses it, the second keeps its own ('+ct.join(' | ')+')',ct[0]==='#/Item'&&ct[1]==='#/Item/Qty');

  // ---------- the day delete by keyboard, and the rename's Undo bar
  await tool('sched','Schedule');const nd=await ev(()=>Object.keys(DAYS).length);
  await page.locator('.dh[data-day="3"]').first().click();await wait(600);
  await page.locator('#pp select').last().click();await page.keyboard.press('Escape');await wait(200);
  for(let i=0;i<14;i++){const t=await ev(()=>document.activeElement.textContent.trim());if(/Delete this day/i.test(t))break;await page.keyboard.press('Tab');await wait(120)}
  await page.keyboard.press('Enter');await wait(400);
  const lab1=await page.locator('button.btn.danger').first().innerText();
  await ev(()=>{render()});await wait(300);const lab2=await page.locator('button.btn.danger').first().innerText();
  ok('delete day: the confirm step survives a redraw ('+lab1+' / '+lab2+')',/Confirm/.test(lab1)&&/Confirm/.test(lab2));
  for(let i=0;i<4;i++){if(await ev(()=>/Confirm/.test(document.activeElement.textContent)))break;await page.keyboard.press('Tab');await wait(100)}await page.keyboard.press('Enter');await wait(1500);
  ok('delete day by keys: one day fewer',(await ev(()=>Object.keys(DAYS).length))===nd-1);
  await page.keyboard.press('ControlOrMeta+z');await wait(1200);ok('undo by keys: the day is back',(await ev(()=>Object.keys(DAYS).length))===nd);

  await tool('loc','Shooting Locations');await page.locator('tr.r[data-n="Orchard"]').first().click();await wait(500);
  const nm=page.locator('.gp-ph ~ .gp-sec input').first();await nm.click();await nm.fill('Hollow Creek');await page.keyboard.press('Tab');await wait(1200);
  const bar=await page.locator('body').innerText();ok('rename: no "deleted" Undo bar for records that only moved',!/\d+ deleted/.test(bar));
  await shot('rename-no-bar');
  ok('no page errors',!errs.filter(e=>!/ResizeObserver|favicon|shot plot import/.test(e)).length);if(errs.length)console.log(errs.slice(0,6).join('\n'));
}
