// The Schedule, Stage C 2 Part 2: two people at once on Split Scene, a light fix and Light From; then the version before reads it (8003).
//   CLOCK=12 STEPS=./schp2two.mjs node jb.mjs out   (W=390 HH=844 too)
import {second} from './two.mjs';
export default async(A,ok,shot,errs)=>{const w=ms=>A.waitForTimeout(ms),W=A.viewportSize().width;
 const until=async(p,f,a)=>{for(let i=0;i<40;i++){if(await p.evaluate(f,a))return true;await p.waitForTimeout(300)}return false};
 const press=async p=>{await p.keyboard.press('Shift');await p.waitForTimeout(150)};
 const sched=async p=>{await p.evaluate(()=>GroveShell.tool('sched'));await p.waitForTimeout(1300);await press(p);await p.evaluate(()=>{schTab='Board';go('Schedule')});await p.waitForTimeout(400)};
 await sched(A);await A.evaluate(()=>{P.cal.start=new Date(Date.now()+864e5*4).toISOString().slice(0,10);render();saveNow()});await w(3000);
 const X=await second(A),B=X.p;await sched(B);const cl=async(p,s)=>{await p.locator(s).filter({visible:true}).first().click({timeout:6000});await p.waitForTimeout(400)};
 const parts=()=>Object.entries(BOARD).flatMap(([d,R])=>R.filter(r=>r.t==='STRIP'&&String(r.sc)==='8').map(r=>[d,String(ptLab(r.sc,r.pt)),r.e8]));
 for(const r of [1,2]){
  await press(A);await A.evaluate(()=>pick('8'));await w(500);await cl(A,'[data-spo]');ok(`${r}: Split Scene is open for one`,await A.locator('.sk-sps,.sk-spw').count()>0);
  // the other person changes something else while the split is open, and the split stays as it is
  const d0=await A.evaluate(()=>JSON.stringify(GroveFix.state()));await press(B);await B.evaluate(r=>{const s=Object.keys(S).find(k=>k==='5');S[s].syn='Changed by the other '+r;render();saveNow&&saveNow()},r);ok(`${r}: the other's change arrives`,await until(A,r=>S['5'].syn==='Changed by the other '+r,r));ok(`${r}: the open split keeps its line`,await A.evaluate(()=>JSON.stringify(GroveFix.state()))===d0&&await A.locator('[data-spu]').count()>0);
  await cl(A,'[data-spu]');const pa=await A.evaluate(parts);ok(`${r}: two parts`,pa.length===2);ok(`${r}: the other sees the same parts`,await until(B,x=>JSON.stringify(Object.entries(BOARD).flatMap(([d,R])=>R.filter(r=>r.t==='STRIP'&&String(r.sc)==='8').map(r=>[d,String(ptLab(r.sc,r.pt)),r.e8])))===x,JSON.stringify(pa)));
  if(r===1)await B.screenshot({path:`${process.argv[2]}/two-other.png`});
  await press(B);await B.evaluate(()=>pick('8'));await B.waitForTimeout(500);await cl(B,'[data-spj]');ok(`${r}: the other joins them`,(await B.evaluate(parts)).length===1);ok(`${r}: one strip again for the first`,await until(A,()=>Object.values(BOARD).flat().filter(r=>r.t==='STRIP'&&String(r.sc)==='8').length===1));}
 // a fix by one, while the other edits another day's call
 await A.evaluate(()=>{selSc=null;GroveSched.light.show('7')});await w(500);await B.evaluate(()=>{selSc=null;render()});await press(B);
 const p=await A.evaluate(()=>{const b=GroveFix.plans('7',dayOf(BOARD,'7'));return b.length});ok('the ways show',p>0);await press(A);await cl(A,'[data-fxu]');await B.evaluate(()=>{DAYS[4].call=375;render();saveNow()});
 const want=await A.evaluate(()=>[dayOf(BOARD,'7'),DAYS[dayOf(BOARD,'7')].call]);ok('the fix reaches the other',await until(B,w=>dayOf(BOARD,'7')===w[0]&&DAYS[w[0]].call===w[1],want));ok('both changes are kept',await until(A,()=>DAYS[4].call===375)&&await A.evaluate(w=>dayOf(BOARD,'7')===w[0]&&DAYS[w[0]].call===w[1],want));
 // leave it split, with a typed light and a twin time, for the version before
 await press(A);await A.evaluate(()=>{schTab='Board';selSc=null;render();pick('8')});await w(400);await cl(A,'[data-spo]');await cl(A,'[data-spu]');await A.evaluate(()=>{RULES.push({t:'scene',sc:'5',op:'between',val:'9:00 AM',to:null});P.twinMin=45;render();saveNow()});await w(4000);
 const pid=await A.evaluate(()=>GroveShell.handle().id),email=await A.evaluate(()=>CFAccount.user().email),pa=await A.evaluate(parts);
 for(const port of [8003,8000]){const c=await A.context().browser().newContext({viewport:A.viewportSize(),serviceWorkers:'block'});await c.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});const o=await c.newPage(),er=[];o.on('pageerror',e=>er.push(String(e.stack||e)));await o.goto(`http://127.0.0.1:${port}/`);await o.waitForFunction(()=>window.CFAccount);await o.evaluate(e=>CFAccount.signIn(e,'testtest1').then(()=>0),email);await o.reload();await o.waitForFunction(()=>window.GroveShell&&window.GroveHome);await o.waitForTimeout(2500);await o.evaluate(id=>GroveShell.open(id),pid);await o.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc);await o.waitForTimeout(4000);await sched(o);
  const q=await o.evaluate(parts);ok(`${port===8003?'the version before':'opened again'}: both parts, same days and pages`,JSON.stringify(q.map(x=>[x[0],x[2]]))===JSON.stringify(pa.map(x=>[x[0],x[2]])));for(const t of ['Rules & Validation','Setup','Scene Data','Schedule'])await o.evaluate(t=>go(t),t);await o.evaluate(()=>{sdTab='Rules';pick('5')});await o.waitForTimeout(800);
  ok(`${port===8003?'the version before':'opened again'}: no page errors ${er.slice(0,2)}`,!er.length);await c.close()}
 errs.push(...X.errs)}
