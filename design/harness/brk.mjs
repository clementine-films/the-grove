// Schedule · Break Into Days. Every control twice, leave the tab / tool and come back, refresh. Cloud harness only.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()&&document.querySelector('#main h1, #main .spl'),null,{timeout:40000});await w(3000)};
  const st=()=>ev(()=>{const ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b);const days=ks.map(d=>BOARD[d].filter(r=>r.t==='STRIP').map(r=>String(r.sc)));
    const sums=days.map(L=>L.reduce((a,sc)=>a+(S[sc].e8||0),0));const bar=document.getElementById('brkbar');
    return {bar:!!bar,n:ks.length,days,sums,bone:BONE.length,tot:Object.values(S).reduce((a,s)=>a+(s.e8||0),0),nsc:Object.keys(S).length,
      vn:bar?document.getElementById('brkn').value:null,vp:bar?document.getElementById('brkppd').value:null,
      on:bar?[...bar.querySelectorAll('.seg button.on')].map(b=>b.textContent):[],chips:bar?bar.querySelectorAll('.brkd').length:0,focus:document.activeElement&&document.activeElement.id,
      meal:ks.map(d=>{const r=BOARD[d];const m=r.findIndex(x=>x.t==='MEAL'),f=r.findIndex(x=>x.t==='STRIP');const l=r.map(x=>x.t).lastIndexOf('STRIP');return m<0||f<0||f===l||(f<m&&m<l)})}});
  const inOrder=s=>{const flat=s.days.flat();const num=k=>parseFloat(k);return flat.every((k,i)=>!i||num(flat[i-1])<=num(k))};
  const whole=s=>{const flat=s.days.flat();return flat.length===s.nsc&&new Set(flat).size===s.nsc};
  const typeIn=async(id,v)=>{const l=page.locator('#'+id);await l.click();await page.keyboard.press('Meta+A');await page.keyboard.press('Control+A');await page.keyboard.press('Backspace');await page.keyboard.type(v,{delay:60});await w(900)};
  if(process.env.BLANK){const id=await ev(()=>GroveData.create({title:'Blank test'}));await ev(id=>GroveShell.open(id),id);await page.waitForFunction(()=>GroveShell.handle(),null,{timeout:30000});await w(2500)}
  await ev(()=>{GroveShell.tool('sched','Schedule');});await w(2000);await ev(()=>{page='Schedule';schTab='Board';render()});await w(800);
  let s=await st();const blank=!!process.env.BLANK;
  if(blank){ok('blank: no bar with no scenes',!s.bar);
    await ev(()=>{const pg=[3,12,5,9,20,2,7,14,6,4,11,8];pg.forEach((e,i)=>{const n=String(i+1);S[n]=mk({src:'manual',ie:'INT',dn:'DAY',set:'SET '+n,syn:'',loc:'',e8:e,cast:[],d:{}});BONE.push(n)});render()});await w(600);s=await st()}
  else{ok('sample (already scheduled): no bar',!s.bar);
    await ev(()=>{const all=Object.keys(S);moveMany(all,'bone');render()});await w(800);s=await st()}
  ok('nothing scheduled → bar shows',s.bar&&s.bone===s.nsc);ok('no mode lit, no day chips before anything is typed',s.on.length===0&&s.chips===0);
  ok('Days prefilled with the shoot days',s.vn===(s.n?String(s.n):''));await shot('b1-empty');
  const tot=s.tot;
  // Days, typed
  await typeIn('brkn','3');s=await st();
  ok('Days 3 → 3 days, every scene whole and placed',s.n===3&&whole(s)&&s.bone===0);ok('script order kept',inOrder(s));ok('Script Order lit',s.on.join()==='Script Order');
  ok('field keeps focus and value',s.focus==='brkn'&&s.vn==='3');ok('Pages Per Day follows',s.vp===await ev(t=>pages(Math.round(t/3)),tot));ok('3 day chips',s.chips===3);ok('meal sits inside the day',s.meal.every(Boolean));
  ok('chips match the day totals',await ev(()=>[...document.querySelectorAll('.brkd b')].map(b=>b.textContent).join('|'))===await ev(a=>a.map(x=>pages(x)).join('|'),s.sums));
  await shot('b2-days3');
  await typeIn('brkn','3');let s2=await st();ok('Days 3 again → same Board',JSON.stringify(s2.days)===JSON.stringify(s.days));
  await typeIn('brkn','5');s=await st();ok('Days 5 → 5 days',s.n===5&&whole(s)&&inOrder(s));
  await typeIn('brkn','2');s=await st();ok('Days 2 → 2 days (extra days removed)',s.n===2&&whole(s)&&inOrder(s)&&s.chips===2);
  await typeIn('brkn','abc');s2=await st();ok('letters change nothing',JSON.stringify(s2.days)===JSON.stringify(s.days));
  await typeIn('brkn','4');s=await st();const so4=JSON.stringify(s.days);ok('Days 4',s.n===4&&whole(s));
  // Even / Script Order, each twice
  await page.locator('#brkbar .seg button',{hasText:'Even'}).click();await w(500);s=await st();const spread=a=>Math.max(...a)-Math.min(...a);
  const sd=JSON.parse(so4).map(L=>L.length);void sd;const soSums=s.sums;
  ok('Even lit, 4 days, all scenes',s.on.join()==='Even'&&s.n===4&&whole(s));const ev1=JSON.stringify(s.days),evSpread=spread(s.sums);
  await page.locator('#brkbar .seg button',{hasText:'Even'}).click();await w(500);s=await st();ok('Even again → same',JSON.stringify(s.days)===ev1&&s.on.join()==='Even');
  await shot('b3-even');
  await page.locator('#brkbar .seg button',{hasText:'Script Order'}).click();await w(500);s=await st();ok('Script Order → back in order',JSON.stringify(s.days)===so4&&s.on.join()==='Script Order');
  ok('Even is at least as level as Script Order',evSpread<=spread(s.sums));console.log('   spread script',spread(s.sums),'even',evSpread,'sums',s.sums.join(','));
  await page.locator('#brkbar .seg button',{hasText:'Script Order'}).click();await w(500);s=await st();ok('Script Order again → same',JSON.stringify(s.days)===so4);
  // Pages Per Day, typed
  const want=async p=>ev(([t,p])=>Math.max(1,Math.round(t/p)),[tot,p]);
  await typeIn('brkppd','2 4/8');s=await st();ok(`Pages Per Day 2 4/8 → ${await want(20)} days`,s.n===await want(20)&&whole(s)&&inOrder(s));ok('ppd field keeps focus and text',s.focus==='brkppd'&&s.vp==='2 4/8');ok('Days follows',s.vn===String(s.n));
  await typeIn('brkppd','2 4/8');s2=await st();ok('same target again → same Board',JSON.stringify(s2.days)===JSON.stringify(s.days));
  await typeIn('brkppd','4');s=await st();ok(`Pages Per Day 4 → ${await want(32)} days`,s.n===await want(32)&&whole(s));
  await typeIn('brkppd','3.5');s=await st();ok(`3.5 → ${await want(28)} days`,s.n===await want(28)&&whole(s));
  await page.locator('#brkbar .seg button',{hasText:'Even'}).click();await w(500);s=await st();ok('Even on a page target keeps the day count',s.n===await want(28)&&whole(s)&&s.on.join()==='Even');
  await page.locator('.schtabs button',{hasText:'Calendar'}).click();await w(500);ok('hidden off the Board',!(await st()).bar);
  await page.locator('.schtabs button',{hasText:'Board'}).first().click();await w(500);s2=await st();ok('back on the Board: bar, values, mode kept',s2.bar&&s2.vn===String(s.n)&&s2.on.join()==='Even'&&JSON.stringify(s2.days)===JSON.stringify(s.days));
  await page.locator('#brkppd').click();await page.locator('.schtabs button',{hasText:'Board'}).first().click();await w(400);ok('3.5 reads back as 3 4/8 once left',(await st()).vp==='3 4/8');
  if(!blank){await ev(()=>GroveShell.tool('budget'));await w(2000);await ev(()=>GroveShell.tool('sched','Schedule'));await w(2000);await ev(()=>{page='Schedule';schTab='Board';render()});await w(600);
    s2=await st();ok('leave the tool and come back: kept',s2.bar&&s2.on.join()==='Even'&&JSON.stringify(s2.days)===JSON.stringify(s.days))}
  await w(1500);await reload();await ev(()=>{page='Schedule';schTab='Board';render()});await w(800);s2=await st();
  ok('refresh: Board and bar kept',s2.bar&&s2.on.join()==='Even'&&JSON.stringify(s2.days)===JSON.stringify(s.days)&&s2.vp==='3 4/8');
  await typeIn('brkn','3');s=await st();ok('after refresh, typing still works',s.n===3&&whole(s)&&s.on.join()==='Even');
  // undo
  await typeIn('brkn','2');s=await st();await page.locator('#brkn').blur();await ev(()=>undo());await w(500);s2=await st();ok('undo steps back one break',s2.n===3&&s2.bar&&s2.vn==='3');await ev(()=>redo());await w(500);s2=await st();ok('redo',s2.n===2&&JSON.stringify(s2.days)===JSON.stringify(s.days));
  // reorder by hand → bar goes; everything back in the boneyard → bar returns
  await ev(()=>{const a=BOARD[1].find(r=>r.t==='STRIP').sc;moveTo(a,2,'last')});await w(600);s=await st();ok('a strip moved by hand → bar gone',!s.bar);await shot('b4-moved');
  await ev(()=>{moveMany(Object.keys(S),'bone');render()});await w(600);s=await st();ok('all back in the boneyard → bar returns, nothing lit',s.bar&&s.on.length===0&&s.chips===0);
  await page.locator('#brkbar .seg button',{hasText:'Script Order'}).click();await w(500);s=await st();ok('Script Order click uses the days shown',s.n>=1&&whole(s)&&inOrder(s)&&s.on.join()==='Script Order');
  await typeIn('brkn','99');s=await st();ok('more days than scenes: one scene a day, the rest empty',s.n===99&&whole(s)&&s.days.filter(L=>L.length).length===s.nsc);
  await typeIn('brkn','4');s=await st();ok('back to 4',s.n===4&&whole(s));await shot('b5-final');
  ok('no page errors',!errs.length);
};
