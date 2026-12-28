// Stage B (13) Part 1, NYU: CR39 CR40 CR45 CR24 CR46 CR53 CR54 CR57 CR59 CR61 (CR56 is nyu13sw.mjs, which needs the offline copy)
import fs from 'fs';
export default async(page,ok,shot,errs)=>{
 const ev=(f,a)=>page.evaluate(f,a);const W=ms=>page.waitForTimeout(ms);
 const book=async()=>{await ev(()=>GroveShell.tool('clear','Production Book'));await W(1500)};
 const row=id=>ev(id=>{const it=GrovePB.items().find(x=>x.id===id);return it?{due:it.due||'',s:GrovePB.stOf(it).s,sub:it.sub||'',ph:(it.ph||[]).length,g:it.grp||''}:null},id);
 // ---- CR39 business days
 const D=await ev(()=>({jan:GroveDates.nyuBack('2027-01-04',3),plain:GroveDates.nyuBack('2026-10-16',5),tg:GroveDates.nyuBack('2026-11-30',1),end:GroveDates.nyuBack('2030-07-08',2)}));
 ok('NYU closed days are skipped: 3 business days before Jan 4, 2027 is Dec 18, 2026 → '+D.jan,D.jan==='2026-12-18');
 ok('a plain week still counts Monday to Friday',D.plain==='2026-10-09');ok('Thanksgiving Friday is skipped',D.tg==='2026-11-25');ok('after the list ends only weekends are skipped',D.end==='2030-07-04');
 await book();
 const first=await ev(()=>GroveSpecial.day1());const setCo=v=>ev(async v=>{const h=GroveShell.handle();const s=JSON.parse(JSON.stringify(h.doc.settings||{}));s.keyDates=Object.assign({},s.keyDates,{co:v});if(!v)delete s.keyDates.co;h.doc.settings=s;render()},v);
 await setCo('');const a0=await ev(()=>[GroveSpecial.paDue(),GroveSpecial.rmDue(),GroveSpecial.prodLevel(),GroveDates.nyuBack(GroveSpecial.day1(),15),GroveDates.nyuBack(GroveSpecial.day1(),10)]);
 ok('no checkout date: advisor 15 and Risk Management 10 business days before Day 1',!first||a0[0]===a0[3]&&a0[1]===a0[4]);
 if(first){const co=await ev(f=>GroveDates.add(f,-9),first);await setCo(co);const a1=await ev(co=>[GroveSpecial.paDue(),GroveSpecial.rmDue(),GroveDates.nyuBack(co,[7,7,12,14][GroveSpecial.prodLevel()]),GroveDates.nyuBack(co,10)],co);
  ok('checkout 9 days before Day 1: whichever is earlier',a1[0]===[a0[3],a1[2]].sort()[0]&&a1[1]===[a0[4],a1[3]].sort()[0]);
  const f0=await ev(()=>GrovePB.folders()[0].due);ok('the folders show that same date',f0===a1[0]);await setCo('')}
 // SAG, intimacy
 await ev(()=>{const p=GrovePeople.all().find(p=>p.kind==='cast'&&GrovePeople.nameOf(p));if(p)GrovePeople.set(p.id,'union','SAG-AFTRA Member',1)});await book();
 const sg=await row('F5|saga');if(first)ok('a SAG-AFTRA Production Account row, 30 days before Day 1',!!sg&&sg.due===await ev(f=>GroveDates.add(f,-30),first));
 const sc=await ev(()=>{const d=Object.keys(BOARD).map(Number).sort((a,b)=>a-b).find(d=>dayBoard()[d].some(r=>r.t==='STRIP'));return {d,sc:String(dayBoard()[d].find(r=>r.t==='STRIP').sc)}});
 await ev(x=>{S[x.sc].risk=(S[x.sc].risk||[]).filter(t=>t.cat!=='intimacy').concat([{id:'t13',cat:'intimacy',sub:'b',lvl:3,note:'',src:'g'}]);saveSoon();render()},sc);await W(700);
 const ia=await row('F5|ia');ok('Intimacy Advisor Consultation is due a week before the advisor date',!!ia&&(!first||ia.due===await ev(()=>GroveDates.add(GroveSpecial.paDue(),-7))));
 // ---- CR40
 const sr=await ev(()=>{const x=GrovePB.items().find(i=>i.id==='F1|script');return {s:GrovePB.stOf(x).s,sub:x.sub,has:Object.keys(SCRIPTS).some(k=>SCRIPTS[k].text)}});console.log('script row',JSON.stringify(sr));
 if(sr.has){const p=await ev(async()=>{const o=await GrovePB.made('script');if(!o)return null;const L=await GroveForms.lib();const d=await L.PDFDocument.load(o.data);await GroveForms.pdfjs();const pdf=await pdfjsLib.getDocument({data:o.data.slice()}).promise;const T=[];for(let i=1;i<=pdf.numPages;i++){const c=await (await pdf.getPage(i)).getTextContent();T.push(c.items.map(x=>x.str).join('|'))}
    const all=T.slice(1).join('|');const nums=[...new Set(Object.keys(S).filter(k=>!S[k].cut).map(k=>scBase(k)))];let b='';for(const x of o.data)b+=String.fromCharCode(x);return {name:o.name,n:pdf.numPages,cover:T[0],miss:nums.filter(n=>!T.slice(1).some(t=>t.split('|').includes(n))),q:(all.match(/\?/g)||[]).length,src:Object.keys(SCRIPTS).filter(k=>S[k]&&!S[k].cut).map(k=>(SCRIPTS[k].text||'').split('?').length-1).reduce((x,y)=>x+y,0),b64:btoa(b)}});
  if(p){fs.writeFileSync(process.argv[2]+'/script.pdf',Buffer.from(p.b64,'base64'));console.log('script pdf',p.name.length,p.n,'pages; q',p.q,p.src)}
  ok('The Grove makes the Final Script as a PDF of text',!!p&&p.n>1);ok('every scene number is on its pages',!!p&&!p.miss.length||(console.log(p&&p.miss),false));const had=/Last Revised/.test(sr.sub);ok(had?'the cover has the revision date':'with no date held, the row says No Revision Date and isn’t Filled',!!p&&(had?/Last Revised \w+ \d+, \d{4}/.test(p.cover):/No Revision Date/.test(sr.sub)&&sr.s===0));
  ok('nothing turned into a question mark',!!p&&p.q<=p.src);
  const f=await ev(async()=>{const S0=GrovePB.zip;const o=URL.createObjectURL;await GrovePB.zip();return (GrovePB._zipFiles||[]).map(f=>f.name)});ok('the ZIP holds the Final Script',f.some(n=>/^1_Prod\. Info\/.*Final Script/.test(n)))}
 const up=(id,n)=>ev(([id,n])=>{const c=document.createElement('canvas');c.width=200;c.height=260;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,200,260);x.fillStyle='#111';x.fillText(n,20,40);GroveShell.handle().put('pbx~'+id.replace(/[^a-z0-9]+/gi,'_').slice(0,120),{t:'pbx',ar:'clear',w:['clear'],d:{u:c.toDataURL('image/png'),n,at:Date.now()-864e5*3}});render()},[id,n]);
 await up('F1|script','My Final Script.png');await book();
 const st1=await ev(()=>{const el=[...document.querySelectorAll('[data-it]')].find(x=>x.dataset.it==='F1|script');return el?el.innerText:''});ok('an uploaded script shows its name and upload date',/My Final Script/.test(st1)&&/Uploaded/.test(st1));
 await ev(()=>{const k=Object.keys(SCRIPTS).find(k=>S[k]&&!S[k].cut&&SCRIPTS[k].text);if(k){SCRIPTS[k].ch={dr:'x',at:Date.now()};render()}});
 const st2=await ev(()=>{const el=[...document.querySelectorAll('[data-it]')].find(x=>x.dataset.it==='F1|script');return el?el.innerText:''});if(sr.has)ok('and says when it is older than the draft',/Older Than the Current Draft/.test(st2));
 // ---- CR45 CR24
 const loc=await ev(()=>{const n=Object.keys(LOCS).find(n=>LOCS[n].stage==='Locked');return n||''});
 if(loc){const base=await row('F3|ph|'+loc);console.log('photos now',JSON.stringify(base));
  await ev(async n=>{const h=GroveShell.handle();let c=h.all('scand').map(r=>r).find(r=>r.d&&((r.d.loc||r.d.name)===n));window.__c=c&&c.id},loc);
  const put=k=>ev(([k,n])=>{const h=GroveShell.handle();const px='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';for(let i=1;i<=5;i++)h.put('img~t13'+i,{t:'img',ar:'people',w:['people'],d:{u:px,n:'p'+i}});
    const P0=GroveScout.photosOf,Q0=GroveScout.panelPh;window.__P0=window.__P0||P0;window.__Q0=window.__Q0||Q0;GroveScout.photosOf=m=>m===n?['img~t131','img~t132','img~t133','img~t134','img~t135'].slice(0,k):window.__P0(m);GroveScout.panelPh=m=>m===n&&k>4?['img~t135']:[];render()},[k,loc]);
  await put(2);const r2=await row('F3|ph|'+loc);await put(5);const r5=await row('F3|ph|'+loc);
  ok('2 photos: still To Do; 3 or more: Filled',r2.s===0&&r5.s===1&&r5.ph===4);
  const scl=await ev(n=>{const k=Object.keys(S).find(k=>S[k].loc===n&&!S[k].cut);if(k){S[k].risk=(S[k].risk||[]).concat([{id:'t14',cat:'heights',sub:Object.keys(GroveSpecial.RISKM.heights.subs)[0],lvl:3,note:'',src:'g'}]);S[k].ie='INT';LOCS[n].pwr=true;render()}return k},loc);
  if(scl){const x=await ev(()=>{const i=GrovePB.items().find(x=>x.id==='F2|x|heights|Location Photos');return i?{L:i.phL,n:i.ph.length,s:GrovePB.stOf(i).s}:null});ok('the Special Scene Form’s Location Photos are the same pictures',!!x&&x.L.includes(loc)&&x.n>=4);
   const bx=await row('F3|bx|'+loc);ok('a Breaker Panel Photo row, filled by the breaker box picture',!!bx&&bx.s===1&&bx.ph===1)}
  await shot('book-photos');await ev(()=>{GroveScout.photosOf=window.__P0;GroveScout.panelPh=window.__Q0;render()})}
 // ---- CR46
 const v=await ev(()=>{const i=GrovePB.items().find(x=>x.ven);return i&&i.ven});
 if(v){for(const on of [true,false,true]){await book();await ev(()=>GroveClear.tog('pbk:F4',true));await ev(()=>render());await page.locator('.pbk-g label',{hasText:'Vendor’s Own Agreement'}).first().locator('input').click();await W(300);const n=await ev(()=>GrovePB.items().filter(x=>/^F4\|va[bs]\|/.test(x.id)).map(x=>[x.id.split('|')[1],x.due||'']));ok(`Vendor’s Own Agreement ${on?'on':'off'}: ${on?'blank copy (10 business days) and signed copy':'no rows'}`,on?n.length===2&&(!first||n[0][1]===a0[4]):n.length===0)}
  await ev(()=>GroveShell.tool('sched'));await W(600);await book();ok('it stays after leaving and coming back',await ev(()=>GrovePB.items().some(x=>/^F4\|vab/.test(x.id))))}
 // ---- CR53
 const pg=async()=>ev(async d=>{const P=await GroveSheets.pagesFor(d,['_master']);return {n:P.length,cs:P.map(p=>p.innerText||p.textContent).join(' ').split('CLOSED SET').length-1,memo:P.filter(p=>p.querySelector('.cx-memo')).length,last:!!P.at(-1).querySelector('.cx-memo')}},sc.d);
 const c0=await pg();ok('the tagged scene says CLOSED SET on the call sheet',c0.cs===1&&c0.memo===0);ok('no memo yet: sending says so',/closed set/.test(await ev(d=>GroveSheets.noMemo(GroveCall.model(d)),sc.d)));
 await up('F5|csm','Closed Set Memo.png');const c1=await pg();ok('the memo is the last page',c1.memo===1&&c1.last&&c1.n===c0.n+1);ok('and nothing is said',!(await ev(d=>GroveSheets.noMemo(GroveCall.model(d)),sc.d)));
 const od=await ev(d=>Object.keys(BOARD).map(Number).find(x=>x!==d&&dayBoard()[x].some(r=>r.t==='STRIP')),sc.d);if(od)ok('another day has neither',await ev(async d=>{const P=await GroveSheets.pagesFor(d,['_master']);return !P.some(p=>/CLOSED SET/.test(p.textContent)||p.querySelector('.cx-memo'))},od));
 await ev(d=>GroveShell.tool('call','Days'),sc.d);await W(1500);
 // ---- CR54
 const kid=await ev(()=>{const cnt=k=>Object.keys(BOARD).filter(d=>dayBoard()[d].some(r=>r.t==='STRIP'&&S[r.sc]&&(S[r.sc].cast||[]).map(String).includes(String(k)))).length;const k=Object.keys(CAST).sort((a,b)=>cnt(b)-cnt(a))[0];const p=GrovePeople.castPP(k);GrovePeople.set(p.id,'minor',true,1);GrovePeople.set(p.id,'age','12',1);GrovePeople.set(p.id,'onset','',1);return {id:p.id,k,n:cnt(k)}});await W(500);
 const chk=()=>ev(()=>GroveCall.checks().filter(x=>/NYU studio|two adults/.test(x.rule)).map(x=>[x.rule.replace('Minor: ',''),x.d]));
 const hasT=()=>ev(()=>GroveCall.model(+Object.keys(BOARD)[0]).crew.some(c=>/teacher|tutor/i.test((c.titles||[]).join())));
 const L1=await chk();console.log('kid',kid.n,'days',JSON.stringify(L1),'teacher',await hasT());
 const exp=await ev(k=>{const D=Object.keys(BOARD).map(Number).sort((a,b)=>a-b).filter(d=>dayBoard()[d].some(r=>r.t==='STRIP'&&S[r.sc]&&(S[r.sc].cast||[]).map(String).includes(String(k)))&&DAYS[d].iso&&GroveDates.D0(DAYS[d].iso).getDay()%6&&!(P.cal.holidays||[]).includes(DAYS[d].iso));return D.slice(2)},kid.k);
 ok('a studio teacher is asked for from the 3rd school day: Day '+exp.join(', '),JSON.stringify(L1.filter(x=>/studio/.test(x[0])).map(x=>x[1]))===JSON.stringify(exp));
 ok('two adults is said once, with no parent named',L1.filter(x=>/two adults/.test(x[0])).length===1);ok('the Book has its Two Adults row',!!(await row('F5|two')));
 if(exp.length){await ev(d=>{DAYS[d].fix=DAYS[d].iso;P.cal.holidays=(P.cal.holidays||[]).concat([DAYS[d].iso])},exp[0]);const n=(await chk()).filter(x=>/studio/.test(x[0])).length;await ev(()=>{P.cal.holidays.pop();for(const d in DAYS)delete DAYS[d].fix});ok('a holiday in the Calendar isn’t a school day',n<exp.length||!n)}
 await ev(id=>{GroveShell.tool('people','Cast');setTimeout(()=>GrovePeople.pick(id),600)},kid.id);await W(1600);
 const cb=page.locator('label',{hasText:'School Is Out'}).locator('input');ok('School Is Out is on the child in People',await cb.count()===1);
 if(await cb.count()){for(const on of [true,false,true]){await cb.scrollIntoViewIfNeeded();await cb.click();await W(300);const n=(await chk()).filter(x=>/studio/.test(x[0])).length;ok(`School Is Out ${on?'on: no studio teacher asked for':'off: asked again'}`,on?n===0:n===exp.length)}await shot('people-child')}
 await ev(id=>GrovePeople.set(id,'onset','Dana Cole (mother)',1),kid.id);await W(300);ok('a parent on set: no two-adults line',!(await chk()).some(x=>/two adults/.test(x[0])));
 await ev(id=>{GrovePeople.set(id,'minor',false,1)},kid.id);
 // ---- CR59
 await book();await ev(()=>GroveNYUF.open('sp'));await W(900);
 const sp=await ev(()=>{const t=document.querySelector('#main').innerText;const F=GroveNYUF.def('sp');const g=id=>F.secs.flatMap(s=>s.rows).find(x=>x.id===id);const n=Object.keys(LOCS).filter(n=>LOCS[n].stage==='Locked').length;return {n,pf:(g('pf').pre()||[]).length,hl:(g('hl').pre()||[]).length,lock:/Lock a location first/.test(t)}});
 ok('police and fire list every locked place',sp.pf===sp.n&&(!sp.n||!sp.lock));
 const pfc=await ev(()=>{const e=[...document.querySelectorAll('input[aria-label^="Fire, "]')];return e.length});ok('and the Fire boxes are there to fill',pfc===sp.n);
 if(sp.n){const s0=await ev(()=>GroveNYUF.count('sp'));await ev(()=>{const R=GroveNYUF.def('sp').secs.flatMap(s=>s.rows).find(x=>x.id==='hl').pre();R.forEach((r,i)=>GroveNYUF.cell('sp','hl',i,1,''))});const s1=await ev(()=>GroveNYUF.count('sp'));await ev(()=>{const R=GroveNYUF.def('sp').secs.flatMap(s=>s.rows).find(x=>x.id==='hl').pre();R.forEach((r,i)=>GroveNYUF.cell('sp','hl',i,1,'General Hospital'))});const s2=await ev(()=>GroveNYUF.count('sp'));ok('no hospital named isn’t an answer; one for each place is',s2.a===s1.a+1)}
 const drv=await ev(()=>{const l=[...document.querySelectorAll('#main *')].find(x=>x.children.length===0&&/Accommodations for the driver/.test(x.textContent));return !!l});ok('the driver’s accommodations are asked without overnight travel',drv);await shot('safety-plan');
 // ---- CR61
 if(loc){await ev(async n=>{await GroveCosts.ready();GroveNYUF.close();GroveNYUF.open('la:'+n)},loc);await W(900);const inp=page.locator('[data-keep="nf:fee"]');if(await inp.count()){const old=await ev(n=>GroveCosts.siteFee(n),loc);await inp.fill('$1,250 a day');await inp.press('Tab');await W(500);const f1=await ev(n=>GroveCosts.siteFee(n),loc);const v1=await inp.inputValue();await inp.fill('900 flat');await inp.press('Tab');await W(500);const f2=await ev(n=>GroveCosts.siteFee(n),loc);
   ok('a fee typed on the agreement is the fee in Locations',f1&&f1.v===1250&&f1.per==='Day'&&f2.v===900&&f2.per==='Flat');ok('and shows once, as an amount: '+v1,/^1,250.*a day$/.test(v1));
   await inp.fill('Waived by the owner');await inp.press('Tab');await W(400);ok('words stay on the agreement and don’t change the fee',(await inp.inputValue())==='Waived by the owner'&&(await ev(n=>GroveCosts.siteFee(n).v,loc))===900);await inp.fill('900');await inp.press('Tab');await W(400);ok('an amount again: one home again',!/Waived/.test(await inp.inputValue()));await shot('agreement')}else ok('fee box found',false)}
 // ---- CR57
 for(let i=0;i<2;i++){await ev(()=>GroveNYUF.toSchools());await W(3500);const y=await ev(()=>{const x=document.getElementById('nyuBlanks');return x?x.getBoundingClientRect().top:null});ok('Upload in Schools lands on Blank Forms: '+Math.round(y),y!=null&&y>=0&&y<260);if(!i)await shot('schools');await ev(()=>{const s=document.scrollingElement;s.scrollTop=0;GroveHome.tab('productions')});await W(500)}
};
