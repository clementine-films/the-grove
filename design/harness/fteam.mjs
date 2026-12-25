// Festival Sheets on a shared production: creator, director, view-only, second producer, the Creator role passing on.
//   BLANK=1 STEPS=./fteam.mjs node jb.mjs out  · W=390 HH=844
import {second} from './two.mjs';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms),ev=(f,a,p)=>(p||page).evaluate(f,a),SD='sundance-film-festival',SEC='U.S. Short Films';
  const mk=t=>ev(async t=>GroveData.create({title:t,start:'pre'}),t),f1=await mk('Shared Film'),f2=await mk('Mine Alone');
  const cap=p=>ev(([f,s])=>{const r=GroveFestLib.runtime(f,s);return r&&r.cap/60},[SD,SEC],p);
  const toFest=async p=>{await ev(()=>GroveShell.tool('fest'),null,p);await w(1800);await ev(()=>GroveFest.go('Festivals'),null,p);await w(300);await p.locator('.fp-seg button:text-is("Rule Sheets")').click();await w(400);await p.locator('.fl-nb:text-is("Sundance Film Festival")').locator('visible=true').click();await w(600)};
  await ev(i=>GroveShell.open(i),f1);await w(3500);await toFest(page);
  // the creator: an edit with who confirmed it, notes, a contact, a festival of her own
  const V=(p,s)=>p.locator(s).locator('visible=true').first(),L=t=>`.fl [aria-label="${t}"]`;
  const openR=async(p,k)=>{if(!await p.locator(`.fl-rw.op:has(.fl-rb.k:text-matches("^${k}"))`).count()){await V(p,`.fl-rb.k:text-matches("^${k}")`).click();await w(400)}};
  const set=async(p,t,v)=>{const x=V(p,L(t));if(await x.evaluate(n=>n.tagName)==='SELECT')await x.selectOption(v);else{await x.fill(v);await x.press('Tab')}await w(600)};
  await openR(page,'Runtime');await set(page,'Minutes','30');
  await V(page,'.fl button:text-is("+ Rule")').click();await w(300);await set(page,'Kind','other');await set(page,'Wording','They like a short email first');await set(page,'Source type','conf');await set(page,'Contact','Dana Private');
  await V(page,'.fl-g summary:has(b:text-is("Why Go"))').click();await w(200);await set(page,'Prestige','PRIVATE NOTE');await V(page,'.fl-g summary:has(b:text-is("History"))').click();await w(200);const h=V(page,L('Add to your history'));await h.fill('PRIVATE HISTORY');await h.press('Enter');await w(500);
  await V(page,'.fl-back').click();await w(400);await V(page,'.fl button:text-is("+ Festival")').click();await w(300);await page.locator('#flNewN').locator('visible=true').fill('Backyard Shorts');await V(page,'.fl-add button:text-is("Add Festival")').click();await w(1500);
  const my=await ev(()=>Object.keys(GroveFestLib._aown())[0]);
  // everything written to the production, as anyone on it could read it
  const raw=await ev(()=>JSON.stringify(GroveShell.handle().all().map(r=>r.d)));ok('what teammates can read has no notes, contact or history',!/PRIVATE|Dana/.test(raw)&&/"min":"30"/.test(raw)&&/short email/.test(raw));
  // --- the director
  const M=await second(page,{r:'Director'});const p2=M.p;await toFest(p2);
  ok('director: sees the creator’s 30 minutes',await cap(p2)===30);ok('director: sees her added rule and festival',await ev(([f,m])=>GroveFestLib.sheet(f).rows.some(r=>/short email/.test(r.value))&&GroveFestLib.all().some(S=>S.id===m),[SD,my],p2));ok('director: no notes, contact or history on his screen',!/PRIVATE|Dana/.test(await ev(()=>document.body.innerText+[...document.querySelectorAll('input,textarea')].map(x=>x.value).join(),null,p2)));
  await openR(p2,'Runtime');ok('director: no Every Film choice',await p2.locator('.fl-rw.op .fl-seg').count()===0&&await p2.locator('.fl [aria-label="Minutes"]').isEnabled());await set(p2,'Minutes','22');await w(1200);
  ok('director’s edit: this film',await cap(p2)===22);ok('the creator sees it on this film',await cap()===22);ok('her account is unchanged',await ev(f=>Object.values(GroveFestLib._aov()[f].ed).some(x=>x.f&&x.f.min==='30'),SD));
  // ticks
  const tickOf=p=>p.locator('.fl-rw:has(.fl-rb.k:text-matches("^Prior Festivals")) input[type=checkbox]').locator('visible=true').first(),ck=p=>ev(f=>GroveFestLib.sheet(f).rows.find(r=>r.kind==='prior festivals').state==='ok',SD,p);
  await ev(f=>GroveFestLib.open(f),SD);await w(500);
  await tickOf(p2).click();await w(2800);ok('director’s tick counts on this film',await ck(p2)&&await ck()&&!((await ev(f=>GroveFestLib._aov()[f].ck||{},SD))&&Object.keys(await ev(f=>GroveFestLib._aov()[f].ck||{},SD)).length));await tickOf(p2).click();await w(2800);ok('and comes off',!await ck(p2)&&!await ck());
  await w(1600);ok('her screen follows his',!await tickOf(page).isChecked());await tickOf(page).click();await w(2800);ok('the creator’s tick reaches the director',await ck(p2));
  if(process.env.SHOTS!=='0'){await p2.screenshot({path:'fteam-director.png'})}
  // director restores, and the creator's comes back
  await openR(p2,'Runtime');const use=p2.locator('.fl-rw.op button:text-matches("^Use ")');ok('director can go back to the creator’s',await use.count()===1);await use.first().click();await w(900);ok('back to 30',await cap(p2)===30);await openR(p2,'Runtime');await set(p2,'Minutes','22');await w(900);
  // --- view only
  const role=async m=>{await ev(async([u,m])=>{const h=GroveShell.handle(),A=Object.assign({},h.doc.members);A[u]=Object.assign({},A[u],m.m);const x={members:A};if(m.owner!==undefined)x.owners=m.owner?[...h.doc.owners,u]:h.doc.owners.filter(o=>o!==u);await h.update(x)},[M.uid,m]);await w(1800);await ev(()=>{GroveFest.redraw()},null,p2);await w(600)};
  await role({m:{r:'Editor',a:{fest:'v'},ed:[]}});ok('view only: sees 22 (this film)',await cap(p2)===22);ok('view only: nothing to change',await ev(()=>{const f=[...document.querySelectorAll('.fl')].find(x=>x.offsetParent);return [...f.querySelectorAll('input:not([type=search]),select,textarea')].filter(x=>x.offsetParent&&!x.disabled&&!x.closest('.fl-top,.fl-tools')).length===0&&!/\+ Rule|Remove Rule|Restore Original/.test(f.innerText)},null,p2));
  ok('view only: a write is refused',await ev(async()=>{try{await GroveShell.handle().ref.collection('rec').doc('fsa~acct').set({t:'fsa',ar:'fest',w:['creator'],d:{uid:'x',fl:{},fo:{}}});return false}catch(x){return true}},null,p2).catch(()=>true));
  // --- a second producer (owner): this film only
  await role({m:{r:'Producer'},owner:true});await openR(p2,'Completion');ok('second producer: no Every Film choice',await p2.locator('.fl-rw.op .fl-seg').count()===0);await set(p2,'Completed after','2026-03-03');await w(1200);
  ok('second producer’s edit reaches this film',await ev(([f,s])=>GroveFestLib.completion(f,s).min,[SD,SEC])==='2026-03-03');ok('not the creator’s account',await ev(f=>!JSON.stringify(GroveFestLib._aov()[f]).includes('2026-03-03'),SD));
  // his own film has none of hers
  const hf=await ev(async()=>GroveData.create({title:'Max’s Own',start:'pre'}),null,p2);await ev(i=>GroveShell.open(i),hf,p2);await w(3500);await ev(()=>GroveShell.tool('fest'),null,p2);await w(1500);ok('his own film: The Grove’s 50',await cap(p2)===50);
  // the creator edits every film while he's elsewhere and she's in another film
  await ev(i=>GroveShell.open(i),f2);await w(3500);await toFest(page);ok('her other film: 30, not 22',await cap()===30);await openR(page,'Premiere');await set(page,'Premiere','International');await w(1500);
  await ev(i=>GroveShell.open(i),f1,p2);await w(3500);await toFest(p2);ok('an Every Film edit from her other film is on the shared film for him',await ev(([f,s])=>GroveFestLib.premiere(f,s).lvl,[SD,SEC],p2)==='International');
  await set(page,'Premiere','North American');await w(2000);ok('live, while he has it open',await ev(([f,s])=>GroveFestLib.premiere(f,s).lvl,[SD,SEC],p2)==='North American');
  // --- the Creator role passes: nothing on the film moves; the new creator's sheets take over for the rest
  await ev(()=>GroveShell.home(),null,p2);await w(1200);await ev(async()=>{await GroveFestLib.load();GroveFestLib.rule1&&0},null,p2);
  await ev(i=>GroveShell.open(i),f1);await w(3500);await toFest(page);const rd=p=>ev(([f,s])=>{const L=GroveFestLib;return JSON.stringify([L.runtime(f,s).cap,L.premiere(f,s).lvl,L.completion(f,s).min,L.sheet(f).rows.map(r=>r.kind+r.value).sort(),L.all().length])},[SD,SEC],p);const b4=await rd();
  await ev(u=>{GroveShell.team&&GroveShell.team()},M.uid);await w(900);await ev(u=>{GroveTeam.passCreator(u)},M.uid);await w(300);await page.locator('#gtPC').click();await w(3000);ok('the role passed',await ev(u=>GroveShell.handle().doc.creator===u,M.uid));
  const af=await rd();ok('her edits stay on this film: nothing moved',af===b4);if(af!==b4)console.log(b4+'\n'+af);
  await ev(i=>GroveShell.open(i),f1,p2);await w(3500);await toFest(p2);ok('the new creator sees the same',await rd(p2)===b4);await openR(p2,'Deadline');ok('and gets the Every Film choice',await p2.locator('.fl-rw.op .fl-seg').count()===1);await openR(page,'Deadline').catch(()=>{});
  await set(p2,'Notification','2026-12-25');await w(1800);ok('his Every Film edit reaches her on this film',await ev(([f,s])=>GroveFestLib.notification(f,s).d,[SD,SEC])==='2026-12-25');
  await ev(i=>GroveShell.open(i),f2);await w(3500);await ev(()=>GroveShell.tool('fest'));await w(1500);ok('her other films keep her sheets',await cap()===30&&await ev(([f,s])=>GroveFestLib.notification(f,s).d,[SD,SEC])!=='2026-12-25'&&await ev(f=>GroveFestLib._aov()[f].why.prestige,SD)==='PRIVATE NOTE');
  ok('no page errors (him)',M.errs.length===0);if(M.errs.length)console.log(M.errs[0]);ok('no page errors (her)',errs.length===0);if(errs.length)console.log(errs[0]);
}
