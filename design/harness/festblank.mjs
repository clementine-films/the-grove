// Festival Plan on a blank, non-NYU production: opens, pages twice, empty states, no crash with no targets, prints.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const pid=await ev(async()=>GroveData.create({title:'Blank Festival',start:'post'}));await ev(id=>GroveShell.open(id),pid);await w(5000);
  await ev(()=>GroveShell.tool('fest'));await w(2500);const h1=()=>ev(()=>(document.querySelector('.fp-top h1')||{}).textContent||'');
  ok('opens on Festival Path in Post-Production',await h1()==='Festival Path');await shot('b1');
  for(let k=0;k<2;k++)for(const p of ['Festivals','Submissions','Screenings','Print','Plan']){await ev(p=>go(p),p);await w(500);ok(`page ${p} #${k+1}`,(await h1()).startsWith(p==='Plan'?'Festival Path':p))}
  for(const v of ['Compare','Map','Early Plan','Timeline']){await ev(v=>GroveFest.view(v),v);await w(v==='Map'?1500:500);ok('view '+v,(await ev(()=>GroveFest._view()))===v)}
  ok('not a student film by default',(await ev(()=>GroveFest._film().student))===false);
  ok('empty timeline offers + Target',await page.locator('.fp-empty button:has-text("+ Target")').count()===1);
  for(const k of ['plan','subs'])ok('print '+k,(await ev(k=>GroveFest._src(k).h.length,k))>50);
  ok('Festival Path has nothing to print with no festivals',(await ev(()=>GroveFest._src('path').h))==='');
  ok('nothing in Budget Incoming',(await ev(()=>GroveFest._inc().length))===0);
  await ev(()=>GroveFest.go('Festivals'));await w(400);await ev(()=>GroveFest.tadd('sundance-film-festival','U.S. Short Films','A'));await w(800);
  ok('one target',(await ev(()=>GroveFest._rec().plans[0].t.length))===1);await shot('b2');
};
