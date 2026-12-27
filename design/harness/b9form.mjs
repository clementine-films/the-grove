// Stage B (9), Dec 27: Info Forms (PL4 to PL6), Preview (PL22), the agent's move (PL14), an approved DPR and a sent sheet (CT9), access, two people. STEPS=./b9form.mjs CLOCK=12 node jb.mjs out
import fs from 'fs';
export default async(page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);const T=(n,c,x)=>{ok(n,c);if(!c)console.log('    ',JSON.stringify(x))};
 const tool=async(a,p,ms)=>{await ev(([a,p])=>GroveShell.tool(a,p||undefined),[a,p]);await w(ms||1200)};
 await tool('people','Info Forms',2000);await page.mouse.click(5,300);
 // a form saved before, with the old choices
 const cr=await ev(()=>{const x=GrovePeople.crewRoles().find(x=>/gaffer|grip|sound/i.test(x.r.title));return {id:x.p.id,n:x.p.name,t:x.r.title}});
 const r=await ev(async c=>{const h=GroveBoard.handle();const q=(id,sec,f,t,map,opt)=>({id,inc:true,sec,f,t,req:false,map,opt:opt||''});
   h.put('ifq',{t:'ifq',ar:'people',w:['people'],d:{st:{},cast:[q('a1','U','Union status','Choose one','union','SAG-AFTRA; SAG-AFTRA eligible; Non-union; Other')],crew:[q('r1','C','Crew Position','Short text',''),q('r2','C','Department','Short text',''),q('r3','C','NYU affiliation','Choose one','','Tisch Grad Film; NYU Alum; Not NYU'),q('r4','C','Agent or manager','Long text','agent')]}});
   h.sensPut('ifa~'+c.id,'contact',{at:1,kind:'crew',vals:{r1:'Best Boy',r2:'Electric',r3:'NYU Alum'}});return true},cr);await w(500);
 await ev(()=>{GroveInfo.kind('cast');GroveInfo.view('Questions')});await w(400);T('PL5 a form saved before gets People’s choices',await page.locator('input[aria-label="Options"]').first().inputValue()==='SAG-AFTRA Member; SAG-AFTRA Eligible; EQUITY; Non-Union',await page.locator('input[aria-label="Options"]').first().inputValue());
 await ev(id=>{GroveInfo.kind('crew');GroveInfo.review(id)},cr.id);await w(400);const tx=await page.locator('#mdl').innerText();T('PL6 position, department and affiliation go to the person',/Best Boy/.test(tx)&&/NYU Alumnus/.test(tx),tx);await shot('review');
 await ev(id=>GroveInfo.accept(id),cr.id);await w(700);const p=await ev(id=>GrovePeople.get(id),cr.id);T('PL6 filed',p.roles[0].title==='Best Boy'&&p.nyuAff==='NYU Alumnus'&&p.roles[0].dept==='ELECTRIC',p);await ev(()=>GroveKeys.undo());await w(500);
 // PL22
 {const c=await ev(()=>{const c=GroveBoard.handle().all('cand').find(r=>!r.d.bg&&!(r.d.form||{}).on);GroveForms.show=()=>{window._sh=1};GroveForms.save=()=>{window._sv=1};return c&&c.id});if(c){await ev(async id=>{await GroveInfo.pdf(id,0)},c);T('PL22 looking doesn’t mark it Sent',await ev(id=>!((GroveBoard.handle().get(id).d.form||{}).on)&&window._sh===1,c));await ev(async id=>{await GroveInfo.pdf(id,1)},c);T('PL22 the PDF to send does',await ev(id=>!!((GroveBoard.handle().get(id).d.form||{}).on),c))}}
 // PL4: no contact access
 {const v=await ev(id=>{const h=GroveBoard.handle();const was=h.sensCan;h.sensCan=(k,l)=>k==='contact'?false:was.call(h,k,l);GroveInfo.kind('crew');GroveInfo.view('Sent & Returned');const t=document.getElementById('main').innerText;document.querySelector('#mdl')&&closeModal();GroveInfo.review(id);const open=document.querySelector('#mdl .if-rv')&&document.getElementById('mdl').offsetParent!==null;h.sensCan=was;GroveInfo.view('Sent & Returned');return {t:/Upload filled PDF|Answers|\bReview/i.test(t),open:!!open,after:/Upload filled PDF/i.test(document.getElementById('main').innerText)}},cr.id);T('PL4 only people with contact access handle returned forms',!v.t&&!v.open&&v.after,v)}
 // PL14 an agent saved on the open record moves
 T('PL14 an old agent moves to the contact info',await ev(async()=>{const h=GroveBoard.handle();const k=Object.keys(CAST).find(k=>h.get(GrovePeople.castId(k)));const id=GrovePeople.castId(k);const r=h.get(id);h.put(id,{t:r.t,ar:r.ar,w:r.w,d:Object.assign({},r.d,{agent:'Old Agent'})});const a=GrovePeople.agentOf(GrovePeople.get(id));CAST[k].notes2=1;saveSoon();render();await new Promise(r=>setTimeout(r,2500));delete CAST[k].notes2;window._ag=id;return a==='Old Agent'}));
 console.log('ok ## moved yet',await ev(()=>[('agent' in GroveBoard.handle().get(window._ag).d),GrovePeople.contact(window._ag).agent]));
 // CT9 on a signed DPR and a sent sheet
 const d=await ev(()=>+Object.keys(DAYS).find(d=>!((GroveBoard.handle().get('dpr~'+d)||{}).d||{}).appr));
 // the day's scenes confirmed first (a DPR signed with none confirmed reads as changed at once: Final Fixes, Dec 27)
 await ev(d=>{const h=GroveBoard.handle();const r=h.get('dpr~'+d);h.put('dpr~'+d,{t:'dpr',ar:'dpr',w:['dpr'],d:Object.assign({},r?r.d:{},{ws:1})})},d);
 await tool('dpr','Daily Reports',1500);await ev(d=>GroveDPR.open(d),d);await w(600);await ev(()=>{GroveDPR.side('back');GroveSign.open2=(r,c)=>c?null:{img:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='};render()});await w(500);
 const key=async k=>{const b=page.locator(`[data-k="${k}"]`).first();if(await b.count()){await b.scrollIntoViewIfNeeded();await b.click();await w(800)}const a=page.locator('#gkAsk button:has-text("Sign Anyway")');if(await a.count()){await a.click();await w(900)}};
 for(let i=0;i<4&&!(await ev(d=>!!((GroveBoard.handle().get('dpr~'+d)||{}).d||{}).appr,d));i++){await key('sig:Director');await key('sig:Producer')}
 const st=()=>ev(d=>{const r=(GroveBoard.handle().get('dpr~'+d)||{d:{}}).d;return {appr:!!r.appr,v:(r.frz||{}).v,nm:!!(r.frz||{}).nm,dr:GroveDPR.drift(d)}},d);
 let s0=await st();T('DPR approved, nothing changed since',s0.appr&&s0.nm&&!s0.dr,s0);
 const wk=await ev(d=>{const m=GroveCall.model(d);return {crew:m.crew.find(c=>!c.off).id,cast:(m.cast[0]||{}).id,sent:null}},d);
 // the sheets sent, then a Credit Name
 const chg=()=>ev(d=>GroveCall.sentImpact(d).changed,d);const c0=await chg();
 await ev(o=>{GrovePeople.set(o.crew,'credit','Crew Credit');if(o.cast)GrovePeople.set(o.cast,'credit','Cast Credit');render()},wk);await w(700);
 s0=await st();T('CT9 a Credit Name typed later doesn’t read as a change on a signed DPR',!s0.dr,s0);T('CT9 nor on a sent sheet',await chg()===c0);
 // a copy signed before this build kept no names
 await ev(d=>{const h=GroveBoard.handle();const r=h.get('dpr~'+d);const x=JSON.parse(JSON.stringify(r.d));delete x.frz.nm;h.put('dpr~'+d,{t:r.t,ar:r.ar,w:r.w,d:x})},d);await w(400);s0=await st();T('CT9 nor on one signed before',!s0.dr,s0);
 await ev(o=>GrovePeople.set(o.cast,'name','Someone Quite Else'),wk);await w(400);s0=await st();T('a real change still does',s0.dr,s0);await ev(()=>GroveKeys.undo());await w(500);
 await ev(d=>{render()},d);await shot('dpr');
 T('no page errors',!errs.length,errs.slice(0,3))};
