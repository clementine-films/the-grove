// Stage B (6): a production saved by the version before (OLD on 8003) opened with this one; then two people on it, about 3 seconds apart.
// Run it alone: node cplold.mjs
import {start,signUp,signIn,OLD,NEW} from './lib7.mjs';import fs from 'fs';
const W=+(process.env.W||1440);const out='out-cplold';fs.mkdirSync(out,{recursive:true});let n=0,f=0;const T=(t,c,x)=>{c?n++:f++;console.log(c?'ok':'FAIL',t);if(!c)console.log('   ',JSON.stringify(x))};
const mail=`own${Date.now()}@example.com`,mail2=`post${Date.now()}@example.com`,mail3=`view${Date.now()}@example.com`;const w=(p,ms)=>p.waitForTimeout(ms);
let {browser,ctx,page:p,errs}=await start({W});await signUp(p,OLD,mail);T('the version before really is the old one',!/lockBar/.test(await p.evaluate(async()=>(await fetch('grove-post.js')).text())));
await p.evaluate(()=>GroveHome.sample());await p.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(p,4000);
const tool=async(q,a,b,ms)=>{await q.evaluate(([a,b])=>GroveShell.tool(a,b||undefined),[a,b]);await w(q,ms||1800);await q.mouse.click(700,5)};
await tool(p,'postsch','Hand-off');await tool(p,'rights','Owner & Sources');await p.evaluate(()=>GroveBoard.handle().sensLoad('money'));await tool(p,'credits','Credit List');await tool(p,'onset','Location Condition');await tool(p,'deliv','Deliveries');await tool(p,'clear','Permits');
const k0=await p.evaluate(()=>{const h=GroveBoard.handle();const cp=o=>JSON.parse(JSON.stringify(o));
  // a source with its money saved on it
  const r=cp((h.get('rts')||{d:{}}).d);r.st='Based on';r.src=[{id:'oldS',what:'Old Story',kind:'A book or story',holder:'Someone',paper:'Option',signed:'2026-01-01',exp:'2027-06-01',xf:250,xm:6,pp:2.5,fl:1000,ba:50}];h.put('rts',{t:'rts',ar:'rights',w:['rights'],d:r});h.sensPut('rtm~oldS','money',{fee:100,acct:'1200'});
  // an Until typed as words, a certificate kept as a permit, drive ticks the old way
  h.put('clc~oldU',{t:'clc',ar:'clear',w:['clear'],d:{n:'Old painting',kind:'Artwork',plan:'License',st:3,where:'Festivals only',until:'June 1, 2028',at:1}});h.put('clc~oldW',{t:'clc',ar:'clear',w:['clear'],d:{n:'Old mural',kind:'Artwork',plan:'License',st:3,where:'Festivals only',until:'when the lease ends',at:2}});
  h.put('clp~oldC',{t:'clp',ar:'clear',w:['clear'],d:{n:'Barn insurance',kind:'Insurance certificate',st:2,by:'Broker',at:1}});
  const C=GroveOnset.cardsAll().filter(c=>c.kind==='cam');GroveOnset.cardSet(C[0].d,C[0].cam,C[0].n,'d2');const c1=GroveOnset.cardsAll().find(c=>c.kind==='cam'&&c.d===C[0].d&&c.n===C[0].n);
  // an accepted festival's delivery the old way, with its own names
  const d=cp((h.get('dlv')||{d:{}}).d);d.dl=(d.dl||[]).concat([{id:'oldD',n:'Old Fest',due:'2026-11-01',fold:'',items:[{id:'i1',k:'',n:'Captions',spec:'English',src:'',st:'need'},{id:'i2',k:'',n:'Screener',spec:'',src:'',st:'need'}]}]);h.put('dlv',{t:'dlv',ar:'deliv',w:['deliv'],d});
  return {card:[c1.d,c1.cam,c1.n],x:cp(c1.x)}});
