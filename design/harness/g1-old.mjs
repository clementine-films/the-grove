// G1: a production saved by the version before G1 (a copy served on :8003), opened in this one (:8000). Same test account. Nothing may
// change by itself, nothing may ask; then real changes there arrive as they should. node g1-old.mjs out (W, HH)
import {chromium} from 'playwright-core';import fs from 'fs';
const out=process.argv[2]||'g1o';fs.mkdirSync(out,{recursive:true});const W=+(process.env.W||1440),HH=+(process.env.HH||900);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});let pass=0,fail=0;const errs=[];const ok=(n,c,x)=>{c?pass++:fail++;console.log(c?'ok':'FAIL',n,c||x===undefined?'':JSON.stringify(x))};
const ctx=await b.newContext({viewport:{width:W,height:HH},serviceWorkers:'block',hasTouch:W<700,isMobile:W<700});await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
await ctx.route(/fonts\.googleapis|fonts\.gstatic|www\.google\.com|firebaseio\.com|tile\.openstreetmap|arcgisonline|nominatim|open-meteo|github\.io/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
const email=`old${Date.now()}@example.com`;
const open=async(port,make)=>{const p=await ctx.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>errs.push(port+' '+String(e.stack||e)));await p.goto(`http://127.0.0.1:${port}/`);await p.waitForFunction(()=>window.CFAccount);await p.evaluate(async([e,m])=>{await (m?CFAccount.create(e,'testtest1','Arsh'):CFAccount.signIn(e,'testtest1'))},[email,make]);await p.reload();await p.waitForFunction(()=>window.GroveHome&&window.GroveShell);await p.waitForTimeout(2500);return p};
const HELP=()=>{window.LT=(n,w,role)=>({n,w,role,gel:'',mod:'',int:100,k:3200,mt:'C-stand'});window.PUT=()=>{const h=GroveBoard.handle();PLAN.up=Date.now();h.put('sp~plan1',{t:'spsrc',ar:'seq',w:['seq'],d:JSON.parse(JSON.stringify(PLAN))});render()};window.SU=id=>PLAN.scenes.flatMap(c=>c.setups).find(s=>s.id===id);window.X=n=>Object.values(SEQ.shots).find(x=>String(x.sc)+x.sh===n)};
// since G2 a fixture has an id and a plan's row its units: neither is a change to what was typed
const SNAP=()=>JSON.stringify([Object.keys(SEQ.key).sort().map(L=>[L,SEQ.key[L].rows.map(r=>[r.role,(r.fix||[]).map(f=>[f.n,f.q]),r.grip,r.gel,r.dim,r.mount,r.pwr]),!!SEQ.key[L].turn,(SEQ.key[L].sp||{}).su]),Object.values(SEQ.shots).map(x=>[x.id,x.sc,x.sh,x.light,x.act,x.type,x.lens,x.cast]).sort()]);
try{
let O=await open(8003,true);const pid=await (async()=>{await O.evaluate(()=>GroveHome.sample());await O.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'));await O.waitForTimeout(4000);return O.evaluate(()=>GroveShell.handle().id)})();
await O.evaluate(()=>GroveShell.tool('seq','Lighting Plan'));await O.waitForTimeout(2000);await O.evaluate(HELP);
ok('that copy is the version before G1',await O.evaluate(()=>!window.GroveAlone&&!GroveSPI.suggested));
await O.evaluate(async()=>{window.PLAN={id:'plan1',title:'Plot',by:'Dana',scenes:[{id:'c6',num:'6',head:'INT. FARMHOUSE – JUNE’S ROOM – NIGHT',setups:[{id:'uA',name:'Light ID A',h:'h',shots:['6A','6B','6C'],g:null,tn:true,lt:[LT('Baby 1K Fresnel',1000,'Key')],sx:[{id:'a',num:'6A'},{id:'b',num:'6B'},{id:'c',num:'6C'}]}]},
  {id:'c7',num:'7',head:'EXT. ORCHARD – BARN – DAY',setups:[{id:'u7',name:'Setup 1',h:'h',shots:['7A','7B'],g:null,tn:false,lt:[LT('Joker 800',800,'Key')],sx:[{id:'s1',num:'7A',d:'Walks',sz:'MS',mv:'Static'},{id:'s2',num:'7B',d:'Hands',sz:'CU',mv:'Static'}]}]}]};
  const h=GroveBoard.handle();const st=Object.assign({},h.doc.settings||{},{sp:[{id:'plan1',title:'Plot',team:false,by:CFAccount.user().uid,at:Date.now()}]});h.doc.settings=st;await h.update({settings:st});PUT()});await O.waitForTimeout(900);
await O.locator('.sqbar button',{hasText:'Import From Shot Plot'}).click();await O.waitForTimeout(500);{const s=O.locator('.spi-keep select');if(await s.count())await s.first().selectOption('r')}await O.locator('.spi .btn.or').click();await O.waitForTimeout(1500);
ok('imported by the old version: 7A and 7B on their Light ID',await O.evaluate(()=>X('7A')&&X('7B')&&X('7A').light&&SEQ.key[X('7A').light].sp.su==='u7'));
await O.evaluate(()=>{for(const l of ['D','E','F','G','H','I']){if(!X('6'+l)){const y=Object.assign(seqNew(seqId(),'6'),{sh:l,act:'old '+l});SEQ.shots[y.id]=y}}render()});await O.waitForTimeout(3000);const s0=await O.evaluate(SNAP);const old=await O.evaluate(()=>SEQ.key.A.sp);await O.waitForTimeout(3000);await O.close();
// ---- opened here
const N=await open(8000,false);const go=async()=>{await N.evaluate(id=>GroveShell.open(id),pid);await N.waitForFunction(()=>GroveShell.handle()&&typeof SEQ!=='undefined'&&SEQ.key&&SEQ.key.A,null,{timeout:60000}).catch(()=>{});await N.waitForTimeout(3000);await N.evaluate(()=>GroveShell.tool('seq','Lighting Plan'));await N.waitForTimeout(2500);await N.evaluate(HELP)};await go();
const s1=await N.evaluate(SNAP);{let i=0;while(i<s0.length&&s0[i]===s1[i])i++;ok('opened here: every row, letter, mark and shot as it was',s0===s1,[s0.slice(i-60,i+160),s1.slice(i-60,i+160),old])}
ok('and nothing waits, nothing is suggested',await N.evaluate(()=>!document.querySelector('.spi-gc')&&!GroveSPI.suggested().length),await N.evaluate(()=>[(document.querySelector('.spi-gc')||{}).textContent,GroveSPI.suggested().map(g=>g.id)]));await N.screenshot({path:out+'/opened.png'});
ok('a shot lettered I before stays 6I; the next is J',await N.evaluate(()=>!!X('6I')&&seqNextShot('6')==='J'));
await N.reload();await N.waitForFunction(()=>window.GroveShell&&window.GroveHome);await N.waitForTimeout(2500);await go();ok('and after a refresh',await N.evaluate(SNAP)===s0);
// ---- then real changes there
await N.evaluate(()=>{window.PLAN=JSON.parse(JSON.stringify(GroveBoard.handle().get('sp~plan1').d));SU('u7').lt.push(LT('Tube',40,'Fill'));PUT()});await N.waitForTimeout(900);ok('a light added there comes in',await N.evaluate(()=>SEQ.key[X('7A').light].rows.length===2));
await N.evaluate(()=>{SU('uA').tn=false;PUT()});await N.waitForTimeout(700);ok('turnaround taken off there comes off here',await N.evaluate(()=>!SEQ.key.A.turn));
await N.evaluate(()=>{const s=SU('u7').sx.pop();SU('uA').sx.push(s);PUT()});await N.waitForTimeout(900);ok('7B moved there moves here (or waits, if it is in an order)',await N.evaluate(()=>X('7B').light==='A'||/7B/.test((document.querySelector('.spi-gc')||{}).textContent||'')),await N.evaluate(()=>[X('7B').light,X('7B').spx]));
ok('no shot was doubled',await N.evaluate(()=>{const n=Object.values(SEQ.shots).map(x=>x.sc+x.sh);return new Set(n).size===n.length}));
}catch(x){fail++;console.log('CRASH',String(x.stack||x).slice(0,900))}
console.log(pass,'passed',fail,'failed');if(errs.length)console.log('PAGE ERRORS\n'+[...new Set(errs)].slice(0,8).join('\n').slice(0,2500));await b.close();
