// 1.4 (P7): a teammate's changes arriving while Arsh Dhillon works. STEPS=./team.mjs node jb.mjs out  (W=1280 · W=390 HH=844)
import {second} from './two.mjs';
export default async(page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const phone=page.viewportSize().width<700;
  const M=await second(page);const q=M.p;const ev2=(f,x)=>q.evaluate(f,x);
  const edit=([id,js])=>{const h=GroveShell.handle();h.release();const r=h.get(id);const d=JSON.parse(JSON.stringify(r.d));new Function('d',js)(d);return h.put(id,{t:r.t,ar:r.ar,w:r.w,d})};
  const until=async f=>{for(let i=0;i<150;i++){if(await f().catch(()=>false)){await w(2500);if(await f().catch(()=>false))return true}await w(500)}return false};
  // a stage page while documents, invites and requests change
  await ev(()=>GroveTeam.members());await w(1200);await ev(()=>GroveShell.hub());await w(800);await ev(()=>GroveShell.stage('pre'));await w(800);
  const nd=async()=>ev(()=>CFAccount.db().collection('productions').doc(GroveShell.handle().id).collection('docs').add({ar:'call',title:'Day 1',cl:false,see:[],cm:[],ed:[],status:'draft',by:CFAccount.user().uid}));
  await nd();await w(1500);await nd();await w(1500);ok('a new shared document leaves her on the stage page',await ev(()=>GroveShell.view()==='stage'));
  await ev(()=>{document.getElementById('gShell').scrollTop=200});await ev2(()=>{});const y0=await ev(()=>document.getElementById('gShell').scrollTop);
  await ev(()=>{const h=GroveShell.handle();const st=Object.assign({},h.doc.settings,{company:'Clementine Films'});return h.update({settings:st})});await w(1500);ok('a settings change keeps the stage page where it was',await ev(y=>GroveShell.view()==='stage'&&Math.abs(document.getElementById('gShell').scrollTop-y)<3,y0));
  // comments: an edit half done while a comment arrives
  if(!phone){await ev(()=>GroveShell.tool('sched'));await w(2500);await page.click('.gcmB');await w(400);await page.fill('#gcmNew','Check the light here');await page.click('#gcmP [data-a="post"]');await w(1500);
    await page.click('#gcmP [data-a="edit"]');await w(200);await page.keyboard.type(' before noon');
    await ev2(()=>{const h=GroveShell.handle();h.comments.add('sched','','From Max','',[])});await w(2000);
    const c=await ev(()=>({v:document.querySelector('.q-ed textarea')?.value,f:document.activeElement===document.querySelector('.q-ed textarea'),n:/From Max/.test(document.getElementById('gcmP').textContent)}));
    ok('editing a comment: her words stay when another arrives',c.v==='Check the light here before noon'&&c.f&&c.n);
    await page.click('#gcmP [data-a="save"]');await w(1200);ok('and save',await ev(()=>/before noon/.test(document.getElementById('gcmP').textContent)));
    await page.click('#gcmP [data-a="edit"]');await page.click('#gcmP [data-a="cancel"]');await page.click('#gcmP [data-a="edit"]');ok('edit, cancel, edit again opens with the saved words',await ev(()=>document.querySelector('.q-ed textarea').value==='Check the light here before noon'));await page.click('#gcmP [data-a="cancel"]');await page.click('.gcmB')}
  else{await ev(()=>GroveShell.tool('sched'));await w(2500)}
  // the Board: two people move different scenes in the same moment
  await ev2(()=>GroveShell.tool('sched'));await w(3000);
  const st=e=>e(()=>JSON.stringify([BOARD,BONE.map(String).sort()]));
  const pick=await ev(()=>{const L=[];for(const d in BOARD)for(const r of BOARD[d])if(r.t==='STRIP'&&!r.pt)L.push([String(r.sc),+d]);return [L[0],L[L.length-1]]});
  await Promise.all([ev(s=>{GroveShell.handle().release();moveToBone(s);saveNow()},pick[0][0]),ev2(s=>{GroveShell.handle().release();moveToBone(s);saveNow()},pick[1][0])]);
  ok('two scenes moved at the same moment: both moves kept on both screens',await until(async()=>(await st(ev))===(await st(ev2))&&await ev(p=>p.every(x=>BONE.map(String).includes(x[0])),pick)));
  // a teammate's edit this page hasn't drawn yet isn't undone by hers
  const sc=await ev(()=>Object.keys(S)[0]);await ev2(s=>{S[s].syn='Max wrote this';saveNow()},sc);await w(1300);await ev(s=>{S[s].area='Porch';saveNow()},sc);
  ok('same scene, two fields: both kept',await until(async()=>await ev(s=>S[s].syn==='Max wrote this'&&S[s].area==='Porch',sc)&&await ev2(s=>S[s].syn==='Max wrote this'&&S[s].area==='Porch',sc)));
  // typing while changes keep arriving
  await ev(()=>GroveShell.tool('people'));await w(2500);await ev(()=>GroveShell.handle().sensLoad('contact'));
  const pid=await ev(()=>[...GroveShell.handle().records.values()].find(r=>r.t==='pp'&&!r.x&&GroveShell.handle().sens(r.id)).id);
  await ev2(()=>GroveShell.handle().sensLoad('contact'));await ev(id=>GrovePeople.pick(id),pid);await w(800);
  await ev2(id=>{const h=GroveShell.handle();h.release();h.sensPut(id,'contact',Object.assign({},h.sens(id),{cell:'(212) 555-0199',email:'new@example.com'}))},pid);ok('Roster: a phone number a teammate changed shows by itself',await until(()=>ev(()=>[...document.querySelectorAll('input')].some(i=>/555-0199/.test(i.value)))));
  await ev(()=>{page='Contact List';render()});await w(1500);await ev2(id=>{const h=GroveShell.handle();h.sensPut(id,'contact',Object.assign({},h.sens(id),{email:'second@example.com'}))},pid);ok('Contact List: and an email',await until(()=>ev(()=>/second@example/.test(document.getElementById('main').textContent))));
  await ev(()=>GroveShell.tool('seq'));await w(3000);
  const fld=await ev(()=>{const i=[...document.querySelectorAll('#main input,#main textarea')].find(i=>i.offsetParent&&/^(text|)$/.test(i.type||'')||i.tagName==='TEXTAREA');if(!i)return null;i.dataset.tt=1;return 1});
  if(fld){await page.click('[data-tt]');await page.keyboard.press('Meta+a');
    for(let k=0;k<8;k++){await page.keyboard.type('ab');await ev2(([s,k])=>{S[s].syn='Max '+k;saveNow()},[sc,k]);await w(500)}
    const r=await ev(()=>{const a=document.activeElement;return [a.tagName,a.value]});ok('typing in the Shot List while a teammate keeps changing things: nothing lost, cursor stays',/INPUT|TEXTAREA/.test(r[0])&&/(ab){8}$/.test(r[1]));if(!/(ab){8}/.test(r[1]))console.log(r)}
  await w(2500);ok('no page errors for either',!errs.length&&!M.errs.length);if(M.errs.length)console.log(M.errs.slice(0,3).join('\n'));await shot('team');await M.ctx.close()}
