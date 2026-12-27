// Stage B (7) part 1: importing a draft (rec 54, SP2 SP3 SP8 SP9 SP10 SP11 SP12 SP15 SP19, the script day)
import fs from 'fs';
const P=(t,x,a='')=>`<Paragraph Type="${t}" ${a}><Text>${x}</Text></Paragraph>`;
const fdx=(sc,o={})=>`<?xml version="1.0"?><FinalDraft DocumentType="Script"><Content>${sc.map(s=>P('Scene Heading',s.h,s.n?`Number="${s.n}"`:'')+(s.b||[]).map(b=>P(...b)).join('')).join('')}</Content></FinalDraft>`;
export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
 const G=async(n,f)=>{const e0=errs.length;try{await f()}catch(x){ok(n+' · '+String(x).slice(0,300),false)}if(errs.length>e0)ok(n+' · page error '+errs.slice(e0).join(' ').slice(0,300),false)};
 const imp=async(name,txt,wait=true)=>{fs.writeFileSync('/tmp/'+name,txt);const [fc]=await Promise.all([page.waitForEvent('filechooser'),ev(()=>{GroveScript.pick(GroveShell.handle());})]);await fc.setFiles('/tmp/'+name);if(wait)await page.waitForSelector('#gDraft .gdr, #gsImp .gsi-go',{timeout:15000});await w(500)};
 const link=()=>ev(()=>{const m=document.querySelector('#gsImp .gsi-go');if(m&&/Replace/.test(m.textContent))m.click()});
 await page.keyboard.press('Shift');
 await G('reader',async()=>{const r=await ev(()=>['INT. KITCHEN - NIGHT (DAY 1)','INT. KITCHEN - NIGHT - FLASHBACK','EXT. PARK - NIGHT 2'].map(x=>GroveSlug.parseHead(x)));ok('script day leaves the set',r[0].set==='KITCHEN'&&r[0].tod==='NIGHT'&&r[0].day==='1');ok('flashback',r[1].tod==='NIGHT'&&r[1].set==='KITCHEN');ok('night 2',r[2].day==='Night 2'&&r[2].tod==='NIGHT');
   const p=await ev(()=>['1.5','.5','1 4/8','3','x',''].map(parsePages));ok('decimal pages '+p,JSON.stringify(p)==='[12,4,12,24,null,null]')});
 const read=async(txt)=>ev(async t=>{const f=new File([t],'a.fdx');const r=await GroveScript.read(f);return r.o.scenes.map(s=>[s.num,s.loc,s.tod,s.pages,s.sday,s.pg])},txt);
 await G('SP9',async()=>{const H=(n,h)=>({n,h,b:[['Action','Words here '+h]]});
   ok('all numbered',(await read(fdx([H('1','INT. A - DAY'),H('A2','INT. B - DAY'),H('3','INT. C - DAY')]))).map(x=>x[0]).join()==='1,A2,3');
   const r=(await read(fdx([H('1','INT. A - DAY'),H('','INT. B - DAY'),H('','INT. C - DAY'),H('4','INT. D - DAY'),H('','INT. E - DAY'),H('','INT. F - DAY'),H('','INT. G - DAY')]))).map(x=>x[0]).join();ok('some numbered: gaps filled '+r,r==='1,2,3,4,5,6,7');
   const q=(await read(fdx([H('12','INT. A - DAY'),H('','INT. B - DAY'),H('','INT. X - DAY'),H('13','INT. C - DAY'),H('','INT. D - DAY'),H('','INT. E - DAY')]))).map(x=>x[0]).join();ok('letters between '+q,q==='12,12A,12B,13,14,15');
   const z=(await read(fdx([H('','INT. A - DAY'),H('','INT. B - DAY')]))).map(x=>x[0]).join();ok('none numbered '+z,z==='1,2')});
 await G('SP11 dual',async()=>{const line='word '.repeat(60).trim();const two=`<Paragraph><DualDialogue>${P('Character','NORA')}${P('Dialogue',line)}${P('Character','THEO')}${P('Dialogue',line)}</DualDialogue></Paragraph>`;const mk=x=>`<?xml version="1.0"?><FinalDraft><Content>${P('Scene Heading','INT. A - DAY')}${x}${P('Scene Heading','INT. B - DAY')}${P('Action','x')}</Content></FinalDraft>`;
   const a=await read(mk(two)),b=await read(mk(P('Character','NORA')+P('Dialogue',line)+P('Character','THEO')+P('Dialogue',line)));const n=x=>{const m=/^(?:(\d+) ?)?(?:(\d)\/8)?$/.exec(x);return (+(m[1]||0))*8+ +(m[2]||0)};ok(`side by side is shorter ${a[0][3]} < ${b[0][3]}`,n(a[0][3])<=n(b[0][3]));
   const pg=`<?xml version="1.0"?><FinalDraft><Content><Paragraph Type="Scene Heading"><SceneProperties Page="1"/><Text>INT. A - DAY</Text></Paragraph>${P('Action','x')}<Paragraph Type="Scene Heading"><SceneProperties Page="3"/><Text>INT. B - DAY</Text></Paragraph>${P('Action','x')}</Content></FinalDraft>`;ok('stored pages',(await read(pg))[1][5]==='3')});
 // the sample follows a Script Desk script? make sure tags, typed synopses and people stay
 await G('review',async()=>{const st=await ev(()=>{GroveShell.tool('sched','Schedule');return {link:GroveScript.current(GroveShell.handle()),n:Object.keys(S).length}});await w(900);
   const sc=await ev(()=>Object.keys(S).sort(scCmp).map(k=>({n:k,h:`${S[k].ie}. ${S[k].set} - ${S[k].dn}`,t:(SCRIPTS[k]||{}).text||'',syn:S[k].syn,els:(S[k].els||[]).length,cast:S[k].cast.length})));
   const body=t=>{const L=t.split('\n').map(x=>x.trim()).filter(Boolean).slice(1);let dlg=false;return L.map(x=>{if(/^[A-Z][A-Z .']+$/.test(x)&&x.length<30){dlg=true;return ['Character',x]}if(dlg&&/^\(/.test(x))return ['Parenthetical',x];if(dlg){dlg=false;return ['Dialogue',x]}return ['Action',x]}).map(([a,b])=>[a,b.replace(/&/g,'&amp;').replace(/</g,'&lt;')])};
   const D=sc.map(s=>({n:s.n,h:s.h.replace(/&/g,'&amp;'),b:body(s.t)}));const last=D.length-1;
   // the draft: scene 2 gets a new set, a scene is added after 3 (numbers shift by one from there), the last one is cut
   const X=D.map(d=>Object.assign({},d));X[1].h='INT. BRAND NEW ROOM - NIGHT';const gone=X.splice(last,1)[0];X.splice(3,0,{h:'EXT. ORCHARD GATE - DUSK',b:[['Action','A gate bangs in the wind.']]});X.forEach((x,i)=>x.n=String(i+1));
   // the production's first script, matching what is here; then the new draft
   await imp('draft1.fdx',fdx(D));await page.waitForSelector('#gDraft .gdr');await w(200);{const t=await page.locator('#gDraft').innerText();ok('nothing added or cut the first time',!/Added|Cut\s|Renumbered/.test(t));ok('a long dash is not a change',t.split('\n').filter(x=>/Heading/.test(x)&&!/MOVING/.test(x)).length===0);console.log(t.split('\n').filter(x=>/Heading/.test(x)).join('|'));}await page.locator('#gDraft .gdr-go').click();await page.waitForSelector('#gsImp .gsi-no',{timeout:20000});await page.locator('#gsImp .gsi-no').click();await w(900);
   ok('tags and people stay the first time',await ev(sc=>sc.every(s=>(S[s.n].els||[]).length===s.els&&S[s.n].cast.length>=s.cast&&S[s.n].syn===s.syn),sc));
   const before=await ev(()=>({syn:Object.fromEntries(Object.keys(S).map(k=>[S[k].syn,k])),snap:dataSnap(),els:Object.keys(EL).length,day4:BOARD[4].filter(r=>r.t==='STRIP').map(r=>S[r.sc].set)}));
   await imp('draft2.fdx',fdx(X),true);await link();await page.waitForSelector('#gDraft .gdr',{timeout:15000});await w(400);await shot('review');
   const t=await page.locator('#gDraft').innerText();console.log(t.slice(0,1500));ok('added',/Added\s*1/.test(t)&&/ORCHARD GATE/.test(t));ok('cut',/Cut\s*1/.test(t));ok('renumbered',/Renumbered/.test(t)&&/4 → 5/.test(t));ok('changed',/BRAND NEW ROOM/.test(t));ok('no synopsis asked about',!/Synopsis/.test(t));
   ok('nothing applied yet',await ev(s=>dataSnap()===s,before.snap));
   await page.locator('#gDraft .gdr-no').click();await w(400);ok('cancel keeps everything',await ev(s=>dataSnap()===s&&!document.querySelector('#gDraft .gdr'),before.snap));
   // again, ignoring the new heading and the cut
   await imp('draft2.fdx',fdx(X));await link();await page.waitForSelector('#gDraft .gdr');await w(300);
   const cutN=gone.n;const seg=k=>page.locator(`#gDraft [data-k="${k}"][data-v="0"]`);await seg('cut:'+cutN).click();await seg('chg:2:head').click();ok('ignored',await seg('chg:2:head').getAttribute('aria-pressed')==='true');await seg('chg:2:head').click();await page.locator('#gDraft [data-k="chg:2:head"][data-v="1"]').click();await seg('chg:2:head').click();
   await page.locator('#gDraft [data-f="chg"]').click();await page.locator('#gDraft [data-f="chg"]').click();
   await page.locator('#gDraft .gdr-go').click();await page.waitForSelector('#gsImp .gsi-no',{timeout:20000});await page.locator('#gsImp .gsi-no').click();await w(1200);
   const a=await ev(()=>({two:S['2'].set,keys:Object.keys(S),syn:Object.fromEntries(Object.keys(S).map(k=>[S[k].syn,k])),els:Object.keys(EL).length,day4:BOARD[4].filter(r=>r.t==='STRIP').map(r=>S[r.sc].set),rk:Object.values(S).some(s=>'_rk' in s),bone:BONE.slice(),four:S['4'].set}));
   ok('heading ignored '+a.two,a.two!=='BRAND NEW ROOM');ok('new scene is 4',a.four==='ORCHARD GATE');ok('every synopsis kept',Object.keys(before.syn).every(x=>x in a.syn));ok(`elements kept ${before.els} → ${a.els}`,a.els>=before.els);ok('Day 4 shoots the same sets',JSON.stringify(a.day4)===JSON.stringify(before.day4));ok('the ignored cut stays '+a.keys.length,a.keys.length===D.length+1);ok('no marks left',!a.rk);
   // the same draft again: nothing but what is ignored for good
   await imp('draft2.fdx',fdx(X));await link();await page.waitForSelector('#gDraft .gdr');await w(300);const t2=await page.locator('#gDraft').innerText();console.log('AGAIN',t2.slice(0,500));ok('an ignored heading isn’t asked again',!/BRAND NEW/.test(t2));ok('no scene is new again',!/Added/.test(t2));
   await page.keyboard.press('Escape');await w(200);ok('Esc cancels',!(await page.locator('#gDraft .gdr').count()));
   // refresh: it is saved
   await w(2500);await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&typeof S!=='undefined',null,{timeout:40000});await w(4000);await ev(()=>GroveShell.tool('sched','Schedule'));await w(1500);ok('saved',await ev(()=>S['4']&&S['4'].set==='ORCHARD GATE'&&S['2'].set!=='BRAND NEW ROOM'));
   // numbers ignored: a new scene takes a letter
   const Y=X.map(x=>Object.assign({},x));Y.splice(1,0,{h:'INT. CELLAR - NIGHT',b:[['Action','Dust falls from a beam.']]});Y.forEach((x,i)=>x.n=String(i+1));await imp('draft3.fdx',fdx(Y));await page.waitForSelector('#gDraft .gdr');await seg('ren:all').click();await page.locator('#gDraft .gdr-go').click();await page.waitForSelector('#gsImp .gsi-no',{timeout:20000});await page.locator('#gsImp .gsi-no').click();await w(900);
   const b=await ev(()=>({one:S['1A']&&S['1A'].set,four:S['4'].set}));ok('numbers kept, new scene lettered '+JSON.stringify(b),b.one==='CELLAR'&&b.four==='ORCHARD GATE')});
};
