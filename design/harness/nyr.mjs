// Stage B (6): on an NYU film, Rights opens a person's release in Book Folder 5; off NYU, on Releases. CLOCK=12 STEPS=./nyr.mjs node jb.mjs out
export default async (page,ok,shot)=>{const ev=(f,a)=>page.evaluate(f,a);const w=n=>page.waitForTimeout(n);
 const see=n=>ev(n=>{const t=document.querySelector('.pbk-rel tr.on')||document.querySelector('#main tr.on');const b=t&&t.getBoundingClientRect();return {pg:page,row:t?t.textContent:'',in:!!b&&b.top>=0&&b.bottom<=innerHeight,panel:(document.querySelector('.clp h2')||{}).textContent||''}},n);
 await ev(()=>GroveShell.tool('rights','Chain'));await w(1500);await page.mouse.click(5,5);
 const R=await ev(()=>{const l=GroveRights.model().links.find(l=>l.k==='cast');const r=l.rows.filter(r=>/clr~/.test(r.go||''));return r.map(r=>({w:r.w,d:r.d,h:r.home,n:r.d.split(' · ')[0]}))});
 ok('NYU: every person’s release says it is kept in the Production Book',R.length>1&&R.every(r=>r.h==='Production Book'),R.slice(0,4));
 const btn=n=>page.locator('.rt-r',{hasText:n}).locator('button.rt-a').first();
 for(const r of [R[0],R[0],R[1]]){await ev(()=>GroveShell.tool('rights','Chain'));await w(1200);await btn(r.n).click();await w(2600);const s=await see(r.n);
  const ph=await ev(()=>innerWidth<500||document.body.classList.contains('sb-touch'));
  ok(`${r.n}: opens on the row in Folder 5, its panel open`,s.pg==='Production Book'&&s.row.includes(r.n)&&(ph||s.in)&&s.panel.includes(r.n),s);
  if(ph){await page.locator('.clp .hd button').first().click();await w(700);ok(`${r.n}: ✕ comes back to that row, in view`,await ev(n=>{const t=[...document.querySelectorAll('.pbk-rel tr.r')].find(x=>x.textContent.includes(n));const b=t.getBoundingClientRect();return b.bottom>150&&b.top<innerHeight},r.n))}}
 await shot('nyr-book');
 // from another tab of Clearances & Releases
 await ev(()=>GroveShell.tool('clear','Music'));await w(1000);const id=await ev(n=>GroveClear.rows().find(r=>r.n===n).id,R[1].n);await ev(id=>GroveClear.open('Releases',id),id);await w(2400);{const s=await see();ok('from Music: the same row',s.pg==='Production Book'&&s.row.includes(R[1].n),s)}
 // an outside production: Releases, as before
 await ev(()=>{window.__ny=GroveShell.isNYU;GroveShell.isNYU=()=>false});await ev(()=>GroveShell.tool('rights','Chain'));await w(1200);
 const h=await ev(()=>GroveRights.model().links.find(l=>l.k==='cast').rows.filter(r=>/clr~/.test(r.go||'')).map(r=>r.home));ok('not NYU: kept in Releases',h.length>1&&h.every(x=>x==='Releases'),h);
 await btn(R[0].n).click();await w(1500);{const s=await see();ok('not NYU: opens on Releases with the panel',s.pg==='Releases'&&s.panel.includes(R[0].n),s)}
 await ev(()=>{GroveShell.isNYU=window.__ny});
};