await p.evaluate(()=>{const n='Orchard';const h=GroveBoard.handle();const r=h.get('nyf~cr:'+n);h.put('nyf~cr:'+n,{t:'nyf',ar:'clear',w:['clear'],d:Object.assign({},r&&r.d||{},{a:Object.assign({},r&&r.d&&r.d.a||{},{pe:'A crack in the wall',wt:'NO'})})})});
const crId=await p.evaluate(()=>{const h=GroveBoard.handle();return [...h.records.keys()].filter(k=>/cr:/.test(k))});
// Credits signed by both, and a final Wrap Book
await tool(p,'credits','Sign-Off');await p.evaluate(()=>{GroveCredits.sign('P')});await w(p,900);await p.evaluate(()=>{const h=GroveBoard.handle();const o=JSON.parse(JSON.stringify(h.get('crd').d));const v=o.v.at(-1);v.D={n:'Theo Vance',at:Date.now(),ip:1};h.put('crd',{t:'crd',ar:'credits',w:['credits'],d:o})});await w(p,600);
await tool(p,'wrap','Wrap Book',2500);
const draw=async()=>{const c=p.locator('#gsPad');await c.waitFor();const b=await c.boundingBox();await p.mouse.move(b.x+30,b.y+b.height*0.6);await p.mouse.down();for(let i=1;i<20;i++)await p.mouse.move(b.x+30+i*14,b.y+b.height*(0.6-0.25*Math.sin(i/3)));await p.mouse.up();await w(p,200)};
for(const r of ['Director','Producer']){await p.locator('.wb-sig>div',{hasText:r}).locator('button',{hasText:'Sign in person'}).click();await w(p,400);await draw();await p.locator('#mdl button',{hasText:'Place'}).click();await w(p,1500)}
const w0=await p.evaluate(()=>{const R=GroveWBook.rec();return {n:R.v.length,secs:R.v[0]&&R.v[0].secs,ch:GroveWBook.changed()}});T('a final Wrap Book on the old version, nothing changed',w0.n===1&&w0.ch.length===0,w0);
const pid=await p.evaluate(async()=>{await GroveBoard.handle().flush();return GroveBoard.handle().id});await w(p,3000);await ctx.close();
// ---- opened with this version
({ctx,page:p,errs}=await start({W,browser}));await signIn(p,NEW,mail);await p.reload();await p.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:60000});await w(p,2500);await p.evaluate(id=>GroveShell.open(id),pid);await p.waitForFunction(()=>GroveShell.handle(),null,{timeout:60000});await w(p,3500);
await tool(p,'wrap','Wrap Book',3500);let ch=await p.evaluate(()=>GroveWBook.changed());T('signed on the old version, opened on this one: nothing reads as changed',ch.length===0,ch);
await tool(p,'credits','Sign-Off');T('signed credits are still locked',await p.evaluate(()=>GroveCredits.facts().locked),await p.evaluate(()=>GroveCredits._rec().v.at(-1)));
await tool(p,'postsch','Hand-off',2500);T('the old drive tick shows',await p.evaluate(([d,c,n])=>{const x=GroveOnset.cardsAll().find(y=>y.d===d&&y.cam===c&&y.n===n);return !!x.x.d2},k0.card),k0);
await tool(p,'rights','Owner & Sources',2500);await w(p,1000);T('the source’s amounts moved, all of them',await p.evaluate(()=>{const h=GroveBoard.handle();const s=h.get('rts').d.src[0],m=h.sens('rtm~oldS');return ['xf','pp','fl','ba'].every(k=>s[k]===undefined)&&s.xm===6&&m.fee===100&&m.pm.xf===250&&m.pm.pp===2.5&&m.pm.fl===1000&&m.pm.ba===50}),await p.evaluate(()=>[GroveBoard.handle().get('rts').d.src,GroveBoard.handle().sens('rtm~oldS')]));
await tool(p,'wrap','Wrap Book',3000);ch=await p.evaluate(()=>GroveWBook.changed());T('and the final still reads as unchanged after the move',ch.length===0,ch);
await tool(p,'clear','Permits');T('the certificate is in Insurance, not Permits',await p.evaluate(()=>!GroveClear.permits().some(x=>x.id==='clp~oldC')));T('typed Until words read as a date when they are one, and stay words when not',await p.evaluate(()=>{const g=id=>GroveClear.until(GroveClear.items().find(c=>c.id===id));return g('clc~oldU').d==='2028-06-01'&&!g('clc~oldW').d&&/lease/.test(g('clc~oldW').txt+g('clc~oldW').typed)}),await p.evaluate(()=>['clc~oldU','clc~oldW'].map(id=>GroveClear.until(GroveClear.items().find(c=>c.id===id)))));
await tool(p,'onset','Location Condition',2500);T('answers given in Fill before show on the walkthrough',await p.evaluate(()=>{const n='Orchard';return GroveOnset.cond(n).pe==='A crack in the wall'&&GroveOnset.cond(n).wt==='NO'}),await p.evaluate(()=>{const n='Orchard';return [n,Object.keys(LOCS),GroveOnset.cond(n),GroveBoard.handle().get('nyf~cr:'+n),[...GroveBoard.handle().records.keys()].filter(k=>/nyf~|osc~/.test(k))]}));
await tool(p,'deliv','Deliveries');T('Captions and Screener read as Delivery’s own items',await p.evaluate(()=>{const d=GroveDeliv._rec().dl.find(x=>x.id==='oldD');return d.items[0].k==='cc'&&d.items[1].k==='screener'&&d.items[0].spec==='English'}));
T('no errors opening it',!errs.length,errs.slice(0,3));
// ---- two more people: one edits Post Schedule only; one views everything
const add=async(m,nm,a)=>{const S=await start({W:+(process.env.W2||W),browser});await signUp(S.page,NEW,m);const uid=await S.page.evaluate(()=>CFAccount.user().uid);
  await p.evaluate(async([u,e,nm,a,pid])=>{const A={};GroveData.TOOLS.forEach(t=>A[t.id]=a[t.id]||a['*']);await firebase.firestore().collection('productions').doc(pid).update({['members.'+u]:{n:nm,e,r:nm,a:A,s:a.s||{},b:true,ed:Object.keys(A).filter(k=>A[k]==='e')},memberIds:firebase.firestore.FieldValue.arrayUnion(u)})},[uid,m,nm,a,pid]);await w(p,1200);
  await S.page.reload();await S.page.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:60000});await w(S.page,2500);await S.page.evaluate(id=>GroveShell.open(id),pid);await S.page.waitForFunction(()=>GroveShell.handle(),null,{timeout:60000});await w(S.page,3000);return S};
