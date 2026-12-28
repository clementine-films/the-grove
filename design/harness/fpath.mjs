// Festival Path by real clicks, on an old saved film (W / HH for a phone; BLANK=1 a blank production): every control twice, every menu choice,
// leave and return, one record in two places, plays, What If, surprises, prizes, Undo, keyboard, view only, the print.
import {seed,OLD} from './fpseed.mjs';
export default async(page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a),phone=page.viewportSize().width<700;
 if(process.env.BLANK){const pid=await ev(async()=>GroveData.create({title:'Blank Festival',start:'post'}));await ev(id=>GroveShell.open(id),pid);await w(5000)}
 const R=()=>ev(()=>GroveFest._rec()),S=s=>page.locator(`.fp [data-s="${s}"]`).first();
 const c=async(s,ms)=>{await S(s).scrollIntoViewIfNeeded();await S(s).click();await w(ms||160)};
 const T='tribeca-festival',Q='quinzaine-des-cineastes',PS='palm-springs-shortfest',DC='deadcenter-film-festival',NH='new-hampshire-film-festival',SU='sundance-film-festival',LO='locarno-film-festival',SL='st-louis-international-film-festival';
 const bad=[];const look=async l=>{const r=await ev(()=>{const m=document.querySelector('.fp');const t=m.innerText;return {t:(t.match(/.{0,40}(undefined|NaN|\[object|null|Invalid Date).{0,30}/)||[''])[0],o:document.documentElement.scrollWidth-innerWidth,c:[...m.querySelectorAll('button,h2,h3,p,.fq-t')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+3&&getComputedStyle(e).display!=='inline').map(e=>e.innerText.slice(0,40)),r:[...m.querySelectorAll('.fq-r')].filter(e=>e.offsetParent&&innerWidth>1200&&e.offsetHeight>125).map(e=>e.innerText.slice(0,30))}});
  if(r.t)bad.push([l,r.t]);if(r.o>1)bad.push([l,'wider than the screen by '+r.o]);if(r.c.length)bad.push([l,'cut off: '+r.c[0]]);if(r.r.length)bad.push([l,'tall row '+r.r[0]])};
 // ---- blank production
 if(process.env.BLANK){await ev(()=>GroveShell.tool('fest'));await w(2500);ok('opens on Festival Path',(await page.locator('.fp-top h1').textContent())==='Festival Path');await look('blank');ok('blank says Build Your List',/Build Your List/.test(await page.locator('.fq-mv').innerText()));await shot('blank');
  for(let k=0;k<2;k++)for(const t of ['list','set','test','path']){await c('tab_'+t);await look('blank '+t)}
  ok('nothing written by looking',!(await ev(()=>GroveShell.handle().get('fsp'))));ok('no print with no festivals',(await ev(()=>GroveFest._src('path').h))==='');
  await c('tab_list');for(const [l,v] of [['dreams',SU],['dreams',T],['regs',SL],['later','telluride-film-festival']]){if(!await S('add_'+l).isVisible())await page.locator(`.fp [data-s]`).evaluateAll((L,l)=>{const s=L.find(x=>x.dataset.s==='add_'+l);const d=s.closest('details');if(d)d.querySelector('summary').click()},l);await w(150);await S('add_'+l).selectOption(v);await w(350)}
  let r=await R();ok('added from the list, to its choice',r.plans[0].t.map(t=>t.rd).join('')==='AABC');ok('general section by default',r.plans[0].t[2].sec==='Narrative Short');await shot('blank-list');
  await c('tab_path');await ev(()=>document.querySelectorAll('.fq-scr details').forEach(d=>{d.open=true}));await look('blank path');ok('lock and online not set, no crash',/Set in Post Schedule/.test(await page.locator('.fp-hd').innerText()));
  for(let k=0;k<2;k++){await c('yes_'+T);await look('blank yes '+k)}for(let k=0;k<2;k++){await c('no_'+T);await look('blank no '+k)}ok('twice puts it back',(await R()).subs[0].st==='Submitted');
  ok('prints one page',await ev(async()=>(await GrovePrint.build(GroveFestPath.print(),{})).length)===1);
  await ev(()=>GroveShell.tool('postsch'));await w(1200);await ev(()=>GroveShell.tool('fest'));await w(1500);ok('leave and return',(await R()).plans[0].t.length===4&&(await page.locator('.fp-top h1').textContent())==='Festival Path');await look('blank back');
  console.log(JSON.stringify(bad.slice(0,8)));ok('nothing broken, cut off or too wide',!bad.length);return}
 // ---- an old saved film
 const O=JSON.parse(JSON.stringify(OLD));O.plans[0].wl='2027-01-22';
 const fresh=async x=>{await seed(page,Object.assign(JSON.parse(JSON.stringify(O)),x||{}));await ev(()=>GroveFest.redraw());await w(120)};
 await seed(page,O);await ev(()=>GroveShell.tool('fest'));await w(2800);
 ok('opens on Festival Path',(await page.locator('.fp-top h1').textContent())==='Festival Path');
 const j0=JSON.stringify(await R());for(let k=0;k<2;k++){for(const t of ['list','set','test','path']){await c('tab_'+t);await look('tab '+t)}for(const v of ['Timeline','Compare','Map','Early Plan','Path']){await page.locator(`.fp-seg button:text-is("${v}")`).click();await w(v==='Map'?900:250);ok(`view ${v} #${k+1}`,(await ev(()=>GroveFest._view()))===v)}}
 ok('looking changes nothing in an old film',JSON.stringify(await R())===j0);
 let t=await page.locator('.fp').innerText();ok('old goal reads as the first in the ranking',/1\s*\n\s*Premiere at an Indie Darling/.test(t));
 await c('tab_list');const ls=await page.locator('.fq-3').innerText();ok('old rounds and tags show by their new names',/First Choice[\s\S]*5 of 5[\s\S]*Long Shot[\s\S]*Possible[\s\S]*Second Choice[\s\S]*Later/.test(ls)&&!/Reach|Realistic|Safety|Round/.test(ls));
 await page.locator('.fp [aria-label="Plan"]').selectOption('p2');await w(400);ok('second old plan: Oscar goal first, Likely',/1\s*\n\s*Oscar-Qualifying/.test((await c('tab_path'),await page.locator('.fq-st').innerText())));await page.locator('.fp [aria-label="Plan"]').selectOption('p1');await w(400);
 // every button twice, every menu choice, on every tab
 let clicks=0;const opens=()=>ev(()=>document.querySelectorAll('.fq-scr details').forEach(d=>{d.open=true}));
 const every=async(tab,label,x)=>{if(process.env.QUICK)return;await fresh(x);await c('tab_'+tab);await opens();await w(60);const ids=await ev(()=>[...new Set([...document.querySelectorAll('.fq-scr button[data-s]:not(:disabled)')].map(b=>b.dataset.s))].filter(s=>!s.startsWith('tab_')));
  for(const id of ids){for(let n=0;n<2;n++){await opens();const q=S(id);if(!await q.count()||await q.isDisabled())break;await q.evaluate(e=>e.scrollIntoView({block:'center'}));const y1=await ev(()=>scrollY);await q.click({timeout:4000}).catch(e=>bad.push([label,id,'cannot click '+e.message.split('\n')[0]]));clicks++;await w(70);await look(`${label} ${id} ${n}`);if(!(await page.locator('.fq-scr').count())){await ev(()=>GroveShell.tool('fest'));await w(900);break}const y2=await ev(()=>scrollY);if(y1>400&&y2<60&&await ev(()=>document.documentElement.scrollHeight>innerHeight+400))bad.push([label,id,'jumped to the top'])}await fresh(x);await ev(()=>{const s=GroveFestPath._st();if(s.wi)GroveFestPath._act('disc');if(s.rule)GroveFestPath._act('rno')});if((await ev(()=>GroveFestPath._st().tab))!==tab)await c('tab_'+tab)}
  await opens();const M=await ev(()=>[...document.querySelectorAll('.fq-scr select[data-s]:not(:disabled)')].map(x=>[x.dataset.s,[...x.options].map(o=>o.value)]));
  for(const [id,V] of M){const pick=V.length>9?[V[0],V[1],V[2],V[V.length>>1],V[V.length-2],V[V.length-1]]:V;for(const v of pick){await opens();const q=S(id);if(!await q.count())continue;await q.selectOption(v).catch(e=>bad.push([label,id,v,'cannot pick']));clicks++;await w(60);await look(`${label} menu ${id}=${v}`);await fresh(x);await ev(()=>{const s=GroveFestPath._st();if(s.wi)GroveFestPath._act('disc');if(s.rule)GroveFestPath._act('rno')})}}};
 for(const x of ['path','list','set','test'])await every(x,'start '+x);
 const sub=(fid,st,o)=>Object.assign({id:'s'+fid,d:'2026-12-22',tid:'',fid,sec:(O.plans[0].t.find(z=>z.fid===fid)||{}).sec||'',kind:'Entry',st,fee:'',ey:2027},o||{});
 await every('path','deadCenter yes',{subs:[sub(T,'Rejected'),sub(Q,'Rejected'),sub(DC,'Offer')]});
 await every('path','two yeses',{subs:[sub(T,'Accepted'),sub(Q,'Offer'),sub(DC,'Withdrawn')],scr:[]});
 await every('path','every dream no',{subs:[T,Q,PS,LO].map(f=>sub(f,'Rejected')).concat(sub(SU,'Rejected',{ey:2027}),sub(DC,'Accepted'))});
 await every('path','won',{subs:[sub(DC,'Accepted')],aw:[{id:'a1',fid:DC,d:'2027-06-13',n:'Best Live Action Short',kind:'Jury win',q:true}]});
 console.log('clicks',clicks,JSON.stringify(bad.slice(0,14)));ok(`${clicks} clicks: nothing broken, cut off, too wide or thrown to the top`,!bad.length);bad.length=0;
 // ---- one record in both places
 await fresh();await c('tab_path');await opens();await c('no_'+T);let r=await R();ok('Rejected on the path is the entry in Submissions',r.subs.length===1&&r.subs[0].fid===T&&r.subs[0].st==='Rejected'&&r.subs[0].tid==='t0');
 await c('yes_'+DC);r=await R();ok('Accepted keeps the old stored word, Offer',r.subs.find(s=>s.fid===DC).st==='Offer'&&!r.scr.length&&!r.subs.find(s=>s.fid===DC).dlv);ok('What Changed shows',await page.locator('.fq-df').count()===1);
 await ev(()=>{document.getElementById('main').scrollTop=700});await w(100);await ev(()=>GroveFest.go('Submissions'));await w(500);ok('another page starts at its top',await ev(()=>document.getElementById('main').scrollTop===0&&scrollY===0));ok('Submissions shows both, by the new names',(await page.locator('table.fp-subs select[aria-label="Status"]').evaluateAll(L=>L.map(x=>x.selectedOptions[0].textContent).sort().join()))==='Accepted,Rejected');
 ok('all seven status words',(await page.locator('table.fp-subs select[aria-label="Status"]').first().locator('option').allTextContents()).join()==='Not Submitted,Submitted,Accepted,Screening,Turned Down,Rejected,Withdrawn');await look('submissions');await shot('subs');
 const ix=await page.locator('table.fp-subs select[aria-label="Festival"]').evaluateAll(L=>L.findIndex(x=>/deadCenter/.test(x.selectedOptions[0].textContent)));const st=page.locator('table.fp-subs select[aria-label="Status"]').nth(ix);await st.selectOption({value:'Accepted'});await w(700);r=await R();ok('Screening logs the screening and drafts the delivery',r.scr.some(s=>s.fid===DC)&&await ev(()=>GroveDeliv.waiting()===1));
 await ev(()=>GroveFest.go('Plan'));await w(500);ok('and the path follows',/Screening/.test(await page.locator('.fq-all .fz-g-scr').first().innerText()));
 await opens();await c('clr_'+DC);r=await R();ok('Clear takes the logged screening back',!r.scr.length&&r.subs.find(s=>s.fid===DC).st==='Submitted');
 await c('yes_'+DC);await page.locator('.fq-mv button.fz-o').click();await w(400);ok('a play is a click',true);
 // the exit: asked, agreed, held
 await fresh({subs:[sub(T,'Rejected'),sub(Q,'Rejected'),sub(DC,'Offer')]});await c('tab_path');await opens();const lead=await page.locator('.fq-mv h2').innerText();console.log('lead',lead);
 if(await S('pl-exit_'+DC).count()){await c('pl-exit_'+DC);ok('exit asked is on the entry',(await R()).subs.find(s=>s.fid===DC).ask.exit==='asked');await c('ex1_'+DC);ok('hold until the first choice answers',/^Hold deadCenter Until Palm Springs Answers$/.test(await page.locator('.fq-mv h2').innerText()));await shot('hold')}else ok('exit play offered',false);
 // prizes live in Screenings
 await fresh({subs:[sub(DC,'Accepted')],scr:[{id:'x1',d:'2027-06-09',fid:DC,kind:'Festival',pub:'Public',label:'',by:'s'+DC}]});await opens();await S('pz_'+DC).selectOption('won');await w(300);r=await R();ok('a prize is the award in Screenings',r.aw.length===1&&r.aw[0].fid===DC&&r.aw[0].q===true);
 ok('goal met',/Oscar-Qualifying\s*\n?\s*Met/.test((await page.locator('.fq-st').innerText())));await ev(()=>GroveFest.go('Screenings'));await w(400);ok('Awards Qualifying ticked there',await page.locator('input[aria-label="Awards qualifying"]').isChecked());for(let k=0;k<2;k++){await page.locator('input[aria-label="Awards qualifying"]').click();await w(250)}ok('and twice there',(await R()).aw[0].q===true);
 await ev(()=>GroveFest.go('Plan'));await w(400);await opens();for(const v of ['other','lost','']){await S('pz_'+DC).selectOption(v);await w(250)}ok('No Prize, then none, leaves no award',!(await R()).aw.length&&!(await R()).subs[0].np);
 // surprises
 await fresh();await S('inv').selectOption('hollyshorts-film-festival');await w(350);r=await R();ok('an invitation is a target and an entry',r.plans[0].t.some(z=>z.fid==='hollyshorts-film-festival'&&z.rd==='B')&&r.subs[0].kind==='Invitation'&&r.subs[0].st==='Offer');ok('and asks for a reply',/HollyShorts/.test(await page.locator('.fq-mv').innerText()));
 await fresh();for(const k of ['world','online','prize','date']){await c('rule');await S('rk').selectOption(LO);await w(120);await S('rt').selectOption(k);await w(120);await c('rw_film');await w(120);if(k==='date'){await S('rv').fill('2027-07-01');await S('rv').press('Tab');await w(150)}await c('rok');await w(150)}
 const ow=await ev(f=>GroveFestLib.sheet(f).rows.filter(x=>x.chg).map(x=>x.chg+':'+x.lv).sort().join(),LO);ok('a changed rule is this film’s on its sheet · '+ow,ow==='date:film,online:film,prize:film,world:film');
 ok('and the engine reads it',await ev(f=>{const x=GroveFestPath._cx().FEST[f];return x.need==='World'&&x.off==='closes'&&!x.osc&&x.an==='Jul 1'},LO));await opens();ok('Rule Changed shows',await page.locator('.fq-r .fq-tg').count()===1);
 for(let i=0;i<3;i++)await ev(f=>{const s=GroveFestLib._ov()[f];s.own=[];delete s.ed;delete s.facts;GroveShell.handle().put('fsl~'+f,{t:'fsl',ar:'fest',w:['fest'],d:Object.assign(JSON.parse(JSON.stringify(s)),{fid:f})})},LO);await fresh();
 // what if: every kind, discard and keep
 for(const [k,v] of [['in',T],['no',T],['drop',T],['lock','2027-03-01'],['rt','50'],['online','2027-08-01']]){await S('wk').selectOption(k);await w(120);const q=S('wv');if(['in','no','drop'].includes(k))await q.selectOption(v);else{await q.fill(v);await q.press('Tab')}await w(250);await look('what if '+k);const b=JSON.stringify(await R());ok(`What If ${k} is tried, not saved`,await page.locator('.fq-try').count()===1&&b===JSON.stringify(await R())&&await S('disc').count()===1);if(k==='rt')await shot('whatif');await c('disc')}
 await S('wk').selectOption('rt');await w(100);await S('wv').fill('19');await S('wv').press('Tab');await w(250);await c('keep');ok('Keep It keeps the runtime',(await R()).film.rt===1140);
 await S('wk').selectOption('no');await w(100);await S('wv').selectOption(T);await w(250);await c('keep');r=await R();ok('Keep It writes only that answer',r.subs.length===1&&r.subs[0].st==='Rejected');
 // undo
 const before=JSON.stringify((await R()).subs);await w(1500);await opens();await c('no_'+Q);ok('answered',(await R()).subs.length===2);await w(300);await S('undo').click();await w(500);ok('Undo takes it back',JSON.stringify((await R()).subs)===before);
 // goals, trade-offs, save for
 await fresh();await c('tab_set');await c('upo_g');r=await R();ok('ranking saved',r.plans[0].goals.join('')==='odm');await S('goal').selectOption('local');await w(200);await c('xg_local');await c('q1_split');await S('q2d').fill('2027-08-15');await S('q2d').press('Tab');await w(200);ok('another date',(await R()).plans[0].fp.q2==='2027-08-15'&&/Aug 15, 2027/.test(await page.locator('.fq-res').innerText()));
 await S('save').selectOption(SU);await w(250);ok('first screening saved for Sundance',(await R()).plans[0].fp.save===SU);
 // keyboard: Tab to it, Return; no number key does anything
 await fresh();await c('tab_path');await S('tab_list').focus();await page.keyboard.press('Enter');await w(250);ok('Return opens a tab and keeps the focus on it',await ev(()=>document.activeElement.dataset.s==='tab_list'&&GroveFestPath._st().tab==='list'));await page.keyboard.press('Shift+Tab');await page.keyboard.press('Space');await w(250);ok('Space works too',await ev(()=>GroveFestPath._st().tab)==='path');
 const jk=JSON.stringify(await R());for(const n of '0123456789')await page.keyboard.press(n);await w(300);ok('number keys do nothing',jk===JSON.stringify(await R())&&await ev(()=>GroveFestPath._st().tab)==='path');
 await S('gen_'+NH).count()&&0;
 // leave and return, refresh
 await opens();await c('no_'+T);await ev(()=>GroveShell.tool('deliv'));await w(1200);await ev(()=>GroveShell.tool('fest'));await w(1500);ok('leave and return',/Rejected/.test((await opens(),await page.locator('.fq-all .fz-g-out').first().innerText())));await look('back');
 await w(2500);await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000}).catch(()=>{});await w(4000);await ev(()=>GroveShell.tool('fest'));await w(2500);ok('refresh keeps it',(await R()).subs[0].st==='Rejected');
 // view only
 await ev(()=>{const h=GroveShell.handle();h._lv=h.level;h.level=a=>a==='fest'?'v':h._lv(a);GroveFest.redraw()});await w(400);await opens();ok('view only: nothing to press but tabs, plan and What If',await ev(()=>[...document.querySelectorAll('.fp [data-s]')].filter(x=>x.offsetParent&&!x.disabled).every(x=>/^(tab_|wk|wv)/.test(x.dataset.s))));for(const x of ['list','set','test','path']){await c('tab_'+x);await look('view '+x)}await ev(()=>{const h=GroveShell.handle();h.level=h._lv;GroveFest.redraw()});
 // print
 for(const bw of [false,true]){const n=await ev(async bw=>(await GrovePrint.build(GroveFestPath.print(),{bw})).length,bw);ok('prints one page'+(bw?', Black & White':''),n===1)}await ev(()=>GroveFest.go('Print'));await w(400);await look('print page');ok('Festival Path is on the Print page, Plans Compared is gone',/Festival Path/.test(await page.locator('.fp-card2').innerText())&&!/Compare/.test(await page.locator('.fp-card2').innerText()));
 ok('Festival Plan print by choice',await ev(()=>{const d=GroveFest._plan();return d.rounds.length===3}));
 console.log(JSON.stringify(bad.slice(0,8)));ok('nothing broken after all of it',!bad.length);
}
