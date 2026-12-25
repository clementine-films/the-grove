// Wrap: Close-Out + Union. Every control clicked twice, left and re-entered, refreshed. Sample "Orchard Hours".
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>{window.print=()=>{}});
  const wrap=async p=>{await ev(p=>GroveShell.tool('wrap',p),p||'Close-Out');await w(1800)};
  const R=()=>ev(()=>GroveWrap.rec());
  const X=()=>ev(()=>(GroveBoard.handle().sens('bbx')||{}).ex||[]);
  const openG=async k=>{await ev(k=>{const d=document.querySelector(`.wr-g[data-g="${k}"]`);if(d&&!d.open){d.open=true}},k);await w(200)};
  await wrap();ok('Close-Out opens',await ev(()=>/Close-Out/.test(document.querySelector('#main h1').textContent)));
  const c0=await ev(()=>GroveWrap._counts());ok('open items found ('+c0.all+')',c0.all>20&&c0.sig>0&&c0.out>0&&c0.money>0&&c0.bought>0&&c0.ld===1&&c0.inc===1&&c0.os>0);
  ok('day still shooting is left out',await ev(()=>!GroveWrap._facts().os.some(x=>x.d>=4)));
  await shot('01-close');

  // close by date, twice, then refresh
  for(const v of ['2026-12-30','2026-12-28']){await page.locator('input[data-k="close"]').fill(v);await page.locator('input[data-k="close"]').dispatchEvent('change');await w(500)}
  ok('close date typed twice',(await R()).close==='2026-12-28');
  ok('days left shown',await ev(()=>/days? (left|late)/.test(document.querySelector('.wr-sum').textContent)));

  // deadlines: add twice, rename, date, done twice, delete (click again)
  await openG('dl');
  for(const n of ['Kit back to the gaffer','Thank-you notes']){const i=page.locator('.wr-add[aria-label="Add a deadline"]');await i.fill(n);await i.press('Enter');await w(600)}
  let r=await R();ok('two deadlines added',r.dl.some(x=>x.n==='Kit back to the gaffer')&&r.dl.some(x=>x.n==='Thank-you notes'));
  ok('focus stays on the add field',await ev(()=>document.activeElement&&document.activeElement.classList.contains('wr-add')));
  const did=r.dl.find(x=>x.n==='Thank-you notes').id;
  await page.locator(`input[data-k="dl:${did}:n"]`).fill('Thank-you cards');await page.locator(`input[data-k="dl:${did}:n"]`).dispatchEvent('change');await w(500);
  ok('deadline renamed',(await R()).dl.some(x=>x.n==='Thank-you cards'));
  const row=()=>page.locator('.wr-g[data-g="dl"] tr',{has:page.locator(`input[data-k="dl:${did}:n"]`)});
  await row().locator('input[type=date]').fill('2026-12-20');await row().locator('input[type=date]').dispatchEvent('change');await w(500);
  ok('deadline dated',(await R()).dl.find(x=>x.id===did).d==='2026-12-20');
  await row().locator('input[type=checkbox]').click();await w(500);ok('deadline done',(await R()).dl.find(x=>x.id===did).done===true);
  await row().locator('input[type=checkbox]').click();await w(500);ok('deadline undone (second click)',(await R()).dl.find(x=>x.id===did).done===false);
  await row().locator('.wr-x').click();await w(300);ok('delete asks first',(await R()).dl.some(x=>x.id===did));
  await row().locator('.wr-x').click();await w(500);ok('deadline deleted on second click',!(await R()).dl.some(x=>x.id===did));

  // groups fold and unfold, twice; state kept across leaving the tool
  const sum=k=>page.locator(`.wr-g[data-g="${k}"]>summary`);
  const isOpen=k=>ev(k=>document.querySelector(`.wr-g[data-g="${k}"]`).open,k);
  const before=await isOpen('out');await sum('out').click();await w(300);ok('group toggles',await isOpen('out')!==before);
  await sum('out').click();await w(300);ok('group toggles back',await isOpen('out')===before);
  await sum('money').click();await w(300);const mOpen=await isOpen('money');
  await ev(()=>GroveShell.tool('needs'));await w(1200);await wrap();ok('group state kept after leaving',await isOpen('money')===mOpen);

  // bought items: Kept, then click again clears; Returned with a refund posts a credit; Sold changes it; Kept takes it back
  await openG('bought');
  const B=await ev(()=>GroveWrap._facts().bought);const b1=B[0],b2=B[1];
  const segB=(id,l)=>page.locator(`.wr-g[data-g="bought"] tr`,{has:page.locator(`text=${B.find(x=>x.id===id).n}`)}).first().locator('.wr-seg button',{hasText:l});
  await segB(b1.id,'Kept').click();await w(500);ok('Kept',(await R()).end[b1.id]==='kept');
  await segB(b1.id,'Kept').click();await w(500);ok('Kept clicked again clears',!(await R()).end[b1.id]);
  await segB(b1.id,'Kept').click();await w(500);ok('Kept again',(await R()).end[b1.id]==='kept');
  await segB(b2.id,'Returned').click();await w(600);ok('Returned',(await R()).end[b2.id]==='ret');
  const amt=page.locator(`input[data-k="amt:${b2.id}"]`);ok('refund field shows',await amt.count()===1);
  await amt.fill('10');await amt.dispatchEvent('change');await w(800);
  let ex=(await X()).filter(x=>x.wr==='end:'+b2.id);ok('refund posts a credit to Expenses',ex.length===1&&ex[0].amt===-10&&/returned/.test(ex[0].desc));
  await page.locator(`input[data-k="amt:${b2.id}"]`).fill('12.50');await page.locator(`input[data-k="amt:${b2.id}"]`).dispatchEvent('change');await w(800);
  ex=(await X()).filter(x=>x.wr==='end:'+b2.id);ok('changing it updates the same line',ex.length===1&&ex[0].amt===-12.5);
  await segB(b2.id,'Sold').click();await w(800);ex=(await X()).filter(x=>x.wr==='end:'+b2.id);ok('Sold keeps the amount and relabels it',(await R()).end[b2.id]==='sold'&&ex.length===1&&/sold/.test(ex[0].desc));
  await segB(b2.id,'Sold').click();await w(800);ok('Sold clicked again clears and takes the credit back',!(await R()).end[b2.id]&&!(await X()).some(x=>x.wr==='end:'+b2.id));
  await segB(b2.id,'Sold').click();await w(600);ok('Sold again shows an empty sale field',await page.locator(`input[data-k="amt:${b2.id}"]`).inputValue()==='');
  await shot('02-bought');

  // loss & damage: settled twice, cost posts, account, clear cost takes it back
  await openG('ld');
  const lk=await ev(()=>GroveWrap._facts().os.flatMap(x=>x.loss)[0].k);
  const lrow=page.locator('.wr-g[data-g="ld"] tbody tr').first();
  await lrow.locator('input[type=checkbox]').click();await w(500);ok('loss settled',!!(await R()).ld[lk]);
  await lrow.locator('input[type=checkbox]').click();await w(500);ok('loss unsettled (second click)',!(await R()).ld[lk]);
  await lrow.locator('input[type=checkbox]').click();await w(500);
  const lc=page.locator(`input[data-k="ld:${lk}"]`);await lc.fill('45');await lc.dispatchEvent('change');await w(800);
  ex=(await X()).filter(x=>x.wr==='ld:'+lk);ok('loss cost posts to Expenses',ex.length===1&&ex[0].amt===45);
  const opt=await ev(()=>{const s=document.querySelector('.wr-g[data-g="ld"] select');return [...s.options].map(o=>o.value).filter(Boolean)[3]});
  await page.locator('.wr-g[data-g="ld"] select').selectOption(opt);await w(800);ex=(await X()).filter(x=>x.wr==='ld:'+lk);ok('account set on the line',ex[0]&&ex[0].acct===opt);
  await page.locator('.wr-g[data-g="ld"] select').selectOption(opt);await w(500);ok('account picked again stays',(await X()).filter(x=>x.wr==='ld:'+lk)[0].acct===opt);
  await page.locator(`input[data-k="ld:${lk}"]`).fill('');await page.locator(`input[data-k="ld:${lk}"]`).dispatchEvent('change');await w(800);
  ok('clearing the cost takes the line back',!(await X()).some(x=>x.wr==='ld:'+lk));

  // incidents
  await openG('inc');const irow=page.locator('.wr-g[data-g="inc"] tbody tr').first();
  await irow.locator('input[type=checkbox]').click();await w(500);ok('incident closed',Object.keys((await R()).inc).length===1);
  await irow.locator('input[type=checkbox]').click();await w(500);ok('incident reopened (second click)',Object.keys((await R()).inc).length===0);

  // each Open goes to its home tool, twice
  const jumps=[['sig','clear','Releases'],['out','needs','Returns'],['money','budget',null],['dpr','dpr','Daily Reports'],['os','onset',null],['inc','onset','Incident Reports']];
  for(const [g,tool,pg] of jumps)for(let i=0;i<2;i++){await wrap();await openG(g);await page.locator(`.wr-g[data-g="${g}"] .wr-a`).first().click();await w(1500);
    const at=await ev(()=>[GroveBoard.tool(),page]);ok(`${g} → ${tool}${pg?' · '+pg:''} (${i+1})`,at[0]===tool&&(!pg||at[1]===pg))}
  await wrap();ok('back to Wrap lands on Close-Out',await ev(()=>page==='Close-Out'));

  // prints: real pages, no SSN anywhere
  for(const k of ['close','cast']){const s=await ev(k=>GroveWrap._src(k),k);ok(`${k} print has pages`,s.sel.length===1&&s.h.includes('prpage'));ok(`${k} print has no SSN`,!/SSN|social security/i.test(s.h))}
  await page.locator('.wr-top .wr-btn',{hasText:'Print'}).click();await w(2500);ok('Print button builds pages',await ev(()=>document.querySelectorAll('#prbody .pgx').length>0));
  await ev(()=>{document.body.classList.remove('printing');const b=document.getElementById('prbody');if(b)b.innerHTML=''});

  // Union
  await wrap('Union');ok('Union page (agreement on)',await ev(()=>page==='Union'&&/Student Film/.test(document.querySelector('.wr-ag').textContent)));
  ok('NYU student packet has its five items',await ev(()=>document.querySelectorAll('.wr-g[data-g="pk"] tbody tr').length===6));
  ok('performers listed with days worked',await ev(()=>[...document.querySelectorAll('.wr-g[data-g="perf"] tbody tr')].some(t=>/Day/.test(t.textContent))));
  await shot('03-union');
  const pk=page.locator('.wr-g[data-g="pk"] tbody tr').first().locator('input[type=checkbox]');
  await pk.click();await w(500);ok('packet item done',Object.keys((await R()).un.done).length===1);
  await pk.click();await w(500);ok('packet item undone (second click)',Object.keys((await R()).un.done).length===0);
  for(const n of ['Copy of the film to the cast','Thank-you letters']){const i=page.locator('.wr-add[aria-label="Add an item"]');await i.fill(n);await i.press('Enter');await w(600)}
  r=await R();ok('two own items added',r.un.extra.length===2);
  const xk='x:'+r.un.extra[1].id;await page.locator(`input[data-k="un:${xk}"]`).fill('Thank-you cards');await page.locator(`input[data-k="un:${xk}"]`).dispatchEvent('change');await w(500);
  ok('own item renamed',(await R()).un.extra[1].n==='Thank-you cards');
  const xrow=page.locator('.wr-g[data-g="pk"] tr',{has:page.locator(`input[data-k="un:${xk}"]`)});
  await xrow.locator('.wr-x').click();await w(300);await xrow.locator('.wr-x').click();await w(500);ok('own item deleted on second click',(await R()).un.extra.length===1);
  for(const l of ['Print cast list']){for(let i=0;i<2;i++){await page.locator('.wr-top .wr-btn',{hasText:l}).click();await w(2000);ok(`${l} (${i+1})`,await ev(()=>document.querySelectorAll('#prbody .pgx').length>0));await ev(()=>{document.body.classList.remove('printing');const b=document.getElementById('prbody');if(b)b.innerHTML=''})}}
  // the union papers show only on a union production (the sample isn't one)
  if(!await page.locator('.wr-g[data-g="pk"] .wr-a',{hasText:'SAG-AFTRA forms'}).count())ok('no signed SAG-AFTRA forms: no line for them',await ev(()=>!(GroveShell.handle().all('clx')||[]).some(r=>r.d&&r.d.k==='sag')));else{const wh=page.locator('.wr-g[data-g="pk"] .wr-a',{hasText:'SAG-AFTRA forms'}).first();await wh.click();await w(1500);ok('SAG-AFTRA forms link',await ev(()=>GroveBoard.tool()==='clear'&&page==='SAG-AFTRA'));}

  // side menu, twice; refresh keeps the page
  await wrap('Union');for(const p of ['Close-Out','Union','Close-Out','Union']){await ev(p=>go(p),p);await w(600);ok('side menu '+p,await ev(p=>page===p&&document.querySelector('#main h1').textContent.includes(p),p))}
  await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()==='wrap'&&document.querySelector('.wr h1'),null,{timeout:40000});await w(2500);
  ok('refresh returns to Union',await ev(()=>page==='Union'));
  await ev(()=>{window.print=()=>{}});
  await ev(()=>go('Close-Out'));await w(800);ok('after refresh: close date kept',(await R()).close==='2026-12-28');

  // the Timeline shows the close date and deadlines; the Hub tile
  ok('Timeline shows Wrap close-out',await ev(()=>GroveTL.items(GroveBoard.handle()).some(x=>x.name==='Wrap close-out'&&x.d==='2026-12-28')));
  ok('Timeline shows a typed deadline',await ev(()=>GroveTL.items(GroveBoard.handle()).some(x=>x.name==='Final budget to NYU')));
  await ev(()=>GroveShell.stage('phys'));await w(1800);ok('Wrap tile is live',await ev(()=>[...document.querySelectorAll('.sp-t')].some(t=>/Wrap/.test(t.textContent)&&!t.classList.contains('sp-soon'))));
  await shot('04-phys');
  const tile=page.locator('.sp-t',{hasText:'Wrap'}).first();await tile.click();await w(1500);ok('tile opens Wrap',await ev(()=>GroveBoard.tool()==='wrap'));
  await ev(()=>GroveShell.stage('phys'));await w(1200);await page.locator('.sp-t',{hasText:'Wrap'}).first().click();await w(1500);ok('tile opens Wrap again',await ev(()=>GroveBoard.tool()==='wrap'));
  await shot('05-close-end');
}
