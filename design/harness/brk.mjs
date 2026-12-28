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
  const B='.ph1 .brkbtn';const btnOn=()=>ev(()=>{const b=document.querySelector('.ph1 .brkbtn');return b?b.classList.contains('on'):null});
  ok('nothing scheduled → button shows, bar tucked away',!s.bar&&await btnOn()===false&&s.bone===s.nsc);
  ok('button sits right after Try a scenario',await ev(()=>{const b=document.querySelector('.ph1 .brkbtn');return !!b&&/Try a scenario/i.test(b.previousElementSibling.textContent)}));
  await page.locator(B).click();await w(400);ok('click → bar opens, button lit',(await st()).bar&&await btnOn()===true);
  await page.locator(B).click();await w(400);ok('click again → bar tucked away',!(await st()).bar&&await btnOn()===false);
  await page.locator(B).click();await w(400);s=await st();
  ok('third click → bar open again',s.bar&&s.bone===s.nsc);ok('no mode lit, no day chips before anything is typed',s.on.length===0&&s.chips===0);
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
  if((process.env.W||1440)<700)await page.locator('.gz-pk-x').selectOption({label:'Calendar'});else await page.locator('.schtabs button',{hasText:'Calendar'}).click();await w(500);ok('hidden off the Board (bar and button)',!(await st()).bar&&await btnOn()===null);
  await ((process.env.W||1440)<700?page.locator('.gz-pk-x').selectOption({label:'Board'}):page.locator('.schtabs button',{hasText:'Board'}).first().click());await w(500);s2=await st();ok('back on the Board: bar, values, mode kept',s2.bar&&s2.vn===String(s.n)&&s2.on.join()==='Even'&&JSON.stringify(s2.days)===JSON.stringify(s.days));
  await page.locator('#brkppd').click();await ((process.env.W||1440)<700?page.locator('.gz-pk-x').selectOption({label:'Board'}):page.locator('.schtabs button',{hasText:'Board'}).first().click());await w(400);ok('3.5 reads back as 3 4/8 once left',(await st()).vp==='3 4/8');
  if(!blank){await ev(()=>GroveShell.tool('budget'));await w(2000);await ev(()=>GroveShell.tool('sched','Schedule'));await w(2000);await ev(()=>{page='Schedule';schTab='Board';render()});await w(600);
    s2=await st();ok('leave the tool and come back: kept',s2.bar&&s2.on.join()==='Even'&&JSON.stringify(s2.days)===JSON.stringify(s.days))}
  await w(1500);await reload();await ev(()=>{page='Schedule';schTab='Board';render()});await w(800);s2=await st();
  ok('refresh: Board and bar kept',s2.bar&&s2.on.join()==='Even'&&JSON.stringify(s2.days)===JSON.stringify(s.days)&&s2.vp==='3 4/8');
  await typeIn('brkn','3');s=await st();ok('after refresh, typing still works',s.n===3&&whole(s)&&s.on.join()==='Even');
  // undo
  await typeIn('brkn','2');s=await st();await page.locator('#brkn').blur();await ev(()=>undo());await w(500);s2=await st();ok('undo steps back one break',s2.n===3&&s2.bar&&s2.vn==='3');await ev(()=>redo());await w(500);s2=await st();ok('redo',s2.n===2&&JSON.stringify(s2.days)===JSON.stringify(s.days));
  // reorder by hand → bar goes; everything back in the boneyard → bar returns
  await ev(()=>{const a=BOARD[1].find(r=>r.t==='STRIP').sc;moveTo(a,2,'last')});await w(600);s=await st();ok('a strip moved by hand → bar and button gone',!s.bar&&await btnOn()===null);await shot('b4-moved');
  await ev(()=>{moveMany(Object.keys(S),'bone');render()});await w(600);s=await st();ok('all back in the boneyard → bar returns, nothing lit',s.bar&&s.on.length===0&&s.chips===0);
  await page.locator('#brkbar .seg button',{hasText:'Script Order'}).click();await w(500);s=await st();ok('Script Order click uses the days shown',s.n>=1&&whole(s)&&inOrder(s)&&s.on.join()==='Script Order');
  await typeIn('brkn','99');s=await st();ok('more days than scenes: one scene a day, the rest empty',s.n===99&&whole(s)&&s.days.filter(L=>L.length).length===s.nsc);
  await typeIn('brkn','4');s=await st();ok('back to 4',s.n===4&&whole(s));await shot('b5-final');
  // tuck away with a break on the Board, refresh: stays tucked, Board untouched
  const keep=JSON.stringify(s.days);await page.locator(B).click();await w(3000);await reload();await ev(()=>{page='Schedule';schTab='Board';render()});await w(800);s=await st();
  ok('tucked away survives refresh; Board untouched',!s.bar&&await btnOn()===false&&JSON.stringify(s.days)===keep);
  await page.locator(B).click();await w(400);s=await st();ok('reopen: values and mode still there',s.bar&&s.vn==='4'&&s.on.length===1&&s.chips===4);
  // ---- Boneyard: slim when empty, compact rows, fixed height that scrolls
  const bone=()=>ev(()=>{const b=document.getElementById('bonebox'),sc=b.querySelector('.bonescroll');return {h:Math.round(b.getBoundingClientRect().height),rows:b.querySelectorAll('tr.strip').length,sc:!!sc,sh:sc?sc.scrollHeight:0,ch:sc?sc.clientHeight:0,rowH:sc&&sc.querySelector('tr')?Math.round(sc.querySelector('tr').getBoundingClientRect().height):0,cells:sc&&sc.querySelector('tr')?sc.querySelector('tr').children.length:0}});
  let b=await bone();ok('empty Boneyard is one slim line',b.rows===0&&!b.sc&&b.h<=(await ev(()=>innerWidth<700)?70:40));console.log('   empty boneyard height',b.h);
  await ev(()=>{moveMany(Object.keys(S),'bone');render()});await w(600);b=await bone();
  ok('full Boneyard: compact one-line rows (scene, set, pages)',b.rows===(await st()).nsc&&b.cells===5&&b.rowH<=32);ok('capped height, scrolls',b.ch<=236&&b.sh>b.ch);console.log('   boneyard',JSON.stringify(b));await shot('b6-boneyard');
  await page.locator('#bonebox .bonehd').click();await w(400);ok('header click collapses it',(await bone()).rows===0);await page.locator('#bonebox .bonehd').click();await w(400);ok('header click again opens it',(await bone()).rows===b.rows);
  await page.locator('#bonebox tr.strip td.scn').first().click();await w(500);ok('click a Boneyard row → scene panel opens',await ev(()=>selSc!=null&&!!document.querySelector('#bonebox tr.strip.sel')));await ev(()=>{selSc=null;render()});await w(300);
  // ---- zoom: − and +, twice each way, kept on refresh; dragging still lands at a zoomed size
  const Z=()=>ev(()=>({t:(document.querySelector('.bzoom b')||{}).textContent,v:getComputedStyle(document.getElementById('main')).getPropertyValue('--bz').trim(),w:Math.round(document.querySelector('.dayblock tr.dh').getBoundingClientRect().height*100),dis:[...document.querySelectorAll('.bzoom button')].map(x=>x.disabled)}));
  let z=await Z();const w100=z.w;ok('zoom starts at 100%, + off',z.t==='100%'&&z.dis[1]===true&&z.dis[0]===false);
  await page.locator('.bzoom button').first().click();await w(300);z=await Z();ok('− → 85%, strips narrower',z.t==='85%'&&z.v==='0.85'&&z.w<w100);
  await page.locator('.bzoom button').first().click();await w(300);z=await Z();ok('− again → 70%',z.t==='70%'&&z.v==='0.7');
  await page.locator('.bzoom button').first().click();await w(300);z=await Z();ok('− → 55%, − off',z.t==='55%'&&z.dis[0]===true);await shot('b7-zoom55');
  await page.locator('.bzoom button').nth(1).click();await w(300);z=await Z();ok('+ → 70%',z.t==='70%'&&z.dis[0]===false);
  if(!(await ev(()=>innerWidth<700))){
  const first=await ev(()=>String(BONE[0]));const src=await page.locator(`#bonebox tr.strip[data-sc="${first}"] td.hd`).boundingBox();const dst=await page.locator('tr.dh[data-day="1"]').boundingBox();
  await page.mouse.move(src.x+src.width/2,src.y+src.height/2);await page.mouse.down();await page.mouse.move(src.x+40,src.y+30,{steps:4});await page.mouse.move(dst.x+200,dst.y+dst.height/2,{steps:8});await w(200);await page.mouse.up();await w(600);
  ok('drag from the Boneyard onto Day 1 at 70%',await ev(sc=>BOARD[1].some(r=>r.t==='STRIP'&&String(r.sc)===sc)&&!BONE.some(x=>String(x)===sc),first));}
  await ((process.env.W||1440)<700?page.locator('.gz-pk-x').selectOption({label:'Calendar'}):page.locator('.schtabs button',{hasText:'Calendar'}).click());await w(400);ok('zoom leaves other tabs alone',await ev(()=>getComputedStyle(document.getElementById('main')).getPropertyValue('--bz').trim()===''));
  await ((process.env.W||1440)<700?page.locator('.gz-pk-x').selectOption({label:'Board'}):page.locator('.schtabs button',{hasText:'Board'}).first().click());await w(400);ok('back on the Board: still 70%',(await Z()).t==='70%');
  await w(1200);await reload();await ev(()=>{page='Schedule';schTab='Board';render()});await w(800);z=await Z();ok('refresh keeps 70%',z.t==='70%'&&z.v==='0.7');
  await page.locator('.bzoom button').nth(1).click();await w(250);await page.locator('.bzoom button').nth(1).click();await w(300);z=await Z();ok('+ twice → 100%',z.t==='100%'&&z.v==='1'&&z.w===w100);
  // ---- the hint line is gone; keyboard works on day headers and banners as well as strips
  ok('hint line removed',await ev(()=>!document.querySelector('#main .boardbar .hint')&&!/hover a row and click/.test(main.textContent)));
  await ev(()=>{P.brk={mode:'script',src:'n',n:3};moveMany(Object.keys(S),'bone');GroveBreak.run();selSc=null;selDay=null;selB=null;MSEL=[];render()});await w(600);await page.locator('#main h1').first().click();await w(200);
  const sel=()=>ev(()=>({sc:selSc!=null?String(selSc):null,day:selDay!=null?+selDay:null,ban:selB?{d:+selB.d,i:selB.i,t:BOARD[selB.d][selB.i].t}:null,hl:!!document.querySelector('#main tr.dh.ksel'),bsel:!!document.querySelector('#main tr.ban.sel'),panel:document.getElementById('panel').classList.contains('open')}));
  const K=async k=>{await page.keyboard.press(k);await w(350)};
  await K('ArrowDown');let q=await sel();ok('↓ from nothing → Day 1 header, lit, panel open',q.day===1&&q.hl&&q.panel);
  await K('ArrowDown');q=await sel();ok('↓ → PREP banner',q.ban&&q.ban.d===1&&q.ban.t==='PREP'&&q.bsel);
  await K('ArrowDown');q=await sel();const firstSc=await ev(()=>String(BOARD[1].find(r=>r.t==='STRIP').sc));ok('↓ → first strip',q.sc===firstSc);
  await K('ArrowUp');q=await sel();ok('↑ → back on PREP',q.ban&&q.ban.t==='PREP');await K('ArrowUp');q=await sel();ok('↑ → Day 1 header again',q.day===1&&q.hl);
  await K('ArrowUp');q=await sel();ok('↑ at the very top stays put',q.day===1);
  await K('Enter');ok('Return on a day header → its first field',await ev(()=>{const a=document.activeElement;return !!a&&!!a.closest('#pp')&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA')}));await ev(()=>document.activeElement.blur());await w(200);
  // a banner: find the MEAL on Day 1 by walking down
  for(let i=0;i<12;i++){await K('ArrowDown');q=await sel();if(q.ban&&q.ban.t==='MEAL')break}
  ok('walked down to the MEAL banner',q.ban&&q.ban.t==='MEAL'&&q.ban.d===1);const mi=q.ban.i;
  await K('Alt+ArrowUp');q=await sel();ok('⌥↑ moves the banner up one row',q.ban&&q.ban.t==='MEAL'&&q.ban.i===mi-1&&q.bsel);
  await K('Alt+ArrowUp');const q2=await sel();ok('⌥↑ again moves it again (or stops under PREP)',q2.ban&&q2.ban.t==='MEAL'&&q2.ban.i<=q.ban.i&&q2.ban.i>=2);
  await K('Alt+ArrowDown');await K('Alt+ArrowDown');q=await sel();ok('⌥↓ twice brings it back down',q.ban&&q.ban.t==='MEAL'&&q.ban.i>=mi-1);
  await K('Alt+ArrowRight');q=await sel();ok('⌥→ moves the banner to Day 2',q.ban&&q.ban.t==='MEAL'&&q.ban.d===2&&await ev(()=>!BOARD[1].some(r=>r.t==='MEAL')));
  await K('Alt+ArrowLeft');q=await sel();ok('⌥← moves it back to Day 1',q.ban&&q.ban.t==='MEAL'&&q.ban.d===1);
  await K('Enter');ok('Return on a banner → its field',await ev(()=>{const a=document.activeElement;return !!a&&!!a.closest('#pp')}));await ev(()=>document.activeElement.blur());await w(200);
  const nb=await ev(()=>BOARD[1].filter(r=>r.t==='MEAL').length);await K('Backspace');q=await sel();ok('Delete removes the banner',await ev(()=>BOARD[1].filter(r=>r.t==='MEAL').length)===nb-1&&!q.ban);
  await ev(()=>undo());await w(400);ok('⌘Z brings it back',await ev(()=>BOARD[1].filter(r=>r.t==='MEAL').length)===nb);
  await ev(()=>{selB=null;selSc=null;selDay=null;const i=BOARD[1].findIndex(r=>r.t==='PREP');pickBan(1,i)});await w(300);const rows0=await ev(()=>JSON.stringify(BOARD[1].map(r=>r.t)));
  await K('Alt+ArrowDown');await K('Backspace');await K('Alt+ArrowRight');ok('PREP stays put: no move, no delete',await ev(()=>JSON.stringify(BOARD[1].map(r=>r.t)))===rows0);
  // strips still work as before
  await ev(sc=>{selB=null;pick(sc)},firstSc);await w(300);await K('ArrowDown');q=await sel();ok('strip ↓ → next row',q.sc!==firstSc||q.ban);
  await ev(sc=>{selB=null;pick(sc)},firstSc);await w(300);await K('Alt+ArrowDown');ok('strip ⌥↓ still moves the strip',await ev(sc=>{const R=BOARD[1].filter(r=>r.t==='STRIP');return String(R[0].sc)!==sc||R.length===1},firstSc));
  await K('Alt+ArrowRight');ok('strip ⌥→ still moves it to Day 2',await ev(sc=>BOARD[2].some(r=>r.t==='STRIP'&&String(r.sc)===sc),firstSc));
  await K('Backspace');ok('strip Delete still unschedules',await ev(sc=>BONE.some(x=>String(x)===sc),firstSc));
  await K('?');ok('? lists banner and day keys',await ev(()=>/banner/.test((document.querySelector('#gkHelp,.sunbox.keys')||{}).textContent||'')));await shot('b8-keys');await K('Escape');
  ok('no page errors',!errs.length);
};
