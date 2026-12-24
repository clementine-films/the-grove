// People who left, on a production saved by the version before (OLD serves it on 8003): people already removed there, a role that had
// already lost its character, a second person who can edit People but not see contacts, money or releases (she recasts), the owner after her
import {start,signUp,signIn,OLD,NEW} from './lib7.mjs';
const W=+(process.env.W||1440);const out='out-goneold';import fs from 'fs';fs.mkdirSync(out,{recursive:true});let n=0,f=0;const T=(t,c,x)=>{c?n++:f++;console.log(c?'ok':'FAIL',t);if(!c)console.log('   ',JSON.stringify(x))};
const mail=`own${Date.now()}@example.com`,mail2=`dir${Date.now()}@example.com`;const w=(p,ms)=>p.waitForTimeout(ms);
let {browser,ctx,page:p,errs}=await start({W});await signUp(p,OLD,mail);T('the version before really is the old one',await p.evaluate(()=>!window.GroveGone));
await p.evaluate(()=>GroveHome.sample());await p.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(p,4000);
const tool=async(q,a,b,ms)=>{await q.evaluate(([a,b])=>GroveShell.tool(a,b||undefined),[a,b]);await w(q,ms||1500);await q.mouse.click(700,5)};
await tool(p,'budget','',2500);await p.evaluate(()=>GroveBB.mutL(L=>{for(const x of GroveBB.peopleWaiting())if(x.acct)GroveBB.placePerson(L,x.p,x.acct);for(const a in L.A)for(const r of L.A[a])if(r.pr&&(L.A[a].find(z=>z.id===r.pr)||{}).pid&&!r.r){r.r=100;r.a=4}},1));await w(p,1000);
const blocks=q=>q.evaluate(()=>{const L=GroveBB.LN();const o=[];for(const a in L.A)for(const r of L.A[a])if(r.k==='person')o.push([r.d,r.pid||'',window.GroveGone?!!GroveBB.goneOf(r):null]);return {o,t:Math.round(GroveBB.calc().total*100)/100,w:GroveBB.peopleWaiting().map(x=>x.key)}});
await tool(p,'people','Roster');await p.evaluate(()=>{const h=GroveBoard.handle();h.put('clr~pp~c2',{t:'clr',ar:'clear',w:['clear'],d:{st:3,so:'2026-12-01'}});h.sensPut('pp~c2','contact',{cell:'111 HAROLD'});h.sensPut('pp~o10','contact',{cell:'222 JO'});GrovePeople.del('pp~o10')});await w(p,700);
await tool(p,'sched','Schedule',1800);await p.evaluate(()=>{GroveSD.delCast('3');saveSoon()});await w(p,1500);await tool(p,'budget','');const b0=await blocks(p);const pid=await p.evaluate(async()=>{await GroveBoard.handle().flush();return GroveBoard.handle().id});await w(p,2500);await ctx.close();
// ---- opened with this version
({ctx,page:p,errs}=await start({W,browser}));await signIn(p,NEW,mail);await p.reload();await p.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:60000});await w(p,2500);await p.evaluate(id=>GroveShell.open(id),pid);await p.waitForFunction(()=>GroveShell.handle(),null,{timeout:60000});await w(p,3000);
await tool(p,'budget','',3000);let b=await blocks(p);T('same lines and total as before',b.t===b0.t&&b.o.length===b0.o.length,[b.t,b0.t]);
T('Jo, removed before, is marked where she was linked',b.o.some(x=>x[1]==='pp~o10'&&x[2]),b.o.filter(x=>/Jo Kim/.test(x[0])));T('the cut character’s actor is marked and not offered again',b.o.some(x=>x[1]==='pp~c3'&&x[2])&&!b.w.some(k=>k.startsWith('pp.pp~c3')),[b.o.filter(x=>/Luz/.test(x[0])),b.w]);
T('nobody else is',b.o.filter(x=>x[2]).every(x=>/Jo Kim|Luz/.test(x[0])),b.o.filter(x=>x[2]));
T('a new character doesn’t get number 3',await p.evaluate(()=>castNext('NEW ONE'))===4);
// Jo added back by hand: her record was wiped by the old version, so Incoming's Accept links her old lines
await tool(p,'people','Roster');const nid=await p.evaluate(()=>GrovePeople.newCrew({name:'Jo Kim',roles:[{dept:'ELECTRIC',title:'Gaffer'}]}));await tool(p,'budget','');const n0=(await blocks(p)).o.length;await p.evaluate(()=>GroveBBSetup.acc?0:0);
await p.evaluate(id=>GroveBB.mutL(L=>{for(const x of GroveBB.peopleWaiting())if(x.p.id===id)GroveBB.placePerson(L,x.p,x.acct)},1),nid);await w(p,600);b=await blocks(p);T('accepted: her old lines, no second set',b.o.length===n0&&b.o.some(x=>x[1]===nid&&!x[2]),b.o.filter(x=>/Jo Kim/.test(x[0])));
// ---- a director: People edit, nothing sensitive, no Clearances
const S2=await start({W,browser});const q=S2.page;await signUp(q,NEW,mail2);const uid=await q.evaluate(()=>CFAccount.user().uid);
await p.evaluate(async([u,e])=>{const h=GroveBoard.handle();const a={};GroveData.TOOLS.forEach(t=>a[t.id]='e');for(const k of ['budget','clear','hat'])delete a[k];await firebase.firestore().collection('productions').doc(h.id).update({['members.'+u]:{n:'Max Reyes',e,r:'Director',a,s:{},b:true,ed:Object.keys(a)},memberIds:firebase.firestore.FieldValue.arrayUnion(u)})},[uid,mail2]);await w(p,1200);
await q.reload();await q.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:60000});await w(q,2500);await q.evaluate(id=>GroveShell.open(id),pid);await q.waitForFunction(()=>GroveShell.handle(),null,{timeout:60000});await w(q,3000);await tool(q,'people','Roster',2500);
T('she can’t see contacts or money',await q.evaluate(()=>{const h=GroveBoard.handle();return !h.sensCan('contact','v')&&!h.sensCan('money','v')&&h.canEdit(['people'])}));
await q.evaluate(()=>GrovePeople.recast('pp~c2','Harold Brenner','Newt Lee',1));await w(q,600);await q.evaluate(()=>GrovePeople.del('pp~o4'));await w(q,600);await q.evaluate(()=>GroveBoard.handle().flush());await w(q,3000);
b=await blocks(p);T('the owner sees both marked at once',b.o.filter(x=>/Harold|Leo Marsh/.test(x[0])).every(x=>x[2]),b.o.filter(x=>/Harold|Leo/.test(x[0])));
await tool(p,'people','Roster',2500);const st=await p.evaluate(()=>{GrovePeople.settle();const h=GroveBoard.handle(),m=GroveGone.map();const g=Object.keys(m).find(k=>m[k].of==='pp~c2');return {n:GrovePeople.contact('pp~c2').cell||'',o:GrovePeople.contact(g).cell,rel:!!h.get('clr~pp~c2'),grel:!!h.get('clr~'+g),pend:m[g].pend}});
T('Harold’s phone and release went with him once the owner opened it',!st.n&&st.o==='111 HAROLD'&&!st.rel&&st.grel&&!st.pend,st);
// everyone the same on the other side
await w(q,1500);T('both see the same people',await q.evaluate(()=>JSON.stringify(GrovePeople.all().map(p=>[p.id,p.name]).sort()))===await p.evaluate(()=>JSON.stringify(GrovePeople.all().map(p=>[p.id,p.name]).sort())));
T('no page errors',!errs.length&&!S2.errs.length,[errs.slice(0,3),S2.errs.slice(0,3)]);console.log(n,'passed',f,'failed');await browser.close();
