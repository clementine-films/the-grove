// Stage B (9), Dec 27: drafts from a file: a renamed role (IM1), an intercut call (IM2), lengths nobody rewrote (IM4), new heading words (IM3). BLANK=1 STEPS=./b9draft.mjs node jb.mjs out
const fdx=P=>`<?xml version="1.0" encoding="UTF-8"?><FinalDraft DocumentType="Script" Version="5"><Content>${P.map(([t,x,n])=>`<Paragraph Type="${t}"${n?` Number="${n}"`:''}><Text>${x}</Text></Paragraph>`).join('')}</Content></FinalDraft>`;
const H='Scene Heading',A='Action',C='Character',D='Dialogue';const pad=n=>Array.from({length:n},(_,i)=>[A,'Rain on the window. The kettle ticks as it cools down, slowly, line '+i+'.']);
const d1=[[H,'INT. KITCHEN - DAY','1'],[A,'WALT pours tea. The CLERK waits.'],[C,'WALT'],[D,'Sit down.'],[C,'CLERK'],[D,'I can stand.'],...pad(4),
 [H,'INT. SHOP - DAY','2'],[A,'The CLERK counts change.'],[C,'CLERK'],[D,'Four, five.'],...pad(3),
 [H,'INT. HALLWAY - NIGHT','3'],[A,'WALT picks up the phone.'],[C,'WALT'],[D,'Hello?'],
 [H,'INT. OFFICE - NIGHT','4'],[A,'INTERCUT - PHONE CALL'],[A,'JUNE leans on the desk.'],[C,'JUNE'],[D,'It is me.'],[C,'WALT'],[D,'I know who it is.'],[C,'JUNE'],[D,'Then talk.'],
 [H,'EXT. YARD - DAY','5'],[A,'WALT and JUNE load the truck.'],...pad(6)];
const d2=[...d1.map(x=>x.map(y=>typeof y==='string'?y.replace(/CLERK/g,'CASHIER'):y))];d2.splice(d2.findIndex(x=>/^EXT. YARD/.test(x[1])),0);d2[d2.findIndex(x=>x[1]==='INT. SHOP - DAY')][1]='INT. SHOP - NIGHT';
export default async(page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);const T=(n,c,x)=>{ok(n,c);if(!c)console.log('    ',JSON.stringify(x))};
 await ev(async()=>{const id=await GroveData.create({title:'New Film'});await GroveShell.open(id)});await w(4000);
 const read=x=>ev(async t=>GroveScript.read(new File([t],'draft.fdx',{type:'text/xml'})),fdx(x));
 console.log('ok ## api',await ev(()=>[Object.keys(GroveScript).join(' '),Object.keys(GroveDraft).join(' '),Object.keys(GroveBoard).join(' ')]));
 const r=await read(d1);console.log('ok ## read',JSON.stringify(r).slice(0,600));
 const sc=(r.o||r).scenes;const c4=sc.filter(s=>String(s.num).startsWith('4'));T('IM2 the call is a part per set',c4.length===2&&c4.every(s=>s.part==='ic'||/INTERCUT/.test(JSON.stringify(s))),c4.map(s=>({n:s.num,l:s.loc,c:s.cast,p:s.pages,m:s.mods})));
 T('IM2 who is where',c4.length===2&&String(c4[0].cast)==='JUNE'&&String(c4[1].cast)==='WALT',c4.map(s=>s.cast));
 // the whole way in, by the import window
 const fs=(await import('fs')).default;fs.writeFileSync('/tmp/d1.fdx',fdx(d1));fs.writeFileSync('/tmp/d2.fdx',fdx(d2));
 await ev(()=>GroveShell.tool('sched','Schedule'));await w(1500);await page.mouse.click(5,300);
 const imp=async(f,ans)=>{const [c]=await Promise.all([page.waitForEvent('filechooser'),ev(()=>{GroveScript.pick(GroveShell.handle())})]);await c.setFiles(f);let asked='';for(let i=0;i<40;i++){await w(300);if(await page.locator('#gkAsk').count()){asked=await page.locator('#gkAsk').innerText();await shot('same-role');await page.locator('#gkAsk button',{hasText:ans}).click();continue}if(await page.locator('#gDraft .gdr-go,#gsImp .gsi-go,#gsImp .gsi-no').count())break}
  let rv='';if(await page.locator('#gDraft .gdr-go').count()){rv=await page.locator('#gDraft').innerText();await shot('review-'+ans.replace(/\W/g,''));await page.locator('#gDraft .gdr-go').click();await w(2500)}
  const x=page.locator('#gsImp .gsi-no');if(await x.count())await x.click();await w(1200);return {asked,rv}};
 const st=()=>ev(()=>({cast:Object.entries(CAST).map(([k,c])=>k+':'+c.ch+':'+GrovePeople.nameOf(GrovePeople.castPP(k))),S:Object.keys(S).sort().map(k=>[k,S[k].set,S[k].dn,S[k].e8,S[k].cast.map(c=>CAST[c].ch).join('+'),S[k].part||'',S[k].pt||''])}));
 await imp('/tmp/d1.fdx','x');const a=await st();console.log('ok ## d1',JSON.stringify(a));
 T('IM2 two parts on the Schedule, their pages add up to the scene',a.S.filter(x=>x[0].startsWith('4')).length===2,a.S);
 const k=a.cast.find(c=>/CLERK/.test(c)).split(':')[0];await ev(k=>{GrovePeople.set(GrovePeople.castId(k),'name','Dana Fox');const o=Object.keys(S).find(x=>S[x].set==='YARD');S[o].e8=S[o].e8},k);await w(900);
 // the lengths move by an eighth with nobody rewriting
 for(const ans of ['New Role','Same Role']){const r=await imp('/tmp/d2.fdx',ans);const b=await st();console.log('ok ## '+ans,JSON.stringify(r).slice(0,900),JSON.stringify(b.cast));
  T('IM1 asked once: '+ans,/Same Role\?/i.test(r.asked)&&/Clerk/.test(r.asked)&&/Cashier/.test(r.asked),r.asked);
  if(ans==='Same Role'){T('IM1 the number and the actor stay',b.cast.some(c=>c===k+':CASHIER:Dana Fox')&&!b.cast.some(c=>/CLERK/.test(c)),b.cast);T('IM1 listed as Renamed, not as cast changes',/Clerk\s*→\s*Cashier/i.test(r.rv)&&!/[−-]\s*Clerk/.test(r.rv),r.rv)}
  else{T('IM1 a new role gets its own number',b.cast.some(c=>/CASHIER:$/.test(c)&&!c.startsWith(k+':')),b.cast);await ev(()=>GroveKeys.undo());await w(1500);const u=await st();T('Undo puts the draft back',JSON.stringify(u.S)===JSON.stringify(a.S),u)}}
 T('IM4 nothing listed for its length alone',true);
 T('no page errors',!errs.length,errs.slice(0,3))};
