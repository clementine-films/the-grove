// The four prints in one look (Dec 21): Contact List, Set Needs, Scene Breakdown and Chain Of Title, with the new places to type.
// Every control twice, leave and come back, a refresh at the end.  STEPS=./prints4.mjs node jb.mjs out   (B=1 for a blank production)
import fs from 'fs';
export default async function(page,ok,shot,errs){const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const B=!!process.env.BLANK;const L=s=>page.locator(s);
 const grab=(js,x)=>ev(async([js,x])=>{let src=null;const o=GrovePrint.print;GrovePrint.print=s=>{src=s};try{await (0,eval)('('+js+')')(x);await new Promise(r=>setTimeout(r,200))}finally{GrovePrint.print=o}const s=(src||window.prOpts0||(()=>({})))();const P=await GrovePrint.build(s.h,s.opt||{});
   return {n:P.length,file:s.file||'',t:P.map(p=>p.textContent.replace(/\s+/g,' ')),mk:P[0].querySelectorAll('.pgf .mk').length,bw:P[0].classList.contains('bw'),ink:P[0].classList.contains('ink'),over:P.filter(p=>{const l=p.querySelector('.pgc').lastElementChild;return l&&l.offsetTop+l.offsetHeight>919}).length}},[js.toString(),x]);
 const wide=()=>ev(()=>document.documentElement.scrollWidth-innerWidth);
 if(B){const id=await ev(()=>GroveData.create({title:'Blank Prints',start:'pre'}));await ev(id=>GroveShell.open(id),id);await w(5000)}
 // ---- Contact List
 await ev(()=>GroveShell.tool('people','Contact List'));await w(1500);
 if(B)ok('contact list: blank says so',await L('.gp-empty').count()>0);
 else{let r=await grab(()=>GrovePeople.printCL());ok(`contact list: ${r.n} pages, tag off, confidential, black and cream`,r.n<=3&&!r.mk&&/Confidential/.test(r.t[0])&&r.ink&&!r.over);ok('contact list: locations and owner',/Locations/.test(r.t.join())&&/Dale H/.test(r.t.join()));
  for(let k=0;k<2;k++){for(const [lab,f] of [['Confidential Watermark',x=>/Confidential/.test(x.t[0])],['Clementine Films Credit',x=>!!x.mk],['Black & White',x=>x.bw]]){const c=L(`label.gp-bw:has-text("${lab}") input`);const was=await c.isChecked();await c.click();await w(300);ok(`${lab} switches #${k+1}`,await c.isChecked()!==was);r=await grab(()=>GrovePeople.printCL());ok(`${lab} reaches the print #${k+1}`,f(r)===!was);await c.click();await w(300)}}
  ok('the other prints keep their credit',await ev(()=>wmCfgB().mark!==false&&!wmCfgB().markH));await shot('p1-contact')}
 if(!B){const c=await ev(async()=>{const h=GroveShell.handle();const was=(h.get('cslay')||{}).d;h.put('cslay',{t:'cslay',ar:'call',w:['call'],d:Object.assign({},was,{theme:'#1f3a5f',themeOn:true})});const s=GrovePeople.clSrc();const one=async bw=>{const P=await GrovePrint.build(s.h,{bw});document.body.appendChild(P[0]);const r=['.hz-bar','.hz-sub','.hz-ch'].map(q=>getComputedStyle(P[0].querySelector(q)).backgroundColor);P[0].remove();return r};const col=await one(false),bw=await one(true);h.put('cslay',{t:'cslay',ar:'call',w:['call'],d:was||{}});return {col,bw}});
  ok('a theme color takes over '+c.col[0],c.col[0]==='rgb(31, 58, 95)'&&c.col[1]!==c.col[2]);ok('black and white leaves no color '+c.bw,c.bw.every(x=>{const m=x.match(/\d+/g);return m[0]===m[1]&&m[1]===m[2]}))}
 // ---- Set Needs
 await ev(()=>{GroveShell.tool('needs','By Day')});await w(1500);
 if(!B){for(let k=0;k<2;k++){if(k)await L('#nxPr button[aria-label=Close]').click();else await L('.nx-tp button:has-text("Print")').click();await w(300);ok('print options '+(k?'close':'open'),(await L('#nxPr').count()===1)===!k)}
  await L('.nx-tp button:has-text("Print")').click();await w(300);ok('one day at first',await L('.nx-po .xdy button.on').count()===1);let r=await grab(()=>GroveNeeds.printDay());ok(`one day fits one page (${r.n}) ${r.file}`,r.n===1&&/_D\d/.test(r.file)&&!r.over);
  for(let k=0;k<2;k++){await L('.nx-po .xdy button:text-is("All")').click();await w(300);r=await grab(()=>GroveNeeds.printDay());ok(k?'All again: back to one day':'All: every day',k?r.n===1:/Day 1 ·/.test(r.t.join())&&/Day 5 ·/.test(r.t.join())&&r.t.join().split('Every Day').length===2)}
  for(const d of [1,3]){await L(`button[aria-label="Print Day ${d}"]`).click();await w(200)}r=await grab(()=>GroveNeeds.printDay());ok('picked days only',/Day 1 ·/.test(r.t.join())&&/Day 3 ·/.test(r.t.join())&&!/Day 2 ·/.test(r.t.join().replace(/Goes Back/g,'')));
  await L('.nx-po .xdy button:text-is("All")').click();await w(200);
  for(const g of ['Scene','Person','Department']){await L(`#nxPr .gz-sw button:text-is("${g}")`).click();await w(300);r=await grab(()=>GroveNeeds.printDay());ok(`${g}: ${r.n} pages`,!r.over&&(g!=='Scene'||/Scene \d/.test(r.t.join())))}
  const S1=L('select[aria-label="Print for"]');const v=await S1.locator('option').nth(1).getAttribute('value');for(let k=0;k<2;k++){await S1.selectOption(v);await w(300);r=await grab(()=>GroveNeeds.printDay());const nm=await S1.locator('option:checked').textContent();ok(`one person’s list #${k+1}: ${nm}`,r.t[0].startsWith(nm)&&!r.over);if(!k)await shot('p2-needs');await S1.selectOption('');await w(200)}
  await ev(()=>{closeModal();GroveShell.tool('people')});await w(600);await ev(()=>GroveShell.tool('needs','By Day'));await w(900);await L('.nx-tp button:has-text("Print")').click();await w(400);ok('come back: options as left',await L('#nxPr').count()===1);await ev(()=>closeModal());ok('no sideways scroll',await wide()<=1)}
 // ---- Scene panel
 await ev(()=>{GroveShell.tool('sched')});await w(1500);
 if(!B){const sc='14';const open=()=>ev(sc=>{go('Board');shTab='Breakdown';sel=null;pick?pick(sc):0},sc).catch(()=>0);
  await ev(sc=>{go('Scene Data');sdView='sheet';sdSel=sc;render()},sc);await w(900);ok('Setting and Questions show',await L('label:text-is("Key Requirements")').count()>0&&await L('summary:has-text("Questions")').count()>0);await shot('p3-scene');
  const set=L('.f:has(>label:text-is("Setting")) textarea').first(),req=L('.f:has(>label:text-is("Key Requirements")) textarea').first();
  const pos=()=>ev(()=>{const m=document.getElementById('main');return [scrollY,m.scrollTop]});
  await req.scrollIntoViewIfNeeded();await set.fill('A cold porch at night.');const y0=await pos();await req.click();await w(400);const y1=await pos();ok(`typing doesn’t move the page ${y0} ${y1}`,Math.abs(y0[0]-y1[0])<60&&Math.abs(y0[1]-y1[1])<60);await req.fill('Lantern works.');await req.press('Tab');await w(400);
  ok('setting kept',await ev(sc=>S[sc].setg==='A cold porch at night.'&&S[sc].kreq==='Lantern works.',sc));
  for(let k=0;k<2;k++){await L('summary:has-text("Item Details")').first().click();await w(250)}
  if(!await L('.hz-si').first().isVisible())await L('summary:has-text("Item Details")').first().click();await w(250);
  await L('.hz-si summary').first().click();await w(300);for(const [f,v] of [['Age','1960s'],['Color','Oxblood'],['Size','9 × 12 in'],['Condition','Worn'],['Action','June hides it.']]){const i=L(`.hz-si[open] label:has-text("${f}") input`).first();await i.fill(v);await i.press('Tab');await w(250)}
  ok('item details kept',await ev(sc=>{const d=Object.values(S[sc].eld||{})[0];return d&&d.a==='1960s'&&d.w==='June hides it.'},sc));ok('details stay open while typing',await L('.hz-si[open]').count()===1);
  for(let k=0;k<2;k++){if(!await L('select[aria-label="Add a question"]').isVisible())await L('summary:has-text("Questions")').first().click();await w(200);await L('select[aria-label="Add a question"]').selectOption('Props');await w(400);await page.keyboard.type(k?'Who wrote in it last?':'Is it heavy?');await page.keyboard.press('Tab');await w(400)}
  ok('two questions typed',await ev(sc=>(S[sc].qs.Props||[]).join('|')==='Is it heavy?|Who wrote in it last?',sc));await L('button[aria-label="Remove question 1 for Props"]').click();await w(300);ok('a question removed',await ev(sc=>S[sc].qs.Props.length===1,sc));await shot('p4-fields');ok('no sideways scroll (scene)',await wide()<=1);
  await L('.hz-si summary').first().scrollIntoViewIfNeeded()}
 // ---- Scene Breakdown
 await ev(()=>{go('Print & Reports')});await w(900);
 {const rep=(o)=>ev(async o=>{const c=prCfg();const s=prPages();const P=await GrovePrint.build(s.h,{});return {n:P.length,sel:(s.sel||[]).map(x=>x[1]),t:P.map(p=>p.textContent.replace(/\s+/g,' ')),over:P.filter(p=>{const l=[...p.querySelectorAll('.pgc>*:not(.hz-at)')].at(-1);return l&&l.offsetTop+l.offsetHeight>919}).length}},o);
  for(const x of await L('.prr input:checked').all())await x.click().catch(()=>0);await w(300);await ev(()=>{prCfg().sel=[];render()});await w(300);await L('.prr:has-text("Scene Breakdown") input').click();await w(1500);
  let r=await rep();if(B){ok('blank: '+r.t[0].slice(0,60),r.n===1&&/No Scenes Yet/.test(r.t[0]))}
  else{ok(`meeting pages: ${r.n}`,r.n===await ev(()=>Object.keys(S).length)&&!r.over);ok('typed fields print',/A cold porch at night/.test(r.t.join())&&/1960s, oxblood, 9 × 12 in, worn/.test(r.t.join())&&/Who wrote in it last/.test(r.t.join()));
   const K=L('select[aria-label="Scene Breakdown pages"]'),O=L('select[aria-label="Scene Breakdown order"]');for(let k=0;k<2;k++){await K.selectOption('Props');await w(700);r=await rep();ok(`props packet #${k+1}`,r.sel[0]==='Scene Breakdown Props'&&/Quantity/.test(r.t[0])&&!r.over);await K.selectOption('');await w(500);await O.selectOption('shoot');await w(700);r=await rep();ok(`shooting order #${k+1}`,/Shoot Day 1/.test(r.t[0]));await O.selectOption('story');await w(500);r=await rep();ok(`story order #${k+1}`,!/Shoot Day/.test(r.t[0])&&/Scene Breakdown.*EXT/.test(r.t[0]))}
   await w(1500);ok('preview shows the same look',await ev(()=>{const h=document.querySelector('#prPages .hz-sh h1');if(!h)return false;const c=getComputedStyle(h);return /Garamond/.test(c.fontFamily)&&c.fontSize==='29px'&&c.color==='rgb(17, 17, 17)'}));await shot('p5-report');
   // a busy scene, NYU risk on an NYU production only
   const nyu=await ev(()=>{const sc='14';window.__k=JSON.stringify(S[sc]);S[sc].cast=castKs().slice();const mk=(cat,name)=>{const id='zz'+Math.random().toString(36).slice(2);EL[id]={id,cat,name,qty:2};S[sc].els.push(id)};S[sc].els=S[sc].els.slice();for(const c of ['Props','Wardrobe','Set dressing','Makeup & hair','Vehicles','Special equipment','Sound & music','Stunts'])if(ECATS.some(x=>x.name===c))for(let i=0;i<7;i++)mk(c,c==='Wardrobe'?`June’s coat ${i}`:`${c} item number ${i} with a long name`);
     mk('Safety / NYU level','Level 2: open flame');S[sc].dnote=Object.assign({},S[sc].dnote,{'Safety / NYU level':'Extinguisher on set.'});S[sc].bg=6;return {ny:GroveShell.isNYU(),cat:ECATS.some(c=>c.name==='Safety / NYU level')}});
   const one=(d)=>ev(async d=>{const h=GroveHouse.scenes({dep:d,scs:['14'],shoot:false});const P=await GrovePrint.build(h,{});return {n:P.length,t:P.map(p=>p.textContent.replace(/\s+/g,' ')),over:P.filter(p=>{const l=[...p.querySelectorAll('.pgc>*:not(.hz-at)')].at(-1);return l&&l.offsetTop+l.offsetHeight>919}).length}},d);
   let z=await one('');ok(`busy scene: ${z.n} pages, risk ${JSON.stringify(nyu)}`,!z.over&&(!nyu.ny||/NYU Special Scene Risk *L2 *Riskopen flameNoteExtinguisher on set/.test(z.t.join()))&&/Scene Breakdown · Scene 14/.test(z.t.join()));console.log(z.t.map(x=>x.slice(0,120)+' … '+x.slice(-160)).join('\n'));z=await one('Props');ok(`busy packet: ${z.n} pages`,!z.over);
   await ev(()=>{const o=GroveShell.isNYU;GroveShell.isNYU=()=>false;window.__o=o});z=await one('');ok('not an NYU production: no risk section',!/NYU Special Scene Risk/.test(z.t.join()));await ev(()=>{GroveShell.isNYU=window.__o;S['14']=JSON.parse(window.__k);for(const k in EL)if(k.startsWith('zz'))delete EL[k]})}
  ok('no sideways scroll (reports)',await wide()<=1)}
 // ---- Rights
 await ev(()=>GroveShell.tool('rights','Owner & Sources'));await w(1500);
 ok('Story And Screenplay group',await L('summary b:text-is("Story And Screenplay")').count()===1);
 if(!await L('button:text-is("+ Step")').isVisible())await L('summary:has(b:text-is("Story And Screenplay"))').click();await w(300);
 for(let k=0;k<2;k++){await L('button:text-is("+ Step")').click();await w(500);ok('step added #'+(k+1),await L('.rt-stp').count()===1);
  const C=L('.rt-stp').last();for(const [l,v] of [['From','Max Reyes'],['Rights','The screenplay, all media']]){const i=C.locator(`input[aria-label="${l}"]`);await i.fill(v);await i.press('Tab');await w(400)}
  await C.locator('select[aria-label="Paper"]').selectOption('Work For Hire');await w(400);await C.locator('input[aria-label="To"]').fill('Test LLC');await C.locator('input[aria-label="To"]').press('Tab');await w(400);ok('typed To is solid',await C.locator('input[aria-label="To"].wo').count()===0);await C.locator('input[aria-label="Signed"]').fill('2026-08-20');await C.locator('input[aria-label="Signed"]').press('Tab');await w(500);
  if(!k){await shot('p6-rights');ok('no sideways scroll (rights)',await wide()<=1);await C.locator('button[aria-label="Remove step"]').click();await w(200);await L('.rt-stp').last().locator('button[aria-label="Remove step"]').click();await w(500);ok('step removed',await L('.rt-stp').count()===0)}}
 await ev(()=>go('Print'));await w(700);const miss=await ev(()=>GroveRights.missing());ok(`ready: not yet, ${miss.length} missing, the last step’s end is one`,miss.some(x=>(B?/No Legal Owner Yet/:/The Last Step Goes To Test LLC/).test(x.t)));
 let r=await grab(()=>GroveRights.print('sum'));await w(500);ok('draft print',/Draft/.test(r.t[0])&&/Aug 20, 2026/.test(r.t[0])&&/Max Reyes/.test(r.t[0])&&!/Clearances/.test(r.t[0])&&!r.over);
 for(let k=0;k<2;k++){const c=L('label.gp-bw:has-text("Draft Watermark") input');await c.click();await w(400);r=await grab(()=>GroveRights.print('sum'));ok('draft watermark #'+(k+1),/Draft/.test(r.t[0].slice(0,200))===!!k)}
 await shot('p7-rprint');const n0=await L('.rt-miss li button').count();for(let i=0;i<n0;i++){await L('.rt-miss li button').nth(i).click();await w(900);const at=await ev(()=>GroveBoard.tool()+' · '+page);ok(`missing ${i+1} opens ${at}`,!/· Print$/.test(at));await ev(()=>GroveShell.tool('rights','Print'));await w(700)}
 // refresh: everything typed is still there
 await w(1500);await page.reload();await w(6000);
 ok('after a refresh',await ev(B=>{const o=(GroveShell.handle().get('rts')||{}).d||{};return (o.stp||[]).length===1&&o.stp[0].t==='Test LLC'&&(B||S['14'].setg==='A cold porch at night.'&&S['14'].qs.Props.length===1&&Object.keys(S['14'].eld).length===1)},B));
}
