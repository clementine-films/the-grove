// Step 2 · 1 Placements (Dec 13). Every control twice, leave / re-enter, refresh. Cloud harness only (sample production).
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const click=async(sel,n)=>{for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw x;await w(500)}}await w(600)};
  const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool&&GroveShell.handle(),null,{timeout:40000});await w(4000)};
  const phone=page.viewportSize().width<700;
  const nav=()=>ev(()=>[...document.querySelectorAll('#side a,#side button,.side a,.snav a')].map(a=>a.textContent.trim()));
  const PL=id=>ev(i=>{const r=GroveBoard.handle().get(i);return r&&r.d&&r.d.pl},id);
  await ev(()=>GroveShell.tool('clear','Clearances'));await w(2500);
  ok('Placements page hidden before any placement',await ev(()=>!GroveClear.pageOn('Placements')));
  ok('not in the side menu',!(await nav()).includes('Placements'));
  const id=await ev(()=>GroveClear.cadd('Brands & Logos','Hudson Cider Co.'));await w(800);
  await ev(i=>GroveClear.cpick(i),id);await w(800);
  ok('Brands & Logos clearance panel offers Make it a placement',await ev(()=>!!document.querySelector('.clp button.cl-btn.o')&&/Make it a placement/.test(document.querySelector('.clp').textContent)));
  await click('.clp button:text-is("Make it a placement")');await w(800);
  const pg0=await ev(()=>page),nv0=await nav();console.log('page/nav',pg0,JSON.stringify(nv0));ok('now on Placements, side menu shows it',pg0==='Placements'&&nv0.includes('Placements'));
  ok('panel open on the new placement',await ev(()=>/Hudson Cider/.test(document.querySelector('.clp .nm')?.value||'')));
  ok('both book terms ON by default; script/cut terms off',await ev(()=>{const L=[...document.querySelectorAll('.pl-terms:not(.pl-sch) input')].map(i=>i.checked);return L.slice(0,5).join()==='true,true,false,false,false'}));
  const cps=()=>ev(()=>[...document.querySelectorAll('.pl-cp label span')].map(s=>s.textContent));
  ok('checkpoints: digital change + proof stills',JSON.stringify(await cps())===JSON.stringify(['Any digital change approved','Proof stills sent']));
  await shot('p01-new');
  // terms twice
  const T=n=>`.pl-terms label.pl-ck:has-text("${n}") input`;
  await click(T('Digital changes'));ok('untick digital → its checkpoint goes',!(await cps()).includes('Any digital change approved'));
  await click(T('Digital changes'));ok('tick again → back',(await cps()).includes('Any digital change approved'));
  await click(T('approves the script pages'));ok('script term → Script pages approved checkpoint',(await cps()).includes('Script pages approved'));
  await click(T('approves the script pages'));await click(T('approves the script pages'));ok('script term toggled twice more, still on',(await PL(id)).terms.scr===1);
  await click(T('publicize'));ok('publicity term can be unticked (no checkpoint either way)',(await PL(id)).terms.pub===0&&!(await cps()).some(x=>/ublic/.test(x)));
  await click(T('publicize'));
  // status
  const stp=n=>`.clp .steps button:text-is("${n}")`;
  await click(stp('In talks'));ok('In talks',(await PL(id)).st===3);
  ok('NYU production → CHECK NYU RULES flag',await ev(()=>/CHECK NYU RULES/.test(document.querySelector('#main').textContent)));
  await click('.pl-sch input');ok('ticking the school check clears the flag',(await PL(id)).sch===true&&await ev(()=>!/CHECK NYU RULES/.test(document.querySelector('#main').textContent)));
  await click(stp('Signed'));ok('Signed marks the clearance Cleared',await ev(i=>{const c=GroveBoard.handle().get(i).d;return c.pl.st===4&&c.st===3},id));
  await click(stp('Pitched'));await click(stp('Signed'));ok('status clicks twice work',(await PL(id)).st===4);
  // deal + money
  await page.selectOption('.clp select[aria-label="Deal"]','Loan');await w(700);
  ok('Loan shows Return by + Loan returned checkpoint',await ev(()=>!!document.querySelector('.clp input[aria-label="Return by"]'))&&(await cps()).includes('Loan returned'));
  await page.fill('.clp input[aria-label="Return by"]','2027-03-20');await page.press('.clp input[aria-label="Return by"]','Tab');await w(700);
  ok('return date fills the checkpoint',await ev(()=>{const r=[...document.querySelectorAll('.pl-cp')].find(x=>/Loan returned/.test(x.textContent));return r&&r.querySelector('input[type=date]').value==='2027-03-20'}));
  await page.selectOption('.clp select[aria-label="Deal"]','Mix');await w(700);
  await page.fill('.clp input[aria-label="Fee"]','300');await page.press('.clp input[aria-label="Fee"]','Tab');await w(700);
  await page.fill('.clp input[aria-label="Held back until proof"]','100');await page.press('.clp input[aria-label="Held back until proof"]','Tab');await w(700);
  await page.fill('.clp input[aria-label="In-kind value"]','140');await page.press('.clp input[aria-label="In-kind value"]','Tab');await w(700);
  ok('fee / held / in-kind saved (money record)',await ev(i=>{const m=GroveBoard.handle().sens(i)||{};return m.pf===300&&m.ph===100&&m.pk===140},id));
  ok('row Value shows fee, held and in-kind',await ev(()=>/\$300\.00 · \$100\.00 held · \$140\.00 in-kind/.test(document.querySelector('.cl-t tr.r').textContent)));
  await click('.clp button:text-is("+ Payment")');await click('.clp button:text-is("+ Payment")');
  await page.fill('.pl-pay input[aria-label="Payment date"] >> nth=0','2027-02-01');await page.press('.pl-pay input[aria-label="Payment date"] >> nth=0','Tab');await w(600);
  await page.fill('.pl-pay input[aria-label="Payment amount"] >> nth=0','200');await page.press('.pl-pay input[aria-label="Payment amount"] >> nth=0','Tab');await w(600);
  await click('.pl-pay button[aria-label="Remove payment"] >> nth=1');
  ok('payments: one kept with date + amount',await ev(i=>{const p=(GroveBoard.handle().sens(i)||{}).pays||[];return p.length===1&&p[0].d==='2027-02-01'&&p[0].a===200},id));
  await click('.clp summary:text-is("Brand contact")');
  await page.fill('.clp input[aria-label="Brand or agency"]','Hudson Cider Co.');await page.press('.clp input[aria-label="Brand or agency"]','Tab');await w(500);
  await page.fill('.clp input[aria-label="Contact"]','Hana R.');await page.press('.clp input[aria-label="Contact"]','Tab');await w(500);
  ok('brand contact saved',await ev(i=>((GroveBoard.handle().sens(i)||{}).ct||{}).who==='Hana R.',id));
  await click('.clp button:text-is("From People & Vendors")');await w(1500);ok('People & Vendors picker opens (Brand/Agency only)',await ev(()=>!!document.querySelector('.pl-pick')));
  await click('.clp button:text-is("Close")');ok('and closes',await ev(()=>!document.querySelector('.pl-pick')));
  // promises
  const sc=await ev(()=>{const d=Object.keys(DAYS).map(Number).sort((a,b)=>a-b)[0];return BOARD[d].find(r=>r.t==='STRIP').sc});
  await click('.clp button:text-is("+ Promise")');await click('.clp button:text-is("+ Promise")');
  ok('two promise rows',(await PL(id)).prom.length===2);
  await page.selectOption('.pl-pr select[aria-label="Scene"] >> nth=0',String(sc));await w(600);
  await page.selectOption('.pl-pr select[aria-label="How"] >> nth=0','Handled');await w(600);
  await page.fill('.pl-pr input[aria-label="Note"] >> nth=0','Label to camera once');await page.press('.pl-pr input[aria-label="Note"] >> nth=0','Tab');await w(600);
  await page.fill('.pl-pr input[aria-label="Minimum screen time"] >> nth=0','3 sec');await page.press('.pl-pr input[aria-label="Minimum screen time"] >> nth=0','Tab');await w(600);
  await click('.pl-pr button[aria-label="Remove promise"] >> nth=1');
  ok('promise saved: scene, Handled, 3 sec, note; second removed',await ev(([i,s])=>{const p=GroveBoard.handle().get(i).d.pl.prom;return p.length===1&&String(p[0].sc)===String(s)&&p[0].how==='Handled'&&p[0].min==='3 sec'&&/Label/.test(p[0].note)},[id,sc]));
  await page.fill('.clp input[aria-label="Credit wording"]','Cider courtesy of Hudson Cider Co.');await page.press('.clp input[aria-label="Credit wording"]','Tab');await w(500);
  await page.fill('.clp input[aria-label="Contexts to avoid"]','No drinking while driving');await page.press('.clp input[aria-label="Contexts to avoid"]','Tab');await w(500);
  await page.fill('.clp input[aria-label="Exclusive in (category)"]','cider');await page.press('.clp input[aria-label="Exclusive in (category)"]','Tab');await w(500);
  await click('.clp label:has-text("Exclusive") input[type=checkbox]');ok('exclusive on',(await PL(id)).ex===true);
  // checkpoints tick twice; proof stills → Proof sent
  const cpk=n=>`.pl-cp:has-text("${n}") input[type=checkbox]`;
  await click(cpk('Any digital change approved'));await click(cpk('Any digital change approved'));ok('checkpoint ticked twice = off',!(((await PL(id)).cp||{}).dig||{}).done);
  await click(cpk('Proof stills sent'));ok('proof stills done → Proof sent',(await PL(id)).st===5);
  await click(stp('Signed'));
  await shot('p02-filled');
  // a second, competing brand
  if(phone)await ev(()=>GrovePlace.pick(null));await w(400);
  await click('.cl-top button:text-is("+ Placement")');await w(800);
  const id2=await ev(()=>{const L=[...GroveBoard.handle().records].filter(([k,r])=>r&&r.t==='clc'&&r.d&&r.d.pl&&r.d.n==='New brand');return L[0]&&L[0][0]});
  ok('+ Placement makes a new Brands & Logos placement',!!id2);
  await page.fill('.clp .nm','Orchard Fizz');await page.press('.clp .nm','Tab');await w(600);
  await page.fill('.clp input[aria-label="Exclusive in (category)"]','Cider');await page.press('.clp input[aria-label="Exclusive in (category)"]','Tab');await w(700);
  ok('COMPETING BRAND flag on the exclusive one',await ev(i=>GrovePlace.flags(GroveBoard.handle().get(i)&&Object.assign({},GroveBoard.handle().get(i).d,{id:i})).some(f=>f.t==='COMPETING BRAND'),id));
  await click('.clp button:text-is("Passed")');ok('Passed',(await PL(id2)).pass===true);
  ok('passed brand no longer competes',await ev(i=>!GrovePlace.flags(Object.assign({},GroveBoard.handle().get(i).d,{id:i})).some(f=>f.t==='COMPETING BRAND'),id));
  await click('.clp button:text-is("Reopen")');ok('Reopen',(await PL(id2)).pass===false);
  await click('.clp button:text-is("Not a placement")');await click('.clp button:has-text("Click again")');ok('Not a placement (click twice) keeps the clearance, drops the deal',await ev(i=>{const r=GroveBoard.handle().get(i);return r&&r.d&&!r.d.pl&&r.d.kind==='Brands & Logos'},id2));
  // director's view
  const seg=async n=>{if(phone){await ev(()=>GrovePlace.pick(null));await w(300)}await click(`.cl-top .cl-seg button:has-text("${n}")`);await ev(i=>GrovePlace.pick(i),id);await w(500)};
  await ev(i=>GrovePlace.pick(i),id);await w(600);
  await seg('Director');
  ok('Director’s view: no Deal/Value columns, no deal, contact or agreement',await ev(()=>{const th=[...document.querySelectorAll('.cl-t th')].map(x=>x.textContent);const t=document.querySelector('.clp').textContent;return !th.includes('Deal')&&!th.includes('Value')&&!/Brand contact|Signed agreement|Payments|Fee/.test(t)&&/Promises/.test(t)&&/Checkpoints/.test(t)&&/Credit wording/.test(t)}));
  await shot('p03-director');
  await seg('Producer');ok('back to Producer’s view',await ev(()=>/Brand contact/.test(document.querySelector('.clp').textContent)));
  await seg('Director');await seg('Producer');ok('toggled twice more',await ev(()=>[...document.querySelectorAll('.cl-t th')].map(x=>x.textContent).includes('Deal')));
  // open to placement
  if(phone){await ev(()=>GrovePlace.pick(null));await w(400)}
  await page.selectOption('select[aria-label="Mark a scene open to placement"]',String(sc));await w(700);
  ok('scene marked open',await ev(s=>{const r=GroveBoard.handle().get('clear');return r&&r.d.plo&&String(s) in r.d.plo},sc));
  await page.fill(`input[aria-label="What could go in Sc ${sc}"]`,'Kitchen table, drinks');await page.press(`input[aria-label="What could go in Sc ${sc}"]`,'Tab');await w(600);
  await click(`button[aria-label="Remove Sc ${sc}"]`);ok('removed',await ev(s=>!(GroveBoard.handle().get('clear').d.plo||{})[s],sc));
  await page.selectOption('select[aria-label="Mark a scene open to placement"]',String(sc));await w(700);ok('marked again',await ev(s=>s in (GroveBoard.handle().get('clear').d.plo||{}),String(sc)));
  // leave and come back, refresh
  await ev(()=>GroveShell.tool('budget'));await w(2000);await ev(()=>GroveShell.tool('clear','Placements'));await w(2000);await ev(i=>GrovePlace.pick(i),id);await w(800);
  await click(stp('In talks'));await click(stp('Signed'));ok('status works after leaving and coming back',(await PL(id)).st===4);
  await click(T('approves the script pages'));await click(T('approves the script pages'));ok('terms work after return',(await PL(id)).terms.scr===1);
  await w(2500);await reload();await ev(()=>GroveShell.tool('clear','Placements'));await w(2500);await ev(i=>GrovePlace.pick(i),id);await w(800);
  ok('refresh: everything kept',await ev(i=>{const p=GroveBoard.handle().get(i).d.pl;const m=GroveBoard.handle().sens(i)||{};return p.st===4&&p.deal==='Mix'&&p.ret==='2027-03-20'&&p.prom.length===1&&p.ex&&m.pf===300},id));
  await click(T('Digital changes'));await click(T('Digital changes'));ok('terms work after refresh',(await PL(id)).terms.dig===1);
  // feeds
  await ev(i=>GrovePlace.pick(i),id);await w(600);
  const F=await ev(i=>{const M=GroveCall.model(Object.keys(DAYS).map(Number).sort((a,b)=>a-b)[0]);const R=GroveCall.recipients(M);return GroveSheets.sheetHTML(M,R.find(r=>r.sheet==='Master')||R[0])},id);
  ok('call sheet Elements: PLACEMENTS line for the signed promise',/PLACEMENTS/.test(F)&&/Hudson Cider Co\. — Handled, 3 sec: Label to camera once/.test(F));
  ok('Credits › Promised suggests the wording',await ev(()=>GrovePlace.credits().some(c=>/Cider courtesy/.test(c.w))));
  const inc=await ev(()=>GrovePlace.incFacts().map(f=>f.kind+':'+f.amt));ok('Budget Incoming: fee → income, in-kind → cost avoided',inc.join()==='SPONSOR:300,IN-KIND:140');
  await ev(i=>GrovePlace.incAcc(i+':fee'),id);await w(800);ok('Accept → Financing Plan source',await ev(i=>((GroveBoard.handle().sens('bbf')||{}).src||[]).some(s=>s.pl===i+':fee'&&s.pledged===300&&s.kind==='SPONSOR'),id));
  await ev(i=>GrovePlace.incDeny(i+':kind'),id);await w(800);ok('Deny → off the list',await ev(()=>GrovePlace.incFacts().length===0));
  await ev(i=>GrovePlace.money(i,'pf','350'),id);await w(800);ok('a changed fee comes back to Incoming',await ev(()=>GrovePlace.incFacts().some(f=>f.amt===350&&f.was===300)));
  await ev(i=>GrovePlace.incAcc(i+':fee'),id);await w(800);ok('accepted again → source updated, no duplicate',await ev(i=>{const L=((GroveBoard.handle().sens('bbf')||{}).src||[]).filter(s=>s.pl===i+':fee');return L.length===1&&L[0].pledged===350},id));
  await click('.clp button:text-is("Send to Needs")');ok('Send to Needs: borrowed with return date',await ev(i=>[...GroveBoard.handle().records].some(([k,r])=>r&&r.t==='nd'&&r.d&&r.d.pl===i&&r.d.src==='borrow'&&r.d.ret==='2027-03-20'),id));
  await click('.clp button:text-is("Update in Needs")');ok('second click updates, no duplicate',await ev(i=>[...GroveBoard.handle().records].filter(([k,r])=>r&&!r.x&&r.t==='nd'&&r.d&&r.d.pl===i).length===1,id));
  await page.selectOption('.clp select[aria-label="Deal"]','Gift');await w(700);await click('.clp button:text-is("Update in Needs")');
  ok('a gift ends in Wrap as Kept',await ev(i=>{const W=GroveNeeds.wrapFacts?GroveNeeds.wrapFacts():null;return !W||W.kept.some(k=>k.gift)||[...GroveBoard.handle().records].some(([k,r])=>r&&r.t==='nd'&&r.d&&r.d.pl===i&&r.d.gift)},id));
  await click('.clp button:text-is("Send to Delivery")');ok('Send to Delivery: brand as recipient with proof stills',await ev(i=>{const r=GroveBoard.handle().get('dlv');return !!(r&&r.d.dl||[]).find(x=>x.pl===i&&x.items[0].n==='Proof stills')},id));
  ok('button now reads Open in Delivery',await ev(()=>/Open in Delivery/.test(document.querySelector('.clp').textContent)));
  const tl=await ev(()=>GroveTL.items().filter(x=>x.src==='Placements').map(x=>x.name));console.log('timeline',JSON.stringify(tl));
  ok('Production Timeline: placement dates',tl.some(n=>/Hudson Cider Co\. · Loan returned|Hudson Cider Co\. · payment/.test(n)));
  // prints
  const pr=await ev(()=>{const a=GrovePlace.printSrc('pitch').h,b=GrovePlace.printSrc('obl').h;return {a,b}});
  ok('Pitch sheet lists the open scene',/Open to placement/.test(pr.a)&&/Kitchen table|Could go here/.test(pr.a));
  ok('Obligations sheet lists the promise by day',/Hudson Cider Co\./.test(pr.b)&&/Handled/.test(pr.b)&&/Day \d/.test(pr.b));
  await ev(h=>{const b=document.createElement('div');b.id='tstPrev';b.style.cssText='position:fixed;inset:0;z-index:99999;background:#fff;overflow:auto;padding:20px';b.innerHTML=h;document.body.appendChild(b)},pr.b);await w(500);await shot('p04-obligations');await ev(()=>document.getElementById('tstPrev').remove());
  await ev(h=>{const b=document.createElement('div');b.id='tstPrev';b.style.cssText='position:fixed;inset:0;z-index:99999;background:#fff;overflow:auto;padding:20px';b.innerHTML=h;document.body.appendChild(b)},pr.a);await w(500);await shot('p05-pitch');await ev(()=>document.getElementById('tstPrev').remove());
  // clearances list tag
  await ev(()=>GroveShell.tool('clear','Clearances'));await w(1500);ok('Clearances list tags it PLACEMENT',await ev(()=>/PLACEMENT/.test(document.querySelector('#main').textContent)));
  await ev(i=>GroveClear.cpick(i),id);await w(600);await click('.clp button:text-is("Open in Placements")');ok('Open in Placements from the clearance',await ev(()=>page==='Placements'));
  await shot('p06-list');
};
