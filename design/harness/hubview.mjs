// Stage B (4), HB10: where every tool was: after a refresh, in a new window, by Where You Left Off, two tabs, a day that's gone.
// CLOCK=12 STEPS=./hubview.mjs node jb.mjs out
export default async function(page,ok,shot,errs){
 const w=ms=>page.waitForTimeout(ms);const ctx=page.context();
 const st=p=>p.evaluate(()=>({v:GroveShell.view(),t:GroveShell.view()==='tool'?GroveBoard.tool():null,p:GroveShell.view()==='tool'?page:'',
   on:[...document.querySelectorAll('#main button,#main a')].filter(b=>b.offsetParent&&(/(^|\s)(on|sel|cur)(\s|$)/.test(b.className)||b.getAttribute('aria-selected')==='true'||b.getAttribute('aria-pressed')==='true')).map(b=>b.textContent.trim().slice(0,20)).slice(0,9),
   h:((s=>s&&s.textContent)(document.querySelector(GroveShell.view()==='tool'?'#main h1':'#gShell h1'))||'').trim(),y:['tool'].includes(GroveShell.view())?document.getElementById('main').scrollTop:document.getElementById('gShell').scrollTop,sel:document.querySelectorAll('#main tr.on,#main tr.sel,.wrap .panel.open').length}));
 const ready=async p=>{await p.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&!GroveShell.landing(),null,{timeout:40000});await p.waitForTimeout(1900)};
 const near=(a,b)=>{const {y:x,...A}=a,{y:z,...B}=b;return JSON.stringify(A)===JSON.stringify(B)&&Math.abs(x-z)<6};
 await page.mouse.click(3,400);
 const go=async(n,fn,clicks,o={})=>{await page.evaluate(fn);await w(1200);for(const [sel,t] of clicks||[]){/* on a phone Call Sheets' days are the second picker */const pk=page.locator('.gz-pk-x').filter({visible:true});if(sel==='.wrap button'&&await pk.count()){const L=await pk.locator('option').allTextContents(),i=L.findIndex(x=>t.test(x.trim()));ok(n+': '+t+' is in the picker',i>=0);await pk.selectOption({index:i});await w(900);continue}const b=page.locator(sel).filter({hasText:t}).filter({visible:true}).first();try{await b.click({timeout:4000})}catch(e){ok(n+': '+t+' is there',false);return}await w(900)}
   if(o.scroll){await page.evaluate(y=>{const e=document.getElementById(GroveShell.view()==='tool'?'main':'gShell');e.scrollTop=y},o.scroll)}await w(700);const a=await st(page);await page.reload();await ready(page);const b=await st(page);const good=near(a,b);ok('refresh · '+n,good);if(!good)console.log('##',JSON.stringify(a),'→',JSON.stringify(b))};
 const T=(t,p)=>new Function(`GroveShell.tool('${t}','${p||''}'||undefined)`);
 await go('Hub scrolled',()=>GroveShell.hub(),[],{scroll:260});await go('Physical Production',()=>GroveShell.stage('phys'),[],{scroll:90});
 await go('Settings scrolled',()=>GroveTeam.settings(),[],{scroll:700});await go('Members & Access',()=>GroveTeam.members());
 for(const t of ['Expenses','Analysis','Cash Flow','Setup'])await go('Budget · '+t,T('budget'),[['#main button',new RegExp('^'+t)]]);
 await go('Budget · Cost Report',T('budget'),[['#main button',/^Expenses/],['#main button',/^Vendor Payments/]]);
 await go('Schedule scrolled',T('sched','Schedule'),[],{scroll:600});await go('Schedule · DOOD',T('sched','Schedule'),[['#main button',/^DOOD/]]);await go('Schedule · Calendar',T('sched','Schedule'),[['#main button',/^Calendar/]]);
 await go('Schedule · Day Schedule',T('sched','Schedule'),[['#main button',/^Day Schedule/]]);await go('Scene Data · Breakdown Sheet',T('sched','Scene Data'),[['#main button',/^(Sheet|Breakdown)/]]);await go('Elements · Cast',T('sched','Elements'),[['#main button',/^Cast/]]);
 await go('Shot List scrolled',T('seq','Shot List'),[],{scroll:500});await go('Lighting Plan',T('seq','Lighting Plan'),[]);
 await page.evaluate(()=>GroveShell.tool('seq','Day Shooting Order'));await w(900);await page.evaluate(()=>{seqDay=4;render()});await go('Day Shooting Order · Day 4',()=>{},[]);
 await go('People · Crew',T('people','Roster'),[['#main button',/^Crew/]]);await go('People · Crew, a person open',T('people','Roster'),[['#main tbody tr','Leo Marsh']]);
 await go('Casting',T('people','Casting'),[]);await go('Locations · one open',T('loc','Shooting Locations'),[['#main tbody tr','Farmhouse']]);await go('Scouting',T('loc','Scouting'),[]);
 await go('Clearances · Releases',T('clear','Releases'),[]);
 await go('Call Sheets · Day 3, Cast',T('call','Days'),[['.wrap button',/^Day 3/],['#main button',/^Cast/]]);await go('Travel · Map',T('call','Travel'),[['#main button',/^Map/]]);await go('Sheet Layout',T('call','Sheet Layout'),[]);
 await go('Day Tracker · Pace',T('live','Pace'),[]);await go('DPR · Back',T('dpr','Daily Reports'),[['#main button',/^Back/]]);await go('Continuity · Daily Log',T('onset','Continuity'),[['#main button',/^Daily/]]);
 await go('Timeline · Weeks',T('tl','Roadmap'),[['#main button',/^Weeks/]]);await go('Credits · Festival',T('credits','Credit List'),[['#main button',/^Festival/]]);await go('Festival Plan · List',T('fest','Plan'),[['#main button',/^List/]]);await go('Post Schedule',T('postsch'),[],{scroll:300});
 await go('Rights',T('rights'),[]);await go('Delivery Checklist',T('deliv'),[]);await go('Producer Hat · Status',T('hat','The Squeeze'),[['#main button',/^Status/]]);
 // twice in a row
 await page.reload();await ready(page);await page.reload();await ready(page);ok('two refreshes in a row stay put',(await st(page)).on.includes('Status'));
 // Chrome opened again: a new window, nothing of this tab left
 await page.evaluate(()=>GroveCall.open(5));await w(700);await page.locator('#main button').filter({hasText:/^Crew/}).first().click();await w(1200);const a=await st(page);
 const p2=await ctx.newPage();await p2.goto(page.url());await ready(p2);const b=await st(p2);ok('opened again in a new window: Day 5, Crew',near(a,b));if(!near(a,b))console.log('##',JSON.stringify(a),'→',JSON.stringify(b));
 // two tabs, each somewhere else: each comes back to its own
 await p2.mouse.click(3,400);await p2.evaluate(()=>GroveShell.tool('budget'));await w(1500);await p2.locator('#main button').filter({hasText:/^Setup/}).first().click();await w(1200);
 await page.reload();await ready(page);ok('two tabs: the first comes back to its own page',near(a,await st(page)));await p2.reload();await ready(p2);ok('two tabs: the second to its own',(await st(p2)).t==='budget'&&(await st(p2)).h==='Setup');
 // Where You Left Off, from the Productions page
 await p2.close();await page.mouse.click(3,400);await page.evaluate(()=>GroveShell.tool('people','Roster'));await w(900);await page.locator('#main button').filter({hasText:/^Crew/}).first().click();await w(1200);const c=await st(page);const pid=await page.evaluate(()=>GroveShell.handle().id);
 await page.evaluate(()=>GroveShell.home());await w(1500);await page.evaluate(id=>GroveShell.open(id),pid);await page.waitForSelector('#gPrompt',{timeout:30000});await page.locator('#gPrompt button').filter({hasText:/left off/i}).click();await w(2200);ok('Where You Left Off: People, Crew',near(c,await st(page)));
 // a day that's gone since
 await page.evaluate(()=>GroveCall.open(5));await w(900);await page.keyboard.press('Shift');await w(900);await page.evaluate(()=>{for(const S of [sessionStorage]){const o=JSON.parse(S.getItem('g.view'));o.v.call.day=77;S.setItem('g.view',JSON.stringify(o))}});
 await page.evaluate(()=>{const o=sessionStorage.getItem('g.view');addEventListener('pagehide',()=>sessionStorage.setItem('g.view',o))});await page.reload();await ready(page);console.log('##',JSON.stringify(await page.evaluate(()=>[GroveCall.getDay(),document.querySelector('#main h1').textContent,JSON.parse(sessionStorage.getItem('g.view')).v])));ok('a day that’s gone is left out',await page.evaluate(()=>!!DAYS[GroveCall.getDay()]&&/^Day \d/.test(document.querySelector('#main h1').textContent)));
 // a kept state that no longer draws: the page still opens
 await page.evaluate(()=>GroveShell.tool('call','Sheet Layout'));await w(900);await page.keyboard.press('Shift');await w(900);await page.evaluate(()=>{const o=JSON.parse(sessionStorage.getItem('g.view'));o.v.sheets={pv:null,slTab:{a:1}};addEventListener('pagehide',()=>sessionStorage.setItem('g.view',JSON.stringify(o)))});await page.reload();await ready(page);ok('a kept state that can’t draw is dropped',await page.evaluate(()=>document.getElementById('main').innerText.length>60));
 // opening again writes nothing
 ok('coming back saves nothing',await page.evaluate(()=>GroveShell.handle()._q.size===0));
}
