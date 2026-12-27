// IM11, IM12 (Dec 27): a production saved by the version before (7001156, served on 8003) that had already taken in Script Desk's copy without reading
// its notes; then two editors at once, and a viewer. Made-up copies. W=1280, W=390 too. node elnotes-old.mjs
import {start,signUp,signIn,OLD,NEW} from './lib7.mjs';
const W=+(process.env.W||1440);let n=0,f=0;const T=(t,c,x)=>{c?n++:f++;console.log(c?'ok':'FAIL',t);if(!c)console.log('   ',JSON.stringify(x))};const w=(p,ms)=>p.waitForTimeout(ms);const M=['o','d','v'].map(k=>`${k}${Date.now()}@example.com`);
const copy=(v,x)=>{const s=(num,loc,cast,bd,exs)=>({key:'k'+num,sid:'sc'+num,num:String(num),ie:'INT',loc,tod:'DAY',mods:[],pages:'1',cast,bd,text:loc,hdEd:0,...(exs?{exs}:{})});const c=n=>({c:'cast',n});
 return {kind:'scriptdesk-link',v:1,title:'Two',draft:'',ren:[],...(x.exn?{exn:x.exn}:{}),scenes:[s(1,'ATTIC',['INES','TOMAS'],[['Props',['Lantern','Rope']],['Background',['Neighbors']]],x.s1),s(2,'YARD',['TOMAS'],[['Props',['Lantern']]],x.s2)],ids:[],stamp:v}};