const E=await add(mail2,'Editor',{'*':'v',postsch:'e'});const q=E.page;await tool(q,'postsch','Hand-off',2500);await tool(p,'onset','Camera Reports',2000);
const [d,c,nm]=k0.card;const tk=x=>x.evaluate(([d,c,n])=>{const y=GroveOnset.cardsAll().find(y=>y.d===d&&y.cam===c&&y.n===n);return [!!y.x.d1,!!y.x.d2]},k0.card);const t0=await tk(p);
const bx=q.locator(`input[data-k="tk:${d}:${c}:${nm}:d1"]`);T('Post Schedule edit alone can tick Hand-off',await bx.count()===1&&await bx.isEnabled());
await bx.click();await w(p,3000);T('the owner’s Camera Report has it 3 seconds later',(await tk(p))[0]===!t0[0],[t0,await tk(p)]);await p.evaluate(([d,c,n])=>{GroveOnset.day(d)},k0.card);
await p.evaluate(([d,c,n])=>GroveOnset.cardSet(d,c,n,'d2'),k0.card);await w(q,5000);T('and hers reaches the editor, both kept',JSON.stringify(await tk(q))===JSON.stringify([!t0[0],!t0[1]]),await tk(q));
await bx.click();await p.evaluate(([d,c,n])=>GroveOnset.cardSet(d,c,n,'d2'),k0.card);await w(p,8000);T('two ticks at once: both kept, on both screens',JSON.stringify(await tk(p))===JSON.stringify(t0)&&JSON.stringify(await tk(q))===JSON.stringify(t0),[await tk(p),await tk(q),t0]);
await tool(q,'rights','Owner & Sources',2000);T('without money access: no amounts on the source, anywhere she can read',await q.evaluate(()=>!document.querySelector('input[aria-label="Extension fee"]')&&!/"xf"|"pp":2\.5/.test(JSON.stringify(GroveBoard.handle().all().map(r=>r.d)))));
await tool(q,'credits','Print',2000);T('a viewer can pick a festival for the short list',await q.evaluate(()=>!document.querySelector('select[aria-label="Festival"]').disabled));
// both edit Post Schedule and the credits at once
await tool(p,'postsch','Finishing');await tool(q,'postsch','Finishing');await p.evaluate(()=>GrovePost.iadd('ppu'));await q.evaluate(()=>GrovePost.iadd('ppu'));await w(p,3200);T('a pickup each: both see two, and the badge counts them',await p.evaluate(()=>GrovePost.open().pu)>=2&&await q.evaluate(()=>GrovePost.open().pu)===await p.evaluate(()=>GrovePost.open().pu));
T('no errors for either',!errs.length&&!E.errs.length,[errs.slice(0,3),E.errs.slice(0,3)]);await q.screenshot({path:out+'/editor.png'});
console.log(n,'passed',f,'failed');await browser.close();
