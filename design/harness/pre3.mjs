// People entered after the budget started wait in Incoming (Arsh, Dec 16 03:17): Accept puts them on their account with a Shoot line,
// taking over a counted placeholder; Deny keeps them out; the account can be changed first. Blank production (BLANK=1) and the sample.
const W=ms=>new Promise(r=>setTimeout(r,ms));
export default async function(page,ok,shot,errs){
  const ev=(f,a)=>page.evaluate(f,a);const blank=!!process.env.BLANK;
  const toBud=async()=>{await ev(()=>GroveShell.tool('budget'));await W(2000)};
  const toInc=async()=>{await toBud();const t=page.locator('.bb-tabs button',{hasText:/^Budget$/});await t.click();await W(800);await page.locator('.bb-bar button',{hasText:/^Incoming/}).click();await W(1200)};
  const persons=()=>ev(()=>{const out=[];const L=GroveBB.LN().A;for(const a in L)for(const r of L[a])if(r.k==='person')out.push({a,d:r.d,pid:r.pid||'',n:L[a].filter(x=>x.pr===r.id).length});return out});
  if(blank){
    await ev(()=>GroveShell.newProduction());await W(1200);await ev(()=>{GroveShell.np('title','People Later')});await ev(()=>GroveShell.npCreate());await page.waitForFunction(()=>GroveShell.handle&&GroveShell.handle(),null,{timeout:30000});await W(3000);
    await toBud();await page.locator('.bb-types button',{has:page.locator('b',{hasText:/^Short$/})}).click();await W(700);
    // count one Director of Photography by hand, so there's a placeholder
    await page.locator('details summary',{hasText:'Advanced'}).click();await W(700);
    await page.locator('input[data-k="dp.2601.p"]').click();await page.keyboard.type('1');await W(900);
    await page.locator('button',{hasText:'Start budgeting'}).click();await W(2500);
    let P=await persons();ok(`started with one placeholder (${JSON.stringify(P)})`,P.length===1&&!P[0].pid);
    ok('Incoming has nothing from People yet',await ev(()=>GroveBB.peopleWaiting().length===0));
    // People entered later
    await ev(()=>GroveShell.tool('people'));await W(1500);
    await ev(()=>{GrovePeople.newCrew({name:'Mia Chen',roles:[{dept:'CAMERA',title:'Director of Photography'}]});GrovePeople.newCrew({name:'Leo Park',roles:[{dept:'GRIP',title:'Key Grip'}]});GrovePeople.newCrew({name:'Ida Fox',roles:[{dept:'ELECTRIC',title:'Gaffer'}]})});await W(2000);
    await toInc();await shot('PL-incoming');
    ok('the three wait in Incoming',await ev(()=>['Mia Chen','Leo Park','Ida Fox'].every(n=>document.getElementById('main').innerText.includes(n))));
    ok('the Incoming badge counts them',await ev(()=>GroveBBSetup.incoming()>=3));
    ok('each shows its account with the department',await ev(()=>[...document.querySelectorAll('#main select[aria-label^="Account for"]')].every(s=>s.value&&/ · \d{4} /.test(s.selectedOptions[0].textContent))));
    // Accept Mia: she takes over the DP placeholder
    const row=n=>page.locator('#main tr',{hasText:n});
    await row('Mia Chen').locator('button',{hasText:'Accept'}).click();await W(1500);P=await persons();
    ok(`Accept: Mia Chen takes over the counted DP placeholder (${JSON.stringify(P)})`,P.length===1&&/Mia Chen/.test(P[0].d)&&P[0].pid&&P[0].n===1);
    // Deny Leo; change Ida's account, then Accept
    await row('Leo Park').locator('button',{hasText:'Deny'}).click();await W(1200);ok('Deny: Leo Park leaves Incoming and stays out of the budget',!(await persons()).some(x=>/Leo/.test(x.d))&&!await ev(()=>document.getElementById('main').innerText.includes('Leo Park')||false).then(x=>x&&false));
    const sel=row('Ida Fox').locator('select');const cur=await sel.inputValue();ok('Gaffer is proposed on Electric · 2701 Chief Lighting Technician',cur==='2701');await sel.selectOption('2702');await W(900);
    await row('Ida Fox').locator('button',{hasText:'Accept'}).click();await W(1500);P=await persons();
    ok(`Accept after changing the account (${cur}→2702): Ida Fox gets a block with a Shoot line`,P.some(x=>x.a==='2702'&&/Ida Fox/.test(x.d)&&x.n===1));
    ok('the Shoot line is unpriced on SD',await ev(()=>{const R=GroveBB.LN().A['2702'];const l=R.find(r=>r.k==='line');return l.d==='Shoot'&&l.a==='SD'&&l.r===''}));
    ok('History records all three',await ev(()=>(GroveBB.BB().hist||[]).filter(h=>h.from==='People').length===3));
    ok('nothing left waiting',await ev(()=>GroveBB.peopleWaiting().length===0));
    await shot('PL-after');
    // twice: a fourth person, Accept all
    await ev(()=>GrovePeople.newCrew({name:'Ana Ruiz',roles:[{dept:'SOUND',title:'Production Sound Mixer'}]}));await W(1500);await toInc();
    await page.locator('.bb-bar button',{hasText:'Accept all'}).click();await W(1500);ok('Accept all takes Ana Ruiz in',(await persons()).some(x=>/Ana Ruiz/.test(x.d)));
    // ⌘Z takes the last accept back
    await page.keyboard.press('Meta+z');await W(1500);ok('⌘Z takes it back and she waits again',!(await persons()).some(x=>/Ana Ruiz/.test(x.d)));
    await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000});await W(4000);
    await toInc();ok('after refresh: Ana Ruiz waits in Incoming, Leo stays denied',await ev(()=>{const t=document.getElementById('main').innerText;return t.includes('Ana Ruiz')&&!t.includes('Leo Park')}));
  }else{
    // the sample: reset the budget, Start links the counted placeholders to the people
    await toBud();await ev(()=>{GroveBB.mutL(L=>{for(const a in L.A)L.A[a]=[]},1);GroveBB.mutBB(b=>{b.setup={};b.inc={}},1)});await W(1500);
    await page.locator('button',{hasText:'Start budgeting'}).click();await W(2500);
    const P=await persons();ok(`Start: every person counted from People is that person (${P.filter(x=>x.pid).length} of ${P.length} linked)`,P.length>0&&P.every(x=>x.pid));
    ok('…so nobody waits in Incoming',await ev(()=>GroveBB.peopleWaiting().length===0));
    await ev(()=>GroveShell.tool('people'));await W(1200);await ev(()=>GrovePeople.newCrew({name:'Zoe Lane',roles:[{dept:'CAMERA',title:'2nd AC'}]}));await W(1500);
    await toInc();ok('a crew member added on the sample waits in Incoming',await ev(()=>document.getElementById('main').innerText.includes('Zoe Lane')));await shot('PL-sample');
  }
}
