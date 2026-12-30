// Step 2 · Casting callbacks + Notified, location agreement terms, Rate Library quoted by / in writing → budget QUOTE mark
export default async function(page,ok,shot,errs){
  const OK=(c,l)=>ok(l,c);const W=ms=>page.waitForTimeout(ms);
  await page.evaluate(()=>GroveShell.tool('cast'));await W(2500);
  // first role with candidates
  const rk=await page.evaluate(()=>{for(const [id,r] of GroveShell.handle().records)if(r&&!r.x&&r.t==='cand'&&r.d&&!r.d.bg&&(r.d.roles||[]).length)return r.d.roles[0];return null});
  OK(!!rk,'a role with candidates: '+rk);
  await page.evaluate(rk=>{GroveCast._x.st.wall='List';GroveCast.openRole(encodeURIComponent(rk))},rk).catch(()=>{});await W(1200);
  OK(await page.isVisible('.cw-lt.hd span:text-is("Times Called Back")'),'Callbacks column');
  const C=await page.evaluate(rk=>{const o=[];for(const [id,r] of GroveShell.handle().records)if(r&&!r.x&&r.t==='cand'&&r.d&&(r.d.roles||[]).includes(rk))o.push({id,name:r.d.name});return o},rk);
  OK(C.length>=2,'two or more candidates: '+C.length);
  const cb=`input[aria-label="Times called back, ${C[0].name}"]`;
  for(const v of ['2','3']){await page.fill(cb,v);await page.press(cb,'Tab');await W(600)}
  const st=()=>page.evaluate(([id,rk])=>{const d=GroveShell.handle().get(id).d;return (d.st||{})[rk]||{}},[C[0].id,rk]);
  OK((await st()).cbn===3,'callback count typed twice');
  // confirm the first, then Notify the rest (click twice to confirm)
  await page.evaluate(([id,rk])=>GroveCast.round(id,rk,4),[C[0].id,rk]);await W(900);
  OK(await page.isVisible('button:text-is("Notify the Rest")'),'Notify the rest offered once cast');
  await page.click('button:text-is("Notify the Rest")');await W(300);await page.click('button:has-text("as Told?")');await W(900);
  const others=await page.evaluate(([ids,rk])=>ids.map(id=>((GroveShell.handle().get(id).d.st||{})[rk]||{})),[C.slice(1).map(c=>c.id),rk]);
  OK(others.every(s=>s.nt&&s.out),'everyone else notified: '+JSON.stringify(others.map(s=>[s.out,s.nt])));
  OK(!(await st()).nt,'the cast actor is not marked');
  OK(!(await page.isVisible('button:text-is("Notify the Rest")')),'button gone once everyone is told');
  await shot('s1-casting');
  // un-notify one from its panel, then mark again from the row
  await page.evaluate(([id,rk])=>GroveCast.notify(id,rk,0),[C[1].id,rk]);await W(500);
  if(!(await page.isVisible('button:text-is("Mark Notified")')))await page.click('.cw-pf button');await W(400);
  OK(await page.isVisible('button:text-is("Mark Notified")'),'row offers Mark notified');await page.click('button:text-is("Mark Notified")');await W(600);
  OK(!!(await page.evaluate(([id,rk])=>((GroveShell.handle().get(id).d.st||{})[rk]||{}).nt,[C[1].id,rk])),'marked again from the row');
  // ---------- location agreement terms
  await page.evaluate(()=>GroveShell.tool('clear','Releases'));await W(2000);
  const lid=await page.evaluate(()=>{const n=Object.keys(LOCS).find(k=>(LOCS[k]||{}).stage!=='Dropped');return 'clr~loc~'+encodeURIComponent(n).replace(/\./g,'%2E')});
  await page.evaluate(id=>GroveClear.rpick(id),lid);await W(900);
  OK(await page.isVisible('summary:text-is("Agreement terms")'),'agreement terms in the panel');
  for(let k=0;k<2;k++){await page.click('label:has-text("Reshoot rights") input');await W(500)}
  await page.click('label:has-text("Reshoot rights") input');await W(500);
  await page.fill('label:has-text("Reshoot window") input','30');await page.press('label:has-text("Reshoot window") input','Tab');await W(500);
  await page.click('label:has-text("Power included in fee") input');await W(500);
  await page.click('label:has-text("Owner is the signer") input');await W(500);
  OK(await page.isVisible('label:has-text("Relation to owner")'),'signer fields when owner is not the signer');
  await page.fill('label:has(span:text-is("Signer")) input','Ruth Okafor');await page.press('label:has(span:text-is("Signer")) input','Tab');await W(400);
  await page.fill('label:has-text("Relation to owner") input','Property manager');await page.press('label:has-text("Relation to owner") input','Tab');await W(600);
  const T=await page.evaluate(id=>GroveShell.handle().get(id).d.terms,lid);
  OK(T&&T.rs===true&&T.rw===30&&T.pw===true&&T.own===false&&T.sn==='Ruth Okafor'&&T.sr==='Property manager','terms saved: '+JSON.stringify(T));
  await shot('s2-locterms');
  // ---------- Rate Library: quoted by, in writing
  await page.evaluate(()=>{GroveShell.home?GroveShell.home():0});await W(300);
  await page.evaluate(()=>GroveHome.tab('rates'));await W(1500);
  await page.click('button:text-is("+ Add a rate")');await W(500);
  await page.fill('#rW','Camera package');await page.fill('#rA','350');await page.fill('#rQ','Dana at Hand Held');await page.click('button:text-is("Add")');await W(1500);
  OK(await page.isVisible('td:text-is("Dana at Hand Held")')&&await page.isVisible('text=Not yet'),'quoted by + not yet in writing');
  await page.click('tr.click:has-text("Dana at Hand Held")');await W(500);await page.check('#rC');await page.click('button:text-is("Save")');await W(1500);
  OK(!(await page.isVisible('text=Not yet')),'confirmed in writing');
  await shot('s3-rates');
}
