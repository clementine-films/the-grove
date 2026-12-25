// Step 2 · Financing Plan: fees → Net received, rounds, crowdfund rewards → Budget Incoming, backers → Credits,
// pitch packet print; Budget: payment schedules (In parts) → Cash Flow.
export default async function(page,ok,shot,errs){
  const OK=(c,l)=>ok(l,c);const W=ms=>page.waitForTimeout(ms);
  const bbf=()=>page.evaluate(()=>JSON.parse(JSON.stringify(GroveShell.handle().sens('bbf')||{})));
  await page.evaluate(()=>GroveShell.tool('fin'));await W(3000);
  OK(await page.isVisible('.bb-seg button:text-is("Sources")')&&await page.isVisible('.bb-seg button:text-is("Rounds")')&&await page.isVisible('.bb-seg button:text-is("Print")'),'three financing views');
  // add two sources
  for(let k=0;k<2;k++){await page.click('button:text-is("+ Source")');await W(700)}
  let f=await bbf();const ids=f.src.slice(-2).map(s=>s.id);OK(ids.length===2,'two sources');
  const setv=async(sel,v)=>{await page.fill(sel,v);await page.press(sel,'Tab');await W(600)};
  await setv(`[data-k="fs.${ids[0]}.name"]`,'Seed&Spark campaign');
  await page.selectOption(`tr:has([data-k="fs.${ids[0]}.name"]) select[aria-label=Type]`,'CROWDFUND');await W(600);
  await setv(`[data-k="fs.${ids[0]}.pledged"]`,'4200');
  await setv(`[data-k="fs.${ids[1]}.name"]`,'Finishing grant');await setv(`[data-k="fs.${ids[1]}.pledged"]`,'1500');
  await page.selectOption(`tr:has([data-k="fs.${ids[1]}.name"]) select[aria-label=Round]`,'Finish');await W(600);
  // fees: open, close, open again
  const fb=`button[aria-label="Fees for Seed&Spark campaign"]`;
  for(let k=0;k<3;k++){await page.click(fb);await W(500)}
  OK(await page.isVisible(`[data-k="fs.${ids[0]}.pf"]`),'fee fields open after 3 clicks');
  await setv(`[data-k="fs.${ids[0]}.pf"]`,'5');await setv(`[data-k="fs.${ids[0]}.sf"]`,'2');await setv(`[data-k="fs.${ids[0]}.cf"]`,'3');
  f=await bbf();const s0=f.src.find(s=>s.id===ids[0]);OK(s0.pf===5&&s0.sf===2&&s0.cf===3,'fees saved');
  const net=await page.evaluate(id=>GroveBBCash.finFacts().S.find(s=>s.id===id).net,ids[0]);OK(net===3780,'net received 4200 − 10% = 3780: '+net);
  OK(await page.isVisible('text=Net received'),'Net received stat/column');
  await shot('m1-sources');
  // rewards
  for(let k=0;k<2;k++){await page.click('button:text-is("+ Tier")');await W(600)}
  f=await bbf();const tiers=f.rw.map(t=>t.id);OK(tiers.length===2,'two tiers');
  const tset=async(i,lab,v)=>{const sel=`tr:has(input[aria-label="Tier"]) >> nth=${i}`;const inp=page.locator(sel).locator(`input[aria-label="${lab}"]`);await inp.fill(v);await inp.press('Tab');await W(500)};
  await tset(0,'Tier','Postcard');await tset(0,'Backers','30');await tset(0,'Cost each','2');await tset(0,'Shipping each','1');
  await tset(1,'Tier','Poster');await tset(1,'Backers','10');await tset(1,'Cost each','12');await tset(1,'Shipping each','6');
  f=await bbf();OK(f.rw[0].tier==='Postcard'&&f.rw[0].n===30&&f.rw[1].cost===12,'tiers saved');
  OK(await page.isVisible('text=Total reward cost'),'reward total');
  OK(await page.evaluate(()=>GroveBBCash.rwInc())===0,'nothing sent until a tier has an account');
  for(let i=0;i<2;i++){await page.locator('select[aria-label=Account]').nth(i).selectOption('6322');await W(700)}
  const inc=await page.evaluate(()=>GroveBBCash.rwInc());OK(inc===2,'two lines waiting in Budget Incoming: '+inc);
  OK(await page.evaluate(()=>GroveBBSetup.incoming())>=2,'Incoming badge counts them');
  // accept one, deny one in Incoming
  await page.evaluate(()=>GroveBB.tab('Incoming'));await W(1200);
  OK(await page.isVisible('td:has-text("Crowdfund rewards · Postcard")'),'reward line in Incoming');await shot('m2-incoming');
  await page.click('tr:has-text("Crowdfund rewards · Postcard") button:text-is("Accept")');await W(1200);
  OK(await page.evaluate(()=>{const L=GroveBB.LN();return (L.A['6322']||[]).some(r=>r.d==='Crowdfund rewards · Postcard'&&r.r===90)}),'accepted into Publicity · 6322 at $90');
  await page.click('tr:has-text("Crowdfund rewards · Poster") button:text-is("Deny")');await W(900);
  OK(await page.evaluate(()=>GroveBBCash.rwInc())===0,'nothing left waiting');
  // change the tier cost: it comes back to Incoming once
  await page.evaluate(()=>GroveShell.tool('fin'));await W(1500);await tset(0,'Backers','40');
  OK(await page.evaluate(()=>GroveBBCash.rwInc())===1,'changed tier waits again');
  // backers
  await page.fill('input[aria-label="Thanks wording"]','With gratitude to our Seed&Spark backers');await page.press('input[aria-label="Thanks wording"]','Tab');await W(500);
  await page.fill('textarea[aria-label="Backer names"]','A. Moreno, 25\nB. Chen, 100\nthe Okafor family');await page.press('textarea[aria-label="Backer names"]','Tab');await W(600);
  let K=await page.evaluate(()=>GroveBBCash.backers());OK(K.on.length===3,'three backers');
  await page.check('text=Only credit backers from a minimum pledge');await W(600);await page.fill('input[aria-label="Minimum pledge"]','50');await page.press('input[aria-label="Minimum pledge"]','Tab');await W(600);
  K=await page.evaluate(()=>GroveBBCash.backers());OK(K.on.length===2&&!K.on.some(b=>b.n==='A. Moreno'),'minimum leaves out the $25 backer: '+K.on.map(b=>b.n));
  await page.uncheck('text=Only credit backers from a minimum pledge');await W(600);K=await page.evaluate(()=>GroveBBCash.backers());OK(K.on.length===3,'minimum off: everyone');
  await shot('m3-rewards');
  // Credits promised
  await page.evaluate(()=>GroveShell.tool('credits','Promised'));await W(2500);
  const prom=await page.evaluate(()=>document.body.innerText.includes('Financing Plan · Backers'));OK(prom,'Credits lists the backers under Promised');
  // Rounds
  await page.evaluate(()=>GroveShell.tool('fin'));await W(1500);
  for(let k=0;k<2;k++){await page.click('.bb-seg button:text-is("Rounds")');await W(800)}
  OK(await page.isVisible('h2:text-is("Shoot")')&&await page.isVisible('h2:text-is("Finish")'),'two rounds');
  OK(await page.isVisible('.bb-card:has(h2:text-is("Finish")) td:has-text("Finishing grant")'),'finishing grant in Finish');
  await shot('m4-rounds');
  // Print · pitch packet
  await page.click('.bb-seg button:text-is("Print")');await W(2500);
  OK(await page.isVisible('h2:text-is("Pitch packet")'),'pitch packet');
  const pages0=await page.evaluate(()=>document.querySelectorAll('#bbPP .pgx').length);OK(pages0>=8,'preview pages: '+pages0);
  await page.fill('textarea[aria-label="Cover letter"]','We are writing to invite you into Orchard Hours.');await page.press('textarea[aria-label="Cover letter"]','Tab');await W(800);
  await page.fill('input[aria-label="Prepared for"]','Dana Whitlock');await page.press('input[aria-label="Prepared for"]','Tab');await W(800);
  OK(await page.isVisible('textarea[aria-label="Paragraph for Dana Whitlock"]'),'per-recipient paragraph');
  await page.fill('textarea[aria-label="Paragraph for Dana Whitlock"]','Your grant made our last short possible.');await page.press('textarea[aria-label="Paragraph for Dana Whitlock"]','Tab');await W(1500);
  const txt=await page.evaluate(()=>document.getElementById('bbPP').innerText);OK(/Dear Dana Whitlock/.test(txt)&&/last short possible/.test(txt),'cover letter shows recipient and their paragraph');
  // turn a section off and on, move one up twice
  for(let k=0;k<2;k++){await page.click('label:has-text("Project history") input');await W(700)}
  f=await bbf();OK(f.pp.on.includes('hist'),'section toggled back on');
  await page.click('button[aria-label="Move Budget top sheet up"]');await W(500);await page.click('button[aria-label="Move Budget top sheet up"]');await W(500);
  f=await bbf();OK(f.pp.order.indexOf('bud')===3,'moved up twice: '+f.pp.order.join(','));
  const src=await page.evaluate(()=>GroveBBCash.ppSrc());OK(/_Pitch Packet_V1_\d{4}-\d\d-\d\d_DW$/.test(src.file),'file name '+src.file);
  OK(/Grand total/.test(src.h),'budget top sheet in the packet');
  await page.fill('input[aria-label="Version"]','2');await page.press('input[aria-label="Version"]','Tab');await W(600);
  OK((await page.evaluate(()=>GroveBBCash.ppSrc().file)).includes('_V2_'),'version 2 in the file name');
  await W(1500);await shot('m5-packet');
  // leave and come back
  await page.evaluate(()=>GroveShell.tool('budget'));await W(1200);await page.evaluate(()=>GroveShell.tool('fin'));await W(1500);
  OK(await page.isVisible('h2:text-is("Pitch packet")'),'stays on Print after leaving');
  await page.click('.bb-seg button:text-is("Sources")');await W(800);
  // ---------- payment schedule
  await page.evaluate(()=>{GroveShell.tool('budget');GroveBB.tab('Budget')});await W(2000);
  const line=await page.evaluate(()=>{const L=GroveBB.LN();for(const a in L.A)for(const r of L.A[a])if(r.k==='line'&&+a>=1100&&+a<2000)return {a,id:r.id};return null});
  OK(!!line,'a line above the line: '+JSON.stringify(line));
  await page.evaluate(a=>GroveBB.lvl('acct',a),line.a);await W(1200);
  const opened=await page.evaluate(id=>{const b=document.querySelector(`button[onclick="GroveBB.pop('row:${id}',event)"]`);if(!b)return false;b.click();return true},line.id);await W(600);
  OK(opened,'row popover');
  await page.selectOption('.bb-pop select[aria-label=Pays]','parts');await W(900);
  OK(await page.isVisible('text=+ Part'),'parts editor');
  await page.click('.bb-pop button[title="signing · first shoot day · picture lock · delivery"]');await W(800);
  let r=await page.evaluate(id=>{const L=GroveBB.LN();for(const a in L.A)for(const x of L.A[a])if(x.id===id)return x},line.id);
  OK(r.py==='parts'&&r.pp.length===4&&r.pp[1].p===60&&r.pp[2].at==='lock','20/60/10/10 preset');
  await page.fill('.bb-pop input[aria-label=Percent] >> nth=0','30');await page.press('.bb-pop input[aria-label=Percent] >> nth=0','Tab');await W(800);
  OK(await page.isVisible('text=not 100%'),'amber when parts add to 110%');
  OK(await page.isVisible('.bb-tag:has-text("PARTS 110%")'),'amber tag on the line');
  await page.click('.bb-pop button[title="signing · delivery"]');await W(800);
  r=await page.evaluate(id=>{const L=GroveBB.LN();for(const a in L.A)for(const x of L.A[a])if(x.id===id)return x},line.id);OK(r.pp.length===2&&r.pp[0].at==='sign'&&r.pp[1].at==='delivery','50/50 preset');
  await page.click('.bb-pop button:text-is("+ Part")');await W(600);await page.click('.bb-pop button[aria-label="Remove part"] >> nth=-1');await W(600);
  r=await page.evaluate(id=>{const L=GroveBB.LN();for(const a in L.A)for(const x of L.A[a])if(x.id===id)return x},line.id);OK(r.pp.length===2,'add then remove a part');
  await shot('m6-parts');
  // cash flow: half on the delivery day
  const cash=await page.evaluate(([a,id])=>{const P=GroveBBCash.plan();if(!P)return null;const X=GroveBB.calc();const amt=X.rows[id].t;const d=P.C.deliv[0];return {amt,onDel:(P.byAcct[a]||{})[d]||0}},[line.a,line.id]);
  OK(cash&&Math.abs(cash.onDel-cash.amt/2)<1,'half lands on the delivery day: '+JSON.stringify(cash));
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await W(4000);
  await page.evaluate(()=>GroveShell.tool('fin'));await W(2500);OK(await page.isVisible('text=Crowdfund rewards'),'after refresh');
}
