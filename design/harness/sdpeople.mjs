// Stage B (3): two people on the one take log. A tracker with no On-Set access, a Script Supervisor with no Day Tracker access, both at once, and the tracker offline.
// CLOCK=12 STEPS=./sdpeople.mjs node jb.mjs out
import {device} from './dev2.mjs';
export default async (page,ok0,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);const ok=(n,c,x)=>{ok0(n,c);if(!c&&x!==undefined)console.log('   ',JSON.stringify(x).slice(0,700))};
 const pid=await ev(()=>GroveShell.handle().id);const add=async(p,name,a,ed)=>{const [uid,em]=await p.evaluate(()=>[CFAccount.user().uid,CFAccount.user().email]);await ev(async([uid,em,name,a,ed])=>{const h=GroveShell.handle();const M=Object.assign({},h.doc.members);M[uid]={n:name,e:em,r:'Crew',a,s:{},b:true,ed,ow:[]};await h.update({members:M,memberIds:[...h.doc.memberIds,uid]})},[uid,em,name,a,ed]);await w(1500)};
 const A=await device(page,{email:`trk${Date.now()}@example.com`,create:'Tess Tracker'});await add(A,'Tess Tracker',{live:'e',sched:'v',seq:'v',people:'v'},['live']);await A.open(pid);
 const B=await device(page,{email:`ss${Date.now()}@example.com`,create:'Sam Script'});await add(B,'Sam Script',{onset:'e',dpr:'v',sched:'v',seq:'v',people:'v'},['onset']);await B.open(pid);
 await A.evaluate(()=>GroveShell.tool('live','Today'));await A.waitForTimeout(2500);await B.evaluate(()=>{GroveShell.tool('onset','Continuity')});await B.waitForTimeout(2500);await B.evaluate(()=>GroveOnset.day(4));await B.waitForTimeout(600);
 const acc=await A.evaluate(()=>[GroveShell.handle().canSee('onset'),GroveShell.handle().canEdit(['live']),!!GroveShell.handle().get('os~4')]);ok('the tracker has no On-Set access',!acc[0]&&acc[1]&&!acc[2],acc);
 const L=p=>p.evaluate(()=>GroveTakes.list(GroveShell.handle(),4).filter(t=>t.s==='smp14B').map(t=>[t.n,t.c?1:0,Math.round(t.t||0),t.note||'']));
 const roll=async()=>{await A.click('.lv-roll');await A.waitForTimeout(1300);await A.click('.lv-cut');await A.waitForTimeout(700)};
 const n0=(await L(B)).length;await roll();await B.waitForTimeout(2500);let b=await L(B);ok('SY19 a take cut with no On-Set access reaches Continuity',b.length===n0+1,[n0,b,await L(A)]);
 await ev(()=>GroveShell.tool('dpr','Daily Reports'));await w(1500);{const z=[await ev(()=>GroveOnset.feed(4).takes),await L(page)];ok('and the DPR counts it',z[1].length===n0+1&&z[0]>=n0+1,z)}
 // the Script Supervisor types on it while another take is cut
 const row=B.locator('input[data-k$=":note"]');const ids=await B.evaluate(()=>GroveOnset.rec(4).takes.filter(t=>t.s==='smp14B').map(t=>t.id));const id=ids[ids.length-1];
 await B.fill(`input[data-k="${id}:note"]`,'Hand on rail');await Promise.all([B.keyboard.press('Tab'),roll()]);await B.waitForTimeout(3000);await A.waitForTimeout(500);
 b=await L(B);ok('both at once: the note and the new take are both kept',b.length===n0+2&&b.some(t=>t[3]==='Hand on rail'),b);
 // circle on the phone, then on paper
 await A.locator('.lv-tl button').last().click();await B.waitForTimeout(2500);b=await L(B);ok('a circle on the tracker shows in Continuity',b[b.length-1][1]===1,b);
 // the paper adds a take the tracker missed
 await B.evaluate(()=>GroveOnset.addTake?0:0);await B.locator('tr:has-text("Sc 14 / 14B") button:has-text("+ Take")').first().click();await A.waitForTimeout(3000);
 const la=await L(B);ok('+ Take works while the tracker runs',la.length===n0+3,la);
 // the paper take is filled by the next Cut, not doubled
 await roll();await B.waitForTimeout(2500);b=await L(B);ok('the next Cut fills that take, never a second one',b.length===n0+3,b);
 {const r=await ev(()=>[(GroveShell.handle().get('os~4').d.takes||[]).filter(t=>t.s==='smp14B').map(t=>[t.n,t.mi||0,t.note||'']),GroveTakes.list(GroveShell.handle(),4).filter(t=>t.s==='smp14B').length]);ok('where Script Desk reads takes: every one, once',r[0].length===r[1]&&new Set(r[0].map(x=>x[0])).size===r[1],r)}
 // offline: taps are kept and sent in order
 await A.context().setOffline(true);await roll();await A.waitForTimeout(400);await A.click('.lv-st:has-text("Lighting")').catch(()=>{});await A.waitForTimeout(500);const off=(await A.evaluate(()=>GroveLive.model(4).cur.tc));await A.context().setOffline(false);await B.waitForTimeout(9000);b=await L(B);ok('offline takes arrive when the signal is back',b.length===n0+4,[off,b]);
 // not shot on the tracker: out of the Script Supervisor's log, who can't open the tracker
 await A.click('tr:has(> td .lv-sh:text-is("14B")) .lv-more');await A.waitForTimeout(400);await A.click('.lv-menu div:has-text("Not shot")');await A.waitForTimeout(500);await A.click('.lv-dlg button.or');await B.waitForTimeout(3000);ok('Not Shot takes its takes out for someone with no tracker access',(await L(B)).length===0,await L(B));
 await A.click('tr.lv-gone:has(.lv-sh:text-is("14B")) .lv-more');await A.waitForTimeout(400);await A.click('.lv-menu div:has-text("Bring back")');await B.waitForTimeout(3000);b=await L(B);ok('Bring Back returns them with the note',b.length===n0+4&&b.some(t=>t[3]==='Hand on rail'),b);
 // someone who can only view
 const names=await ev(()=>GroveLive&&1).catch(()=>1);
 ok('no page errors',!errs.filter(e=>!/firestore/i.test(e)).length&&!A.errs.length&&!B.errs.length,[errs.slice(0,2),A.errs.slice(0,2),B.errs.slice(0,2)]);await A.end();await B.end()}