const c=n=>({c:'cast',n});
const put=(p,o)=>p.evaluate(o=>{const h=GroveBoard.handle()||GroveShell.handle();h.put('sdsrc',{t:'sdsrc',ar:'base',w:['sched','seq'],d:{h:'h'+o.stamp,id:'zz',o,up:Date.now()}});GroveBoard.sdTakeOn(h)},o);
let {browser,ctx,page:p,errs}=await start({W});await signUp(p,OLD,M[0]);
await p.evaluate(()=>GroveShell.newProduction());await w(p,1000);await p.evaluate(()=>GroveShell.np('title','Two'));await p.evaluate(()=>GroveShell.npCreate());await p.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Two'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(p,2500);
await p.evaluate(()=>GroveShell.tool('sched','Elements'));await w(p,2500);await p.mouse.click(3,3);
const one={exn:[{c:'Props',n:'Lantern',x:'Brass.'},{c:'Props',n:'Rope',x:'Hemp.'}],s1:[{c:'Props',n:'Lantern',ub:[c('INES')],x:'Lit.'}],s2:[{c:'Props',n:'Lantern',ub:[c('TOMAS')]}]};
await p.evaluate(()=>{PROD.sd={id:'zz',title:'Two',by:CFAccount.user().uid};PROD.sdApplied='';saveNow()});await put(p,copy(1,one));await w(p,1500);
T('the version before takes it in and reads no note',await p.evaluate(()=>!!S['1']&&PROD.sdApplied==='h1'&&!Object.values(EL).some(e=>e.notes)&&!GroveSD.exBox));
await p.evaluate(()=>{const e=Object.values(EL).find(e=>e.name==='Rope'),l=Object.values(EL).find(e=>e.name==='Lantern');e.notes='Typed before.';const k=Object.keys(CAST).find(k=>CAST[k].ch==='INES');S['2'].eld={[l.id]:{ub:['c:'+k],c:'Gold'}};render();saveNow()});await p.mouse.click(3,3);await w(p,1200);
const pid=await p.evaluate(async()=>{await GroveBoard.handle().flush();return GroveBoard.handle().id});await w(p,2500);await ctx.close();
const opens=async q=>{await q.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:60000});await w(q,2500);await q.evaluate(id=>GroveShell.open(id),pid);await q.waitForFunction(()=>GroveShell.handle(),null,{timeout:60000});await w(q,2500);await q.evaluate(()=>GroveShell.tool('sched','Elements'));await q.waitForFunction(()=>window.GroveBoard&&GroveBoard.handle()&&Object.keys(S).length===2,null,{timeout:60000});await w(q,2500)};
const st=q=>q.evaluate(()=>{const g=n=>Object.values(EL).find(e=>e.name===n),N=L=>(L||[]).map(GroveHouse.ubName).join('+'),l=g('Lantern'),r=g('Rope'),d=k=>(S[k].eld||{})[l.id]||{};return [l.notes||'',l.notesN||'',r.notes||'',r.notesN||'',N(d(1).ub),d(1).n||'',N(d(2).ub),N(d(2).ubN),d(2).c||'',d(1).nN||''].join('|')});
const until=async(q,v,ms=12000)=>{const t=Date.now();let x;while(Date.now()-t<ms){x=await st(q).catch(()=>'');if(x===v)return true;await w(q,200)}console.log('   got',x);return false};
({ctx,page:p,errs}=await start({W,browser}));await signIn(p,NEW,M[0]);await p.reload();await opens(p);
T('opened here: blank ones fill, typed ones stay, the others wait',await until(p,'Brass.||Typed before.|Hemp.|Ines|Lit.|Ines|Tomas|Gold|'));await p.mouse.click(3,3);await w(p,2000);
await p.reload();await opens(p);T('the same after a refresh',await until(p,'Brass.||Typed before.|Hemp.|Ines|Lit.|Ines|Tomas|Gold|'));
const add=async(mail,lv)=>{const s=await start({W,browser});await signUp(s.page,NEW,mail);const uid=await s.page.evaluate(()=>CFAccount.user().uid);await p.evaluate(async([u,e,lv])=>{const h=GroveBoard.handle();const a={sched:lv,seq:lv,needs:lv,base:lv};await firebase.firestore().collection('productions').doc(h.id).update({['members.'+u]:{n:'P'+lv,e,r:'Producer',a,s:{},b:true,ed:lv==='e'?Object.keys(a):[]},memberIds:firebase.firestore.FieldValue.arrayUnion(u)})},[uid,mail,lv]);await w(p,1500);await s.page.reload();await opens(s.page);await s.page.mouse.click(3,3);return s};
const S2=await add(M[1],'e'),q=S2.page,S3=await add(M[2],'v'),v=S3.page;await p.mouse.click(3,3);
T('the second person sees the same',await until(q,'Brass.||Typed before.|Hemp.|Ines|Lit.|Ines|Tomas|Gold|'));
const el=async(x,nm)=>{await x.evaluate(n=>{elTab='All categories';const e=Object.values(EL).find(e=>e.name===n);elCat=e.cat;elSel=e.id;render()},nm);await w(x,700)};
await el(q,'Rope');await q.locator('#pp [data-ex="n"] .cacc').click();T('✦ used by one shows on the other',await until(p,'Brass.||Hemp.||Ines|Lit.|Ines|Tomas|Gold|'));T('and the viewer',await until(v,'Brass.||Hemp.||Ines|Lit.|Ines|Tomas|Gold|'));
// a new copy lands on both at once while each types
await el(p,'Lantern');const nb=x=>x.locator('#pp .f:has(> label:text-is("Notes")) textarea').first();await nb(p).click();await nb(p).fill('Owner types.');await p.keyboard.press('Tab');await w(p,2500);
const two=JSON.parse(JSON.stringify(one));two.exn[0].x='Copper.';two.s1[0].x='Out.';await Promise.all([put(p,copy(2,two)),put(q,copy(2,two))]);
const W2='Owner types.|Copper.|Hemp.||Ines|Out.|Ines|Tomas|Gold|';T('a new copy, taken in on both at once: the typed one stays on both',await until(p,W2)&&await until(q,W2));
await el(v,'Lantern');const vb=v.locator('#pp [data-ex="n"] .cacc');if(await vb.count())await vb.click({force:true}).catch(()=>0);await w(v,2500);T('a viewer can’t use it',await until(p,W2,2000)&&await until(v,W2,6000));await v.screenshot({path:`en-view-${W}.png`});
await Promise.all([p.locator('#pp [data-ex="n"] .crej').click(),q.evaluate(()=>{const e=Object.values(EL).find(e=>e.name==='Lantern');GroveSD.exTake('2',e.id,'ub',1)})]);const W3='Owner types.||Hemp.||Ines|Out.|Tomas||Gold|';T('two answers in the same moment both hold',await until(p,W3)&&await until(q,W3));
const three={};await put(p,copy(3,three));const W4='Owner types.||||||||Gold|';T('all cleared there: only what was typed here is left',await until(p,W4)&&await until(q,W4));
T('no page errors',!errs.length&&!S2.errs.length&&!S3.errs.length,[errs.slice(0,3),S2.errs.slice(0,3),S3.errs.slice(0,3)]);console.log(n,'passed',f,'failed');await browser.close();
