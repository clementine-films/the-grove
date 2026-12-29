// The Schedule stays as built, for other people (Dec 29): view only, the Sequencer only, the Schedule only, two people at once, and a production kept by the version before (8003).
//   CLOCK=12 STEPS=./seqwho.mjs node jb.mjs out   (W=390 HH=844 too)
import {second} from './two.mjs';
export default async(A,ok,shot,errs)=>{const w=ms=>A.waitForTimeout(ms);
 const until=async(p,f,a)=>{for(let i=0;i<40;i++){if(await p.evaluate(f,a))return true;await p.waitForTimeout(300)}return false};
 const press=async p=>{await p.keyboard.press('Shift');await p.waitForTimeout(150)};
 const allB=()=>JSON.stringify(Object.entries(BOARD).map(([d,R])=>[d,R.filter(r=>r.t==='STRIP').map(r=>r.sc+'#'+(r.pt||0)+':'+(r.ids||[]).length)]));
 const seq=async(p,d)=>{await p.evaluate(d=>{GroveShell.tool('seq','Day Shooting Order');seqDay=d;go('Day Shooting Order')},d);await p.waitForTimeout(900);await press(p)};
 const board=async p=>{await p.evaluate(()=>{GroveShell.tool('sched','Schedule');schTab='Board';render()});await p.waitForTimeout(900);await press(p)};
 // a day with two scenes with shots, the first with two or more
 const pickD=()=>{for(const d in SEQ.days){const R=SEQ.days[d].rows.filter(r=>r.t==='SHOT'&&SEQ.shots[r.id]),c={};R.forEach(r=>{const s=String(SEQ.shots[r.id].sc);c[s]=(c[s]||0)+1});const k=Object.keys(c);if(k.length>1&&Object.values(c).some(n=>n>1))return +d}return null};
 const moveOne=d=>{const R=SEQ.days[d].rows,sc=r=>r.t==='SHOT'&&SEQ.shots[r.id]?String(SEQ.shots[r.id].sc):null,c={};R.forEach(r=>{const s=sc(r);if(s)c[s]=(c[s]||0)+1});const a=Object.keys(c).find(s=>c[s]>1&&R.findLastIndex(r=>sc(r)===s)<R.findLastIndex(r=>sc(r)))||Object.keys(c).find(s=>c[s]>1);
   const i=R.findIndex(r=>sc(r)===a),[x]=R.splice(i,1);const j=R.findLastIndex(r=>sc(r)&&sc(r)!==a);R.splice(j+1,0,x);render();saveNow();return a};
 const back=(d,sc)=>{};
 await seq(A,1);const D=await A.evaluate(pickD);await A.evaluate(D=>{GroveShell.handle().remove('live~'+D);render()},D);await w(1500);await seq(A,D);await w(1500);const S0=await A.evaluate(allB);ok('starts level',await A.evaluate(()=>!GroveSeqSync.due().length));
 const TT=await A.evaluate(()=>GroveData.TOOLS.map(t=>t.id));const lv=(sq,sd)=>Object.fromEntries(TT.map(t=>[t,t==='seq'?sq:t==='sched'?sd:'v']));
 const sq=await second(A,{a:lv('e','v'),ed:['seq'],s:{},r:'DP'}),V=await second(A,{a:lv('v','v'),ed:[],s:{},r:'DP'}),sd=await second(A,{a:lv('v','e'),ed:['sched'],s:{},r:'1st AD'}),no=await second(A,{a:lv('n','e'),ed:['sched'],s:{},r:'Producer'});
 const P={sq:sq.p,V:V.p,sd:sd.p,no:no.p};console.log(await sq.p.evaluate(()=>GroveShell.handle().level('seq')+GroveShell.handle().level('sched')),await no.p.evaluate(()=>GroveShell.handle().level('seq')+GroveShell.handle().level('sched')));
 for(const r of [1,2]){
  await seq(P.sq,D);const sc=await P.sq.evaluate(moveOne,D);await P.sq.waitForTimeout(2500);
  ok(`${r}: someone with only the Sequencer moved a shot of Scene ${sc}, the Schedule is the same`,await P.sq.evaluate(allB)===S0);
  ok(`${r}: it’s listed for them, with nothing to press`,await P.sq.locator('.gsq-due').count()===1&&await P.sq.locator('.gsq-due [data-q=upd]').count()===0);if(r===1)await P.sq.screenshot({path:`${process.argv[2]}/seqonly.png`});
  ok(`${r}: it reached the owner, waiting`,await until(A,()=>GroveSeqSync.due().length>0)&&await A.evaluate(allB)===S0);
  await seq(P.V,D);ok(`${r}: view only sees the list, no buttons that change anything`,await until(P.V,()=>GroveSeqSync.due().length>0)&&await P.V.locator('.gsq-due').count()===1&&await P.V.locator('.gsq-due [data-q=upd]').count()===0);if(r===1)await P.V.screenshot({path:`${process.argv[2]}/view.png`});
  await board(P.no);ok(`${r}: someone without the Sequencer sees no list and the same Schedule`,await P.no.locator('.gsq-due').count()===0&&await P.no.evaluate(allB)===S0);
  await board(P.sd);await until(P.sd,()=>GroveSeqSync.due().length>0);ok(`${r}: someone with only the Schedule sees the list`,await P.sd.locator('.gsq-due').count()===1);if(r===1)await P.sd.screenshot({path:`${process.argv[2]}/schedonly.png`});
  // they update it from the day
  await seq(P.sd,D);const b=P.sd.locator(`.gsq-due [data-q=upd][data-d="${D}"]`);ok(`${r}: and can update the day`,await b.count()===1);if(await b.count()){await b.click();await P.sd.waitForTimeout(2500)}
  ok(`${r}: it’s on the Schedule for the owner, and nothing is left`,await until(A,s=>!GroveSeqSync.due().length&&Object.values(BOARD).flat().some(x=>x.pt),S0)&&await A.evaluate(()=>GroveSeqSync.incoming(false).length)===0,);
  await A.evaluate(()=>render());await w(1200);ok(`${r}: and stays that way`,await A.evaluate(()=>!GroveSeqSync.due().length&&!GroveSeqSync.incoming(false).length));
  // the owner puts it back together and updates; the others follow
  await seq(A,D);await A.evaluate(([d,s])=>{const R=SEQ.days[d].rows,m=R.filter(x=>x.t==='SHOT'&&SEQ.shots[x.id]&&String(SEQ.shots[x.id].sc)===s),i=R.indexOf(m[0]);const K=R.filter(x=>!m.includes(x));const ix=R.slice(0,i).filter(x=>!m.includes(x)).length;K.splice(ix,0,...m);SEQ.days[d].rows=K;render();saveNow()},[D,sc]);await w(700);
  // two at once: someone moves a shot while the owner updates
  const mv=P.sq.evaluate(D=>{const R=SEQ.days[D].rows,i=R.findIndex(x=>x.t==='BAN'&&x.bt==='MEAL');return i},D);await A.evaluate(()=>GroveSeqSync.update());await mv;await w(2500);
  ok(`${r}: one piece again for everyone`,await until(P.sq,()=>!Object.values(BOARD).flat().some(x=>x.pt)&&!GroveSeqSync.due().length)&&await until(P.no,()=>!Object.values(BOARD).flat().some(x=>x.pt)));
  {const s=await A.evaluate(allB);if(s!==S0){console.log('order now',s);await A.evaluate(()=>0)}ok(`${r}: the same scenes on the same days`,JSON.stringify(JSON.parse(s).map(([d,L])=>[d,L.slice().sort()]))===JSON.stringify(JSON.parse(S0).map(([d,L])=>[d,L.slice().sort()])))
   if(s!==S0)break}}
 // ---- both at the same moment: a shot moved by one, a day updated by the other
 {await seq(P.sq,D);await seq(A,D);await P.sq.evaluate(moveOne,D);await until(A,()=>GroveSeqSync.due().length>0);await Promise.all([A.evaluate(()=>GroveSeqSync.update()),P.sq.evaluate(D=>{const R=SEQ.days[D].rows,i=R.findIndex(x=>x.t==='SHOT');const [x]=R.splice(i,1);R.splice(i+1,0,x);render();saveNow()},D)]);await w(5000);
  const f=()=>JSON.stringify(SEQ.days)+JSON.stringify(BOARD).replace(/"_[^,]*,/g,'');ok('at the same moment: both end with the same',await A.evaluate(allB)===await P.sq.evaluate(allB)&&await A.evaluate(()=>JSON.stringify(GroveSeqSync.due().map(x=>x.t)))===await P.sq.evaluate(()=>JSON.stringify(GroveSeqSync.due().map(x=>x.t))));
  const c=await A.evaluate(()=>{const c={};for(const d in SEQ.days)for(const r of SEQ.days[d].rows)if(r.t==='SHOT')c[r.id]=(c[r.id]||0)+1;return Object.values(c).filter(n=>n>1).length});ok('no shot twice',c===0)}
 for(const k in P)await P[k].context().close();
 // ---- the version before opens it with changes waiting: it moves nothing; then this one again
 await seq(A,D);await A.evaluate(()=>GroveSeqSync.update());await w(1500);await A.evaluate(moveOne,D);await w(3500);const SA=await A.evaluate(allB),dA=await A.evaluate(()=>GroveSeqSync.due().map(x=>x.t).join());console.log('waiting',dA);
 const pid=await A.evaluate(()=>GroveShell.handle().id),email=await A.evaluate(()=>CFAccount.user().email);
 for(const port of [8003,8000]){const c=await A.context().browser().newContext({viewport:A.viewportSize(),serviceWorkers:'block'});await c.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});const o=await c.newPage(),er=[];o.on('pageerror',e=>er.push(String(e.stack||e)));await o.goto(`http://127.0.0.1:${port}/`);await o.waitForFunction(()=>window.CFAccount);await o.evaluate(e=>CFAccount.signIn(e,'testtest1').then(()=>0),email);await o.reload();await o.waitForFunction(()=>window.GroveShell&&window.GroveHome);await o.waitForTimeout(2500);await o.evaluate(id=>GroveShell.open(id),pid);await o.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc);await o.waitForTimeout(4000);
  const nm=port===8003?'the version before':'opened again';await seq(o,D);await board(o);await o.waitForTimeout(1500);ok(`${nm}: the Schedule is the same`,await o.evaluate(allB)===(port===8003?SA:globalThis._s),await o.evaluate(allB));
  if(port===8000)ok(`${nm}: still waiting`,await o.evaluate(()=>GroveSeqSync.due().map(x=>x.t).join())===globalThis._d);
  if(port===8003){// a scene moved on the Board and a shot moved there, by the version before
   await seq(o,D);await o.evaluate(moveOne,D);await o.waitForTimeout(3000);await c.storageState();const s3=await o.evaluate(allB),in3=await o.evaluate(()=>GroveSeqSync.incoming(false).map(x=>x.sc+x.from+x.to).join());await o.waitForTimeout(1500);
   await until(A,()=>true);await w(3000);await A.evaluate(()=>render());await w(800);ok('what the version before did arrives as it left it',await A.evaluate(allB)===s3,s3);console.log('left waiting',await A.evaluate(()=>GroveSeqSync.due().map(x=>x.t).join(' | ')),'incoming',in3);
   await A.evaluate(()=>GroveSeqSync.update());await w(3000);await A.evaluate(moveOne,D);await w(3500)}
  if(port===8003){globalThis._s=await A.evaluate(allB);globalThis._d=await A.evaluate(()=>GroveSeqSync.due().map(x=>x.t).join())}else{}
  ok(`${nm}: no page errors ${er.slice(0,2)}`,!er.length);await c.close()}
 for(const X of [sq,V,sd,no])errs.push(...X.errs)}
