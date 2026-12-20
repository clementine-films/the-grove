// 1.2 (P8): two people in the same record at once, only what changed is saved, a phone coming back online, large records.
// STEPS=./save2.mjs node jb.mjs out   (W=1280 · W=390 HH=844 · BLANK=1)
import {second} from './two.mjs';
export default async(page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms);const blank=!!process.env.BLANK;const ev=(f,x)=>page.evaluate(f,x);
  if(blank){await ev(async()=>{const id=await GroveData.create({title:'Blank',days:2,first:'2027-03-01'});await GroveShell.open(id)});await page.waitForFunction(()=>GroveShell.handle());await w(2500)}
  const M=await second(page);const q=M.p;const ev2=(f,x)=>q.evaluate(f,x);
  const raw=id=>ev(async id=>{const s=await CFAccount.db().collection('productions').doc(GroveShell.handle().id).collection('rec').doc(id).get({source:'server'});return s.exists?s.data():null},id);
  const get=id=>GroveShell.handle().get(id)?.d??null;const both=async id=>[await ev(get,id),await ev2(get,id)];
  // waits for both screens to show it (a busy machine is slow), then holds a moment to be sure it doesn't change back
  const until=async f=>{for(let i=0;i<150;i++){if(await f().catch(()=>false)){await w(2500);if(await f().catch(()=>false))return true}await w(500)}return false};
  // the same new record started by two people in the same moment
  const put=([id,ar,d])=>(GroveShell.handle().release(),0)||GroveShell.handle().put(id,{t:id.split('~')[0],ar,w:[ar],d});
  await Promise.all([ev(put,['live~77','live',{plan:null,st:{a1:{s:600}},ban:{},req:null}]),ev2(put,['live~77','live',{plan:null,st:{b1:{s:601}},ban:{m:{s:700}},req:null}])]);const t0=Date.now();
  ok('two people start the same day: both taps kept on both screens',await until(async()=>(await both('live~77')).every(x=>x&&x.st.a1&&x.st.b1&&x.ban.m)));console.log('took',Date.now()-t0);page.on('console',m=>{if(/warn|error/.test(m.type()))console.log('C',m.text().slice(0,200))});
  // the same record, different fields, same moment; then the same list
  const edit=([id,js])=>{const h=GroveShell.handle();h.release();const r=h.get(id);const d=JSON.parse(JSON.stringify(r.d));new Function('d',js)(d);return h.put(id,{t:r.t,ar:r.ar,w:r.w,d})};
  await Promise.all([ev(edit,['live~77','d.st.a1.f=610;d.takes=[{id:"t1",n:1},{id:"t2",n:2}]']),ev2(edit,['live~77','d.st.b1.f=611'])]);await until(async()=>(await both('live~77')).every(x=>x.takes&&x.st.b1.f));
  await Promise.all([ev(edit,['live~77','d.takes[0].note="Best"']),ev2(edit,['live~77','d.takes[0].len=44;d.takes.push({id:"t3",n:3})'])]);await until(async()=>(await both('live~77')).every(x=>x.takes.length===3&&x.takes[0].note&&x.takes[0].len));
  {const [a,b]=await both('live~77');ok('same record, same moment: every field kept',[a,b].every(x=>x.st.a1.f===610&&x.st.b1.f===611&&x.takes.length===3&&x.takes[0].note==='Best'&&x.takes[0].len===44));ok('both screens agree',JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort()))}
  const r0=await raw('live~77');ok('saved as the fields that changed, not the whole record',r0.f&&Object.keys(r0.f).some(k=>k.startsWith('takes/#it1/note|'))&&r0.dj==null);
  // a phone with no signal taps, someone else taps later; the phone comes back
  await M.ctx.setOffline(true);await w(500);await ev2(edit,['live~77','d.st.x={s:620};d.st.y={s:630}']);await w(2500);
  await ev(edit,['live~77','d.st.x={s:625}']);await w(2000);await M.ctx.setOffline(false);await until(async()=>(await both('live~77')).every(x=>x.st.y&&x.st.x&&x.st.x.s===625));
  {const [a,b]=await both('live~77');ok('phone back online: its tap is added, the newer tap stands',a.st.x.s===625&&b.st.x.s===625&&a.st.y&&a.st.y.s===630&&b.st.y.s===630);if(a.st.x.s!==625||!a.st.y)console.log(JSON.stringify([a.st,b.st]))}
  // removed by one while the other edits another field; undo brings back only mine
  await Promise.all([ev(edit,['live~77','delete d.st.a1']),ev2(edit,['live~77','d.st.b1.s=1'])]);ok('a removed item stays removed, the other edit kept',await until(async()=>{const [a,b]=await both('live~77');return !a.st.a1&&!b.st.a1&&a.st.b1.s===1&&b.st.b1.s===1}));
  // a removed record and a record made again
  await ev(()=>GroveShell.handle().remove('live~77'));ok('removed for both',await until(async()=>!(await ev2(get,'live~77'))));
  await ev2(put,['live~77','live',{st:{z:{s:5}}}]);ok('made again: only what is new',await until(async()=>{const [a,b]=await both('live~77');return Object.keys(a.st).join()==='z'&&Object.keys(b.st).join()==='z'&&!a.ban}));
  // a record past Firestore's size for one document: kept, an edit writes only the edit, the other person reads it
  await ev(put,['live~78','live',{big:Array.from({length:30},(_,i)=>({id:'n'+i,x:'é'.repeat(5)+'x'.repeat(40000)})),note:''}]);await until(async()=>!!(await ev2(get,'live~78')));const r1=await raw('live~78');ok('a large record is kept in pieces',r1.n>=2&&!!r1.pv);ok('the other person has all of it',(await ev2(get,'live~78'))?.big.length===30);
  await Promise.all([ev(edit,['live~78','d.note="mine"']),ev2(edit,['live~78','d.big[3].y=1'])]);await until(async()=>(await both('live~78')).every(x=>x.note==='mine'&&x.big[3].y===1));const r2=await raw('live~78');ok('an edit to it saves only the edit',r2.pv===r1.pv&&JSON.stringify(r2.f).length<400);
  {const [a,b]=await both('live~78');ok('both edits kept in the large record',[a,b].every(x=>x.note==='mine'&&x.big[3].y===1))}
  // added, then taken out again while the add is still on its way: it stays out
  await ev(put,['live~79','live',{st:{},n:0}]);await w(2500);let back=0;for(const t of [880,905,930,960]){await ev(edit,['live~79','d.st.q={s:1}']);await w(t);await ev(edit,['live~79','delete d.st.q']);if(!await until(async()=>!(await ev(get,'live~79')).st.q&&!(await ev2(get,'live~79')).st.q)){back++;console.log(t,JSON.stringify(await both('live~79')),JSON.stringify((await raw('live~79')).f))}}ok('taken out while still saving: stays out',back===0);
  // money: two lines of the same budget
  const sl=f=>f(async()=>{await GroveShell.handle().sensLoad('money')});await sl(ev);await sl(ev2);
  await ev(()=>GroveShell.handle().sensPut('bbl~t','money',{A:{2300:[{id:'l1',a:5},{id:'l2',a:6}]}}));await until(async()=>!!(await ev2(()=>GroveShell.handle().sens('bbl~t'))));
  const se=js=>{const h=GroveShell.handle();h.release();const d=JSON.parse(JSON.stringify(h.sens('bbl~t')));new Function('d',js)(d);h.sensPut('bbl~t','money',d)};
  await Promise.all([ev(se,'d.A[2300][0].a=50'),ev2(se,'d.A[2300][1].a=60')]);
  const s=async e=>e(()=>GroveShell.handle().sens('bbl~t').A[2300].map(x=>x.a).join());ok('budget: two people on two lines, both kept',await until(async()=>(await s(ev))==='50,60'&&(await s(ev2))==='50,60'));
  // refresh right after an edit
  await ev(edit,['live~78','d.note="kept"']);await ev(se,'d.A[2300][0].a=51');await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&GroveShell.handle().get('live~78'),null,{timeout:60000}).catch(async e=>{console.log('RELOAD',await ev(()=>JSON.stringify([!!window.GroveShell,!!GroveShell.handle(),GroveShell.view&&GroveShell.view(),document.body.innerText.slice(0,200),localStorage.getItem('g.at')])));throw e});await w(2500);await sl(ev);await w(1500);
  ok('refresh straight after typing: kept',(await ev(get,'live~78')).note==='kept'&&(await s(ev))==='51,60');ok('and reaches the other person',await until(async()=>(await ev2(get,'live~78')).note==='kept'&&(await s(ev2))==='51,60'));
  ok('no page errors for either',!errs.length&&!M.errs.length);if(M.errs.length)console.log(M.errs.slice(0,4).join('\n'));await M.ctx.close()}
