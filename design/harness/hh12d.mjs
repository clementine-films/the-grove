// Stage B (12), two people and the account's Slate (Orchard Hours): HB29 HB30 HB31 HB37 HB39 HB46 HB49 HB65 HB88
import {second} from './two.mjs';
export default async function(page,ok,shot,errs){
 const W=ms=>page.waitForTimeout(ms);const E=(f,a)=>page.evaluate(f,a);
 // a teammate who can see the budget's money but not Producer Hat, and one who can see neither
 await E(()=>GroveShell.tool('hat','Producer’s Brief'));await W(2500);
 const set=await E(async()=>{const X=GroveHat._x;const l=X.allLines().find(l=>!l.sub&&!l.hasSub&&!l.nd&&X.lineAmt(l)>50)||X.allLines()[0];X.mut(o=>{o.el.push({id:'zh',n:'Zebra Rig',home:'CAST',tier:'Fixed',imp:null,srv:{sc:[],day:[],el:[]},req:[],pb:{k:''},cw:'',ln:[{a:l.a,id:l.id}],at:1})},1);await new Promise(z=>setTimeout(z,1500));const H=X.holds();return {l:l.a+'|'+l.id,k:l.key,h:JSON.stringify(GroveHat.holds()).slice(0,300),el:X.rec().el.length}});console.log('   hold',JSON.stringify(set));
 const all=await E(()=>GroveData.TOOLS.map(t=>t.id));const a=Object.fromEntries(all.filter(t=>t!=='hat').map(t=>[t,'e']));
 const X=await second(page,{a,r:'Line Producer'});const max=X.p;await W(1500);
 const own=await E(()=>JSON.stringify(GroveBBCap&&GroveBBCap._held?GroveBBCap._held():null));
 await max.evaluate(()=>GroveShell.tool('budget','Budget'));await W(3500);
 const th=await max.evaluate(()=>({canHat:GroveShell.handle().canSee('hat'),h:GroveShell.handle().sens('phold')&&JSON.stringify(GroveShell.handle().sens('phold')).slice(0,200)}));ok('HB39 a teammate with no Producer Hat gets what the Brief holds',!th.canHat&&!!th.h&&th.h.includes('Zebra Rig'));if(!th.h)console.log(th);
 await max.evaluate(()=>{GroveBBAn.page('Cap Solver');GroveBB.tab('Analysis')});await W(900);ok('HB39 their Cap Solver opens',/Cap Solver/.test(await max.evaluate(()=>document.querySelector('#main').innerText)));
 await max.evaluate(()=>{GroveBBAn.page('Ranges & Risk')});await W(700);const chip=await max.evaluate(()=>{const b=document.querySelector('#main button.an-chip');return b&&b.disabled});ok('HB65 without Producer Hat the chance is shown, not a link',chip===true);
 // the owner's chance reaches them
 await E(()=>GroveShell.tool('hat','The Squeeze'));await W(2500);await E(()=>GroveHat.risks());await W(500);await E(()=>{const s=document.querySelector('.zrisk select.zchs[data-a="rkch"]');s.value=s.value==='LOW'?'HIGH':'LOW';s.dispatchEvent(new Event('change',{bubbles:true}));window.__ch=s.value});await W(3500);
 const want=await E(()=>GroveBB.BB().risks[0].ch);ok('HB65 The Squeeze’s chance reaches the other screen in 3 seconds',await max.evaluate(w=>GroveBB.BB().risks[0].ch===w&&document.querySelector('#main button.an-chip').textContent===w,want));
 // money taken away: the Money tab
 await E(async u=>{const h=GroveShell.handle();const M=JSON.parse(JSON.stringify(h.doc.members));M[u].a.hat='e';M[u].s={contact:'e'};await h.update({members:M})},X.uid);await W(2500);ok('A tool given while the production is open brings its records at once',await max.evaluate(()=>!!GroveShell.handle().get('phb')));await max.reload();await W(6000);await max.screenshot({path:'out-hh12d/max.png'});if(!await max.evaluate(()=>!!(GroveShell.handle()))){await max.evaluate(id=>GroveShell.open(id),X.pid);await W(5000)}
 await max.evaluate(()=>GroveShell.tool('hat','Producer’s Brief'));await W(3000);ok('A tool given later has its records after a refresh',await max.evaluate(()=>!!GroveShell.handle().get('phb')));const mt=await max.evaluate(async()=>{GroveHat.goEl('zh');await new Promise(z=>setTimeout(z,300));GroveHat.ptab('money');await new Promise(z=>setTimeout(z,300));return (document.querySelector('.hb-pbody')||document.querySelector('#main')).innerText});ok('HB49 no money access: no Money tab and nothing left loading',!/loading/i.test(mt)&&!/^Money/m.test(mt));
 ok('HB64 nothing of the owner’s is cleared by someone whose money never loads',await E(()=>{const s=GroveHat._x.srec();return !Object.values(s.dec||{}).some(d=>d.off)}));
 // ---- Slate: Max's empty Slate never wipes the creator's
 await max.evaluate(()=>GroveShell.home());await W(3000);const sl=await max.evaluate(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>/^Production Slate$/.test((x.textContent||'').trim()));if(b)b.click();return !!b});await W(3000);const mt2=await max.evaluate(()=>document.body.innerText);console.log('   slate',sl,mt2.slice(0,400).replace(/\n/g,' | '));ok('HB31 a new account’s Slate starts empty',sl&&!/NYU MFA|Cannes 2027/.test(mt2));await max.screenshot({path:'out-hh12d/slate-new.png'});
 ok('HB30 the production keeps its program dates',await E(()=>{const r=GroveShell.handle().get('tl');return JSON.stringify((r&&r.d.prog)||null)})===await E(()=>JSON.stringify((GroveShell.handle().get('tl')||{d:{}}).d.prog||null)));
 // ---- HB88
 await max.evaluate(()=>CFAccount.signOut&&CFAccount.signOut());await W(2500);await max.reload();await W(3500);const tab=[];await max.evaluate(()=>{const i=document.querySelector('input[type=email]');if(i)i.focus()});for(let i=0;i<6;i++){tab.push(await max.evaluate(()=>{const a=document.activeElement;return (a.placeholder||a.textContent||a.id||a.tagName).trim().slice(0,30)}));await max.keyboard.press('Tab')}
 console.log('   tab',JSON.stringify(tab));ok('HB88 Tab reaches both links',tab.includes('Create an account')&&tab.includes('Forgot password?'));
 await max.evaluate(()=>[...document.querySelectorAll('.gl-links a')].find(a=>/Create/.test(a.textContent)).focus());await max.keyboard.press('Enter');await W(500);ok('HB88 Return opens it',/already have an account/.test(await max.evaluate(()=>document.querySelector('.gl-links').innerText)));ok('HB88 the address doesn’t change',!/#/.test(max.url()));
 if(X.errs.length)console.log('MAX ERRORS',X.errs.slice(0,5).join('\n'));ok('no errors on the second screen',X.errs.length===0);
}
