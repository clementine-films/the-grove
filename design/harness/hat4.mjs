// Producer Hat · THE OPTION ENGINE (Dec 14): a recipe on a scene → tiles, fit, must-land, departments, holds.
// The Brief's "Try it on", every Squeeze option, and the fit lines in Scouting and Casting run through it.
// Every control twice, leave the tab / the tool and come back, refresh. Cloud harness only (never her live account).
// Run: STEPS=./hat4.mjs node jb.mjs out   (1024: W=1024 · phone: W=390 HH=844)   Blank production: BLANK=1 (see the end)
import {fixture} from './fx4.mjs';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const W=page.viewportSize().width;const phone=W<=700;
  const _ok=ok;let ne=0;ok=(n,c)=>{if(errs.length>ne){console.log('PAGE ERROR BEFORE: '+n);ne=errs.length}_ok(n,c)};
  const has=s=>page.locator(s).count().then(n=>n>0);
  const click=async(sel,n)=>{for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw new Error('click '+sel+' · '+x.message.split('\n')[0]);await w(500)}}await w(450)};
  const pick=async(sel,v)=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();await l.selectOption(v);await w(500)};
  const type=async(sel,v)=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();await l.fill(v);await w(120);await l.dispatchEvent('change');await w(450)};
  const side=()=>ev(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  const R=()=>ev(()=>GroveHat.rec());const SQ=()=>ev(()=>GroveHat.squeeze().decisions.map(d=>({id:d.id,k:d.k,rec:d.rec,why:d.recWhy||'',dec:d.dec,opts:d.opts.map(o=>({L:o.L,t:o.t,kind:o.kind,ess:o.ess||'',essK:o.essK||'',gone:o.gone||'',ask:o.askWho||'',T:(o.T||[]).map(t=>t.w),ml:(o.mlL||[]).map(m=>m.v),key:o.key}))})));
  const D=async re=>(await SQ()).find(d=>re.test(d.id));
  const reloadHat=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool&&GroveBoard.tool()==='hat'&&document.querySelector('.hb,.sqz'),null,{timeout:40000});await w(4500)};
  if(process.env.BLANK){await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Test')});await ev(()=>GroveShell.npCreate());
    await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
    await ev(()=>GroveShell.tool('hat'));await w(2500);ok('blank: The Squeeze opens clean',await has('.sqz'));
    await ev(()=>go('Producer’s Brief'));await w(900);ok('blank: the Brief opens',await has('.hb-tabs'));
    for(const r of [1,2]){await ev(()=>GroveHat.newEl());await w(700)}ok('blank: elements can be added, no fit to show yet',(await R()).el.length===2);
    ok('blank: the engine returns nothing for a scene that isn’t there',await ev(()=>GroveHat.engine('1',[{k:'bg',v:2}],{})===null));
    ok('blank: no places, no page error',await ev(()=>Array.isArray(GroveHat.places()))&&!errs.length);await ev(()=>GroveShell.tool('loc','Scouting'));await w(1800);ok('blank: Scouting opens',!errs.length);await ev(()=>GroveShell.tool('people','Casting'));await w(1800);ok('blank: Casting opens',!errs.length);return}
  await fixture(page);

  // ===== the engine itself
  const e1=await ev(()=>GroveHat.engine('12',[{k:'setups',v:1}],{ml:{0:1}}));
  ok('a oner on sc 12: a Setups tile, a Day length tile for Day 5, minutes saved',e1.tiles.some(t=>t.w==='Setups'&&/^Saves /i.test(t.cap))&&e1.tiles.some(t=>/^Day length · Day 5$/i.test(t.w)&&/✓/i.test(t.cap))&&e1.mins['5']<0);
  ok('tiles carry the number of the block that caused them',e1.tiles.find(t=>t.w==='Setups').e[0]===1);
  ok('must-land line comes back with her mark',e1.ml.length===1&&e1.ml[0].t==='June says it out loud'&&e1.ml[0].v===1);
  ok('by department, with the person asked (Camera · the DP)',e1.ck.some(c=>c[2]==='CAMERA'&&c[3]==='Priya Kaur'));
  ok('areas checked with no change are listed',e1.none.includes('Budget')&&!e1.none.includes('Schedule & Shots'));
  const e2=await ev(()=>GroveHat.engine('4',[{k:'room',v:'cand:scand~s2@Stairwell'},{k:'ie',v:'EXT'},{k:'bg',v:3}],{}));
  ok('move sc 4 to Pine Hill’s stairwell: Location, Company moves, Paperwork, Travel, Weather, Background tiles',['Location','Paperwork','Travel','Weather','Background'].every(n=>e2.tiles.some(t=>t.w===n||(n==='Weather'&&/^Weather · Day/i.test(t.w))))&&e2.tiles.some(t=>/^Company moves · Day/i.test(t.w)));
  const f=n=>e2.fit.find(x=>x.n===n)||{};
  ok('fit is a degree per criterion: travel minutes read from Scouting = Misses, the scout report line = Meets, Glass roof = Not checked',f('Within 30 min of the Crew Meet').v==='x'&&f('Within 30 min of the Crew Meet').src==='auto'&&f('Room for camera').v==='m'&&f('Glass roof').v==='');
  ok('a missed Essential never blocks: nothing held for it (only the Fixed cap may hold the added meals), the line says what it misses',e2.hold.every(h=>h.k==='lim'&&/cap, Fixed/i.test(h.t))&&e2.ess.k==='x'&&/Misses Essential “Within 30 min of the Crew Meet”/i.test(e2.ess.t));
  const e3=await ev(()=>{const d=Object.keys(BOARD).find(k=>k!=='5');return GroveHat.engine(BOARD[d].find(r=>r.t==='STRIP').sc,[{k:'day',v:'5'}],{})});
  ok('moving a scene onto the day that is already over 12 hours is HELD (a rule), with a red tile',e3.hold.length>0&&e3.tiles.some(t=>t.bad&&/^Day length · Day 5$/i.test(t.w)));
  const e4=await ev(()=>GroveHat.engine('11',[{k:'cutsc',v:''},{k:'words',v:''},{k:'other',v:'They talk in the truck instead'}],{}));
  ok('cut a scene: off the Board with its weight, a rewrite for the director, and a plain before → after tile for what fits no drawing',e4.tiles.some(t=>t.w==='The scene')&&e4.tiles.some(t=>t.w==='Script'&&/Max/i.test(t.cap))&&e4.tiles.some(t=>t.w==='Change'&&t.cap==='Not something The Grove tracks'));
  ok('a typed place can’t be read against anything: amber, Not a place The Grove knows',await ev(()=>{const r=GroveHat.engine('4',[{k:'room',v:'the stairwell'}],{});const t=r.tiles.find(x=>x.w==='Location');return t.amb&&/Not a place/i.test(t.cap)}));
  ok('every built-in kind has a recipe',await ev(()=>['trim','cut','combine','fold','after','call','fewdays','vo','merge','fewer','crowd','older','animal','setups','cheat','oneside','double','pickup','restage','inside','corner','useset','tod','avail','hear','offscr','lower','park','docked','prop','music'].every(k=>GroveHat.kindBlk(k,'4','').length>0)));
  ok('places are real: Shooting Locations and Scouting candidates with their areas',await ev(()=>{const P=GroveHat.places();return P.some(p=>p.v==='loc:Farmhouse')&&P.some(p=>p.v==='cand:scand~s2'&&p.areas.includes('Stairwell'))}));

  // ===== the Brief: a built-in kind shows its recipe and Try it on before it is added
  await ev(()=>go('Producer’s Brief'));await w(900);await ev(()=>GroveHat.tab('sc'));await w(500);await ev(()=>{GroveHat.sc(null);GroveHat.sc('4')});await w(800);
  const pan='.hb-pan';
  await pick('#hbChK','restage');ok('picking Re-stage opens its recipe with Try it on',await has('.hb-own.use .hb-blk')&&await has('.hb-own.use .hb-try .et-bar'));
  ok('the place block is a pick from real places (no typed box)',await has('.hb-own.use select[aria-label="Move to a room or location value"]')&&!(await has('.hb-own.use input[aria-label="Move to a room or location value"]')));
  await pick('.hb-own.use select[aria-label="Move to a room or location value"]','cand:scand~s2@Stairwell');
  ok('tiles drawn: Location, Paperwork, Travel, Requirements',await ev(()=>{const t=[...document.querySelectorAll('.hb-try .et-tw')].map(x=>x.textContent);return ['Location','Paperwork','Travel','Requirements'].every(n=>t.includes(n))}));
  ok('top bar: nothing held, things to look at, fit chips for the farmhouse’s requirements',await ev(()=>{const b=document.querySelector('.hb-try .et-bar');return /to look at/i.test(b.textContent)&&b.querySelectorAll('.ef-c').length===3&&!/held/i.test(b.textContent)}));
  ok('no “can’t be offered” anywhere',!(await ev(()=>/can’t be offered/i.test(document.querySelector('.hb').textContent))));
  await click('.hb-try .et-ml button');ok('must-land: Keeps it',await ev(()=>/Keeps it/i.test(document.querySelector('.hb-try .et-ml button').textContent)&&document.querySelector('.hb-try .et-ml button').classList.contains('y')));
  await click('.hb-try .et-ml button');ok('must-land again: Loses it',await ev(()=>/Loses it/i.test(document.querySelector('.hb-try .et-ml button').textContent)));
  await click('.hb-try .et-ml button');ok('must-land a third time: back to unmarked',await ev(()=>/Keeps it\?/i.test(document.querySelector('.hb-try .et-ml button').textContent)));
  await click('.hb-try .et-ml button');
  ok('an Essential is missed, so a reason is asked for',await has('#hbOvWhy'));
  await click('#hbChAdd');ok('Add without the reason: nothing agreed',(await R()).sw['4'].ch.length===0);
  await page.fill('#hbOvWhy','Max wants the stairwell’s drop');await w(200);await click('#hbChAdd');
  ok('Add with the reason: agreed with its recipe, her must-land mark and the override',await R().then(o=>{const c=o.sw['4'].ch[0];return c&&c.k==='restage'&&c.blk[0].v==='cand:scand~s2@Stairwell'&&c.ml[0]===1&&c.ov&&/Within 30 min/i.test(c.ov.rq[0])&&/drop/i.test(c.ov.why)}));
  ok('the override is logged and shows on the element; the requirement stays Essential',await R().then(o=>{const y=o.el.find(x=>x.id==='e_farm');return o.log.some(l=>/Override/i.test(l.why))&&(y.ovr||[]).length===1&&y.req.find(r=>r.id==='f2').lv==='E'}));
  ok('the agreed change shows “Agreed with an override”',await ev(()=>/Agreed with an override/i.test(document.querySelector('.hb-pan').textContent)));
  await click(pan+' .hb-sgr button:text-is("Effects")');ok('Effects opens the agreed change’s recipe',await has('.hb-own.use .hb-try'));
  await click(pan+' .hb-sgr button:text-is("Effects")');ok('Effects again closes it',!(await has('.hb-own.use')));
  await click(pan+' .hb-sgr button:text-is("Effects")');await pick('.hb-own.use select[aria-label="Move to a room or location value"]','loc:Farmhouse@FARMHOUSE – PORCH');
  ok('changing the place redraws: same place, no override needed',await ev(()=>/Same place/i.test(document.querySelector('.hb-try').textContent)&&!document.querySelector('#hbOvWhy')));
  await click('#hbChAdd');ok('Update saves the new values on the same change',await R().then(o=>o.sw['4'].ch.length===1&&o.sw['4'].ch[0].blk[0].v==='loc:Farmhouse@FARMHOUSE – PORCH'&&!o.sw['4'].ch[0].ov));
  // a kind with a number: Fewer setups on sc 12
  await w(1200);await ev(()=>GroveHat.sc('12'));await w(1200);await pick('#hbChK','crowd');ok('Thin the crowd: the count is hers to type',await has('.hb-own.use input[aria-label="Background count value"]'));
  await type('.hb-own.use input[aria-label="Background count value"]','2');ok('typing recalculates at once: a Background tile',await ev(()=>[...document.querySelectorAll('.hb-try .et-tw')].some(x=>x.textContent==='Background')));
  await click(pan+' button:text-is("Cancel")');ok('Cancel closes the recipe, nothing added',!(await has('.hb-own.use'))&&(await R()).sw['12'].ch.length===1);
  // her own change: blocks, a new place made in Scouting, things from the scene, Try it on another scene
  await pick('#hbChK','__own');ok('Your Own Change opens',await has('.hb-own:not(.use)'));
  await type('.hb-own input[aria-label="Change name"]','Move it to the stairwell');
  for(const b of ['room','ie','bg','rem'])await pick('.hb-own select[aria-label="Add a building block"]',b);
  ok('four numbered blocks',await ev(()=>document.querySelectorAll('.hb-own .hb-blk').length===4&&[...document.querySelectorAll('.hb-own .hb-blk .et-n')].map(x=>x.textContent).join('')==='1234'));
  await click('.hb-own button[aria-label="Remove block 4"]');ok('remove a block',await ev(()=>document.querySelectorAll('.hb-own .hb-blk').length===3));
  await pick('.hb-own select[aria-label="Move to a room or location value"]','__new');ok('+ New place asks for its name',await has('.hb-own .hb-blk input[aria-label="Move to a room or location value"]'));
  await page.fill('.hb-own .hb-blk input[aria-label="Move to a room or location value"]','Greene Ave stairwell');await page.keyboard.press('Enter');await w(900);
  ok('the new place is a Scouting candidate (one home) and is picked',await ev(()=>{const h=GroveBoard.handle();const c=h.all().find(r=>/^scand~/i.test(r.id)&&r.d.name==='Greene Ave stairwell');const s=document.querySelector('.hb-own select[aria-label="Move to a room or location value"]');return !!c&&c.d.stage==='Scouting'&&!!s&&s.value==='cand:'+c.id}));
  await pick('.hb-own select[aria-label="Move to a room or location value"]','cand:scand~s2@Stairwell');await pick('.hb-own select[aria-label="Interior or exterior value"]','EXT');await type('.hb-own input[aria-label="Background count value"]','4');
  await pick('.hb-own select[aria-label="Try it on"]','4');ok('Try it on sc 4: Essential missed → reason asked, Save and agree off until it’s typed',await has('#hbOvWhy')&&await ev(()=>document.getElementById('hbOwnUse').disabled));
  await pick('.hb-own select[aria-label="Try it on"]','11');ok('Try it on sc 11: no requirement touched there, Save and agree is on',await ev(()=>!document.getElementById('hbOvWhy')&&!document.getElementById('hbOwnUse').disabled&&/sc 11/i.test(document.getElementById('hbOwnUse').textContent)));
  ok('sc 11’s tiles: Background 6 → 4',await ev(()=>/6 background/i.test(document.querySelector('.hb-try').textContent)&&/4 background/i.test(document.querySelector('.hb-try').textContent)));
  await pick('.hb-own select[aria-label="Try it on"]','4');await page.fill('#hbOvWhy','A test of the override');await w(250);ok('typing the reason: Save and agree still waits only because the added meals go over the Fixed cap (E4)',await ev(()=>document.getElementById('hbOwnUse').disabled&&/cap, Fixed/i.test(document.querySelector('.hb-own').textContent)));
  await pick('.hb-own select[aria-label="Try it on"]','12');await click('.hb-own button:text-is("Save")');ok('Save keeps it as hers, for later productions',await ev(()=>(GroveData.getPersonal('_hat').own||[]).some(x=>x.n==='Move it to the stairwell'&&x.blk.length===3&&x.blk[0].v==='cand:scand~s2@Stairwell')));
  ok('it is in the kind list as yours',await ev(()=>[...document.querySelectorAll('#hbChK option')].some(x=>/Move it to the stairwell · yours/i.test(x.textContent))));
  // leave the tab and the tool, refresh
  if(page.viewportSize().width<=700){await ev(()=>GroveHat.tab('el'));await w(600);await ev(()=>GroveHat.tab('sc'));await w(600)}else{await click('.hb-tabs button:has-text("Elements")');await click('.hb-tabs button:has-text("Scenes")');}ok('tab left and re-entered',await has(pan));
  await ev(()=>GroveShell.tool('sched'));await w(1300);await ev(()=>GroveShell.tool('hat','Producer’s Brief'));await w(1800);ok('tool left and re-entered',await has('.hb-tabs'));
  await ev(()=>{GroveHat.sc(null);GroveHat.sc('4')});await w(700);await pick('#hbChK','inside');ok('after coming back the recipe still opens (Bring it inside: a place and INT)',await ev(()=>document.querySelectorAll('.hb-own.use .hb-blk').length===2));
  await pick('#hbChK','');ok('picking nothing closes it',!(await has('.hb-own.use')));
  ok('no sideways scroll in the Brief',!(await side()));await shot('e1-brief');
  await reloadHat();await ev(()=>go('Producer’s Brief'));await w(900);ok('refresh: the agreed change kept its recipe',await R().then(o=>o.sw['4'].ch[0].blk[0].v==='loc:Farmhouse@FARMHOUSE – PORCH'));

  // ===== Scouting: fit beside each place, her ranking, extra areas
  await ev(()=>GroveShell.tool('loc','Scouting'));await w(2000);await ev(()=>GroveScout.cmp('FARMHOUSE'));await w(1200);
  ok('compare: a Choice row and a Requirements row',await ev(()=>{const th=[...document.querySelectorAll('.sc-cmp th')].map(x=>x.textContent);return th.includes('Choice')&&th.includes('Requirements')}));
  ok('the fit line reads from what Scouting holds',await ev(()=>[...document.querySelectorAll('.sc-cmp .ef-line')].some(x=>/Meets \d of 3/i.test(x.textContent))));
  const cellOf=`.sc-cmp tr:has(th:text-is("Requirements")) td:nth-of-type(2)`;
  ok('travel minutes filled in by The Grove: Misses lit on Pine Hill (45 min)',await ev(()=>{const td=[...document.querySelectorAll('.sc-cmp tr')].find(r=>r.firstElementChild.textContent==='Requirements').children[2];const r=[...td.querySelectorAll('.ef-row')].find(x=>/Within 30 min/i.test(x.textContent));return !!r&&!!r.querySelector('button.on.vx')&&/45 min/i.test(r.textContent)}));
  const gl=cellOf+' .ef-row:has-text("Glass roof") .ef-seg button';
  await click(gl,1);ok('Glass roof → Close, recorded on the place',await ev(()=>GroveBoard.handle().get('scand~s2').d.fit['e_farm.f1@FARMHOUSE – KITCHEN']===undefined&&GroveBoard.handle().get('scand~s2').d.fit['e_farm.f1']==='c'));
  await click(gl,1);ok('Close again: cleared, back to Not checked',await ev(()=>!('e_farm.f1' in (GroveBoard.handle().get('scand~s2').d.fit||{}))));
  await click(gl,2);ok('Misses',await ev(()=>GroveBoard.handle().get('scand~s2').d.fit['e_farm.f1']==='x'));
  await click(gl,0);ok('Meets replaces it',await ev(()=>GroveBoard.handle().get('scand~s2').d.fit['e_farm.f1']==='m'));
  await pick('.sc-cmp select[aria-label="Choice for Pine Hill house"]','2');ok('Choice 2 on Pine Hill',await ev(()=>GroveBoard.handle().get('scand~s2').d.rank.FARMHOUSE===2));
  await pick('.sc-cmp select[aria-label="Choice for Hollow Creek farmhouse"]','2');ok('Choice 2 moves to Hollow Creek: one place per rank',await ev(()=>GroveBoard.handle().get('scand~s1').d.rank.FARMHOUSE===2&&!GroveBoard.handle().get('scand~s2').d.rank.FARMHOUSE));
  await pick('.sc-cmp select[aria-label="Choice for Hollow Creek farmhouse"]','1');await pick('.sc-cmp select[aria-label="Choice for Pine Hill house"]','2');
  await shot('e2-scout-compare');
  await ev(()=>GroveScout.rep('scand~s2'));await w(1200);
  ok('report: a Requirements group and Other areas',await ev(()=>/Requirements/i.test(document.querySelector('#main').textContent)&&!!document.querySelector('[data-areas]')&&/STAIRWELL/i.test(document.querySelector('[data-areas]').textContent)));
  await page.fill('input[aria-label="Add an area"]','Back porch');await page.keyboard.press('Enter');await w(700);ok('add an area',await ev(()=>GroveBoard.handle().get('scand~s2').d.areas.includes('Back porch')));
  await click('[data-areas] button[aria-label="Remove Back porch"]');ok('remove it',await ev(()=>!GroveBoard.handle().get('scand~s2').d.areas.includes('Back porch')));
  // Dec 21 (place requirements, agreed 12:51 AM): a requirement shared by the place is asked ONCE, whatever areas the place covers
  ok('more than one area in play: “Glass roof” is the place’s, asked once (no set-by-set picker for it)',await ev(()=>document.querySelectorAll('details.cl-g .ef-row').length&&[...document.querySelectorAll('details.cl-g .ef-row b')].filter(x=>x.textContent==='Glass roof').length===1&&!document.querySelector('details.cl-g .sc-rqh + .cl-seg, details.cl-g .sc-rqh ~ .cl-seg')));
  ok('the engine reads the place’s answer for the stairwell too',await ev(()=>GroveHat.engine('4',[{k:'room',v:'cand:scand~s2@Stairwell'}],{}).fit.find(x=>x.n==='Glass roof').v==='m'&&GroveHat.engine('4',[{k:'room',v:'cand:scand~s2'}],{}).fit.find(x=>x.n==='Glass roof').v==='m'));
  await shot('e3-scout-report');
  await ev(()=>GroveShell.tool('sched'));await w(1200);await ev(()=>GroveShell.tool('loc','Scouting'));await w(1800);await ev(()=>GroveScout.cmp('FARMHOUSE'));await w(900);
  ok('left and re-entered: answers and ranks are still there',await ev(()=>{const td=[...document.querySelectorAll('.sc-cmp tr')].find(r=>r.firstElementChild.textContent==='Requirements').children[2];return !!td.querySelector('.ef-row button.on.vm')&&document.querySelector('.sc-cmp select[aria-label="Choice for Pine Hill house"]').value==='2'}));
  ok('no sideways scroll in Scouting',!(await side()));

  // ===== Casting: fit beside each candidate; the director's Choice stays the one ranking
  await ev(()=>GroveShell.tool('people','Casting'));await w(2000);await ev(()=>{go('Casting')});await w(600);
  await ev(()=>{const b=[...document.querySelectorAll('.cl-seg button,.cs-tabs button,button')].find(x=>x.textContent.trim()==='Candidates');if(b)b.click()});await w(900);
  await ev(()=>{const b=[...document.querySelectorAll('.cs-rc')].find(x=>/MARISOL/i.test(x.textContent));if(b)b.click()});await w(900);
  ok('a fit line under each of Marisol’s candidates',await ev(()=>document.querySelectorAll('.cs-right .ef-line').length>=2&&/Meets \d of 3/i.test(document.querySelector('.cs-right .ef-line').textContent)));
  await ev(()=>{const r=[...document.querySelectorAll('.cs-right tr.r')].find(x=>/Inés Valdez/i.test(x.textContent));r&&r.click()});await w(900);
  ok('her panel has Requirements with Meets · Close · Misses',await ev(()=>document.querySelectorAll('.clp .ef-row').length===3&&document.querySelectorAll('.clp .ef-seg button').length===9));
  const sp='.clp .ef-row:has-text("Spanish-speaking") .ef-seg button';
  await click(sp,1);ok('Spanish-speaking → Close',await ev(()=>{const c=GroveBoard.handle().all().find(r=>/^cand~/i.test(r.id)&&r.d.name==='Inés Valdez');return c.d.fit['e_mari.m1']==='c'}));
  await click(sp,1);ok('again: cleared',await ev(()=>{const c=GroveBoard.handle().all().find(r=>/^cand~/i.test(r.id)&&r.d.name==='Inés Valdez');return !('e_mari.m1' in (c.d.fit||{}))}));
  await click(sp,2);ok('Misses: the line says so',await ev(()=>/misses Spanish-speaking/i.test([...document.querySelectorAll('.cs-right tr.r')].find(x=>/Inés Valdez/i.test(x.textContent)).querySelector('.ef-line').textContent)));
  await shot('e4-casting');
  ok('no sideways scroll in Casting',!(await side()));

  // ===== The Squeeze: every option through the engine
  await ev(()=>GroveShell.tool('hat','The Squeeze'));await w(2500);
  let L=await D(/^len:5$/);
  ok('Day 5 over 12 hours: the change agreed ahead comes first and is recommended',L.opts[0].kind==='agreed'&&/Fewer setups on sc 12/i.test(L.opts[0].t)&&L.rec===L.opts[0].L&&/agreed ahead comes before/i.test(L.why));
  ok('its options carry the engine’s tiles and her must-land mark',L.opts[0].T.includes('Setups')&&L.opts[0].T.some(t=>/^Day length · Day 5/i.test(t))&&L.opts[0].ml[0]===1);
  ok('order: change the scene → structure; nothing that leaves the Hard stop open',L.opts.every((o,i)=>i===0||o.kind!=='agreed')&&L.opts.every(o=>!o.gone));
  const openD=async re=>{await ev(()=>{const p=document.querySelector('.zpan [data-a="pclose"]');if(p&&innerWidth<=700)p.click();render()});await w(300);await ev(re=>{const c=[...document.querySelectorAll('.zdc')].find(x=>new RegExp(re,'i').test(x.textContent));c.scrollIntoView({block:'center'});c.click()},re);await w(900)};
  await openD('Day 5 is');
  ok('the option card shows the fit line and the must-land check',await ev(()=>{const c=document.querySelector('.zpan .zopt');return /Lands “/.test(c.textContent)&&!!c.querySelector('.gq-wy .gq-tag')}));
  ok('the recommendation gives its reason and what would change it',await ev(()=>/is recommended\./i.test(document.querySelector('.zpan .zrw').textContent)&&/This would change if/i.test(document.querySelector('.zpan .zrw').textContent)));
  await click('.zpan .zptabs button:has-text("Checks")');
  ok('Checks: tiles, departments with the person asked, and what didn’t change',await ev(()=>document.querySelectorAll('.zpan .et-t').length>=2&&/asks Priya Kaur/i.test(document.querySelector('.zpan').textContent)&&/(Checked · no change|No Change)/i.test(document.querySelector('.zpan').textContent)));
  ok('an agreed change’s must-land mark is shown, not editable here',await ev(()=>{const b=document.querySelector('.zpan .et-ml button');return !!b&&b.disabled&&/Keeps it/i.test(b.textContent)}));
  await click('.zpan [data-a="cvb"]',1);ok('Checks for option B: a Shoot day tile',await ev(()=>[...document.querySelectorAll('.zpan .et-tw')].some(x=>x.textContent==='Shoot day')));
  await click('.zpan [data-a="cvb"]',1);ok('B clicked again: still B',await ev(()=>document.querySelector('.zpan [data-a="cvb"].on').textContent==='B'));
  await shot('e5-squeeze-checks');
  await click('.zpan .zptabs button:has-text("Decide")');
  // Marisol isn't cast: the Plan B is one option, read against the role's requirements; choosing it without an Essential is an override
  let M=await D(/^cast:3$/);const pb=M.opts.find(o=>o.kind==='pb');
  ok('Marisol: the ranked second is the Plan B, one option, read against her requirements',!!pb&&/Inés Valdez \(its Plan B\)/i.test(pb.t)&&M.opts.filter(o=>/Inés/i.test(o.t)).length===1&&pb.essK==='x'&&/Misses Essential “Spanish-speaking”/i.test(pb.ess));
  ok('it ranks below what fits and is not the recommendation',M.opts.indexOf(pb)>0&&M.rec!==pb.L);
  const ds=M.opts.find(o=>o.kind==='desc');ok('beside it: changing the requirement for good is its own option',!!ds&&/Change what Marisol needs: “Spanish-speaking” becomes Preferred/i.test(ds.t));
  ok('widening the search loosens a Preferred trait only',M.opts.some(o=>/Widen the search: loosen “Non-union”/i.test(o.t)));
  await openD('Marisol isn’t cast');
  await click(`.zpan .zopt[data-l="${pb.L}"]`);ok('picking it asks for the override reason',await ev(()=>/Why you’re choosing it without “Spanish-speaking”/i.test(document.querySelector('.zpan .zcall').textContent)&&document.querySelector('.zpan [data-a="go"]').disabled));
  await page.selectOption('.zpan select[data-a="posv"]',pb.L);await w(600);
  await page.fill('.zpan input[data-a="rsn"]','Her read was the strongest; a dialect coach covers it');await w(300);ok('with Max’s view in and the reason typed, Decide is on',await ev(()=>!document.querySelector('.zpan [data-a="go"]').disabled));
  await page.locator('.zpan input[data-a="rsn"]').dispatchEvent('change');await w(500);
  await click('.zpan [data-a="go"]');await w(600);
  ok('decided with an override: logged with what was missed',await ev(()=>{const l=GroveBoard.handle().get('phs').d.log[0];return /Override · chosen without “Spanish-speaking”/i.test(l.why)&&l.miss[0]==='Spanish-speaking'}));
  ok('the element shows “Chosen with an override”; the requirement is still Essential',await R().then(o=>{const y=o.el.find(x=>x.id==='e_mari');return y.ovr.length===1&&y.ovr[0].on==='Inés Valdez'&&y.req.find(r=>r.id==='m1').lv==='E'}));
  await click('.zpan [data-a="reo"]');ok('Reopen',!(await D(/^cast:3$/)).dec);
  M=await D(/^cast:3$/);const ds2=M.opts.find(o=>o.kind==='desc');await click(`.zpan .zopt[data-l="${ds2.L}"]`);await page.selectOption('.zpan select[data-a="posv"]',ds2.L);await w(600);await click('.zpan [data-a="go"]');await w(700);
  ok('deciding “change the requirement” makes it Preferred in the Brief, logged',await R().then(o=>o.el.find(x=>x.id==='e_mari').req.find(r=>r.id==='m1').lv==='P'&&o.log.some(l=>/Essential → Preferred/i.test(l.t))));
  await click('.zpan [data-a="reo"]');
  // a scene change that isn't agreed yet needs that person's yes; her must-land marks live with the decision
  await ev(()=>{const h=GroveBoard.handle();const r=h.get('phb');const d=JSON.parse(JSON.stringify(r.d));d.sw['12'].ch=[];d.sw['12'].w=2;h.put('phb',Object.assign({},r,{d}))});await w(900);
  L=await D(/^len:5$/);const ask=L.opts.find(o=>o.kind==='asked');
  ok('with nothing agreed, The Grove’s own suggestion (weight 2 → cut the scene) is offered, dotted, Ask first · Max',!!ask&&ask.ask==='Max Reyes'&&/Cut the scene on sc 12/i.test(ask.t));
  await openD('Day 5 is');await click(`.zpan .zopt[data-l="${ask.L}"]`);
  ok('Decide waits for Max',await ev(()=>/Waiting on Max|Ask Max first/i.test(document.querySelector('.zpan [data-a="go"]').textContent)));
  await page.selectOption('.zpan select[data-a="posv"]','');await w(400);
  await click('.zpan input[data-a="askok"]');ok('“Max Reyes agrees” ticked',await ev(()=>document.querySelector('.zpan input[data-a="askok"]').checked));
  await click('.zpan input[data-a="askok"]');ok('unticked again',await ev(()=>!document.querySelector('.zpan input[data-a="askok"]').checked));
  await click('.zpan input[data-a="askok"]');
  await click('.zpan .zptabs button:has-text("Checks")');await ev(l=>{const b=[...document.querySelectorAll('.zpan [data-a="cvb"]')].find(x=>x.textContent===l);b&&b.click()},ask.L);await w(600);
  await click('.zpan .et-ml button');ok('her must-land mark on a change not yet agreed: Keeps it',await ev(()=>/Keeps it/i.test(document.querySelector('.zpan .et-ml button').textContent)));
  await click('.zpan .et-ml button');ok('again: Loses it',await ev(()=>/Loses it/i.test(document.querySelector('.zpan .et-ml button').textContent)));
  await click('.zpan .et-ml button');await click('.zpan .et-ml button');
  await click('.zpan .zptabs button:has-text("Decide")');await page.selectOption('.zpan select[data-a="posv"]',ask.L);await w(600);await click('.zpan [data-a="go"]');await w(800);
  ok('deciding it adds the change to sc 12 in the Brief, with its recipe and her mark',await R().then(o=>{const c=o.sw['12'].ch.find(x=>x.src==='decision');return !!c&&c.k==='cut'&&c.blk[0].k==='cutsc'&&c.ml[0]===1}));
  await click('.zpan [data-a="reo"]');
  // GS64 (Dec 29): Reopen takes back the note Decide wrote, so it isn't agreed any more
  ok('reopened: the change is taken back from the Brief, no longer agreed ahead',!(await D(/^len:5$/)).opts.some(o=>o.kind==='agreed'&&/Cut the scene on sc 12/i.test(o.t))&&!(await R()).sw['12'].ch.some(x=>x.src==='decision'));
  // a typed option that adds a shoot day is held by the Fixed day count
  await ev(()=>{const h=GroveBoard.handle();const r=h.get('phs');const d=JSON.parse(JSON.stringify(r?r.d:{}));d.cx=(d.cx||[]).concat([{id:'ctest',q:'s1',k:'k',t:'Did a scene not get finished?',x:'Sc 3 ran out of light',pk:{sc:'3'},f:'',o:['Reshoot it on another day','Trim the scene so it fits tomorrow','Pay for a pickup day'],by:new Date().toLocaleDateString('en-CA'),at:Date.now()}]);h.put('phs',r?Object.assign({},r,{d}):{t:'phs',ar:'hat',w:['hat'],d})});await w(900);
  const CI=await D(/^ctest$/);
  ok('a Check-In item’s options are put in the Brief’s order (the scene change first, money last)',CI.opts[0].kind==='asked'&&/Trim the scene/i.test(CI.opts[0].t)&&CI.opts.filter(o=>!o.gone).slice(-1)[0].kind==='money');
  ok('“Reshoot it on another day” is held: the shoot days are Fixed',CI.opts.some(o=>/Reshoot/i.test(o.t)&&/Fixed in the Brief/i.test(o.gone)));
  await openD('Sc 3 ran out of light');await click('.zpan .zptabs button:has-text("Checks")');
  ok('its Checks tab is no longer empty: the elements it touches, by department, with who is asked',await ev(()=>document.querySelectorAll('.zpan .zchk').length>=1&&/asks /i.test(document.querySelector('.zpan').textContent)));
  await click('.zpan .zptabs button:has-text("Decide")');
  const mo=CI.opts.find(o=>o.kind==='money'&&!o.gone);await click(`.zpan .zopt[data-l="${mo.L}"]`);
  ok('a money option with no amount asks what it costs',await has('.zpan input[data-a="amt"]'));
  await type('.zpan input[data-a="amt"]','250');ok('with the amount in, it has to be covered like the cap item',await ev(()=>/\$0 of \$250/i.test(document.querySelector('.zpan').textContent)));
  await type('.zpan input[data-a="amt"]','');ok('amount cleared: no Cover',await ev(()=>!/\$0 of \$/i.test(document.querySelector('.zpan').textContent)));
  // quick fixes and decisions name the Brief element they rest on
  ok('the unbacked-footage Hard stops and a Check-In item link to Brief elements where one exists',(await ev(()=>GroveHat.squeeze().decisions.find(d=>d.id==='ctest').els.length))>0);
  ok('no sideways scroll on The Squeeze',!(await side()));await shot('e6-squeeze');
  // leave / re-enter / refresh
  await ev(()=>GroveShell.tool('sched'));await w(1300);await ev(()=>GroveShell.tool('hat'));await w(1800);ok('tool left and re-entered: The Squeeze',await has('.sqz'));
  await reloadHat();ok('refresh: still there, engine output intact',(await D(/^len:5$/)).opts[0].T.length>0);
  ok('no page errors',!errs.length);
};
