// the Final Draft reader against Script Desk's: the same .fdx read by both (scene numbers, pages, parts, montage times of day)
import {chromium} from 'playwright-core';
let pass=0,fail=0;const ok=(n,c,x)=>{c?pass++:fail++;console.log(c?'ok':'FAIL',n,c?'':(x||''))};
const P=(t,x,n)=>`<Paragraph Type="${t}"${n?` Number="${n}"`:''}><Text>${x}</Text></Paragraph>`;const H=(x,n)=>P('Scene Heading',x,n),A=x=>P('Action',x),C=x=>P('Character',x),D=x=>P('Dialogue',x);
const body=[H('INT. KITCHEN - DAY','1'),A('Mara cooks. '.repeat(30)),C('MARA'),D('Dinner. '.repeat(20)),H('EXT. PORCH - DAY','2'),A('Theo waits.'),H('INT. HALL - DAY'),A('He walks in and looks for his keys on the table. '.repeat(12)),H('INT. STAIRS - DAY'),A('He climbs.'),
 P('Scene Heading','MONTAGE - JUNE PREPARES','3'),A('-- EXT. RIVER - DAWN: June runs.'),A('-- June lifts weights at noon.'),A('-- At night, June sleeps.'),A('END MONTAGE'),
 H('INT. KITCHEN - NIGHT - INTERCUT - EXT. BOOTH - NIGHT','4'),A('Mara answers.'),C('MARA'),D('Hello?'),C('JUNE'),D('It is me.'),H('INT. CAR - NIGHT','5'),A('Quiet. '.repeat(40))].join('');
const fdx=`<?xml version="1.0"?><FinalDraft DocumentType="Script" Version="5"><Content>${body}</Content></FinalDraft>`;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const c=await b.newContext({serviceWorkers:'block'});await c.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true,firestore:'127.0.0.1:8080'}});
const g=await c.newPage();await g.goto('http://127.0.0.1:8000/');await g.waitForFunction(()=>window.GroveScript&&window.GroveSlug);
const G=await g.evaluate(async x=>{const r=await GroveScript.read(new File([x],'t.fdx'));return r.o.scenes.map(s=>[s.num,s.loc,s.pages,s.part,s.pt+'/'+s.pts,s.tod,(s.tods||[]).join('+')])},fdx);
const a=await c.newPage();await a.goto('http://127.0.0.1:8001/');await a.waitForFunction(()=>typeof parseFDX==='function'&&typeof setScript==='function');await a.waitForTimeout(1500);
const S=await a.evaluate(x=>{const r=parseFDX(x);setScript({v:1,id:'t1',title:'T',R:54,els:r.els,sc:{h15:{icOff:1}},an:[],updated:Date.now(),chunks:0},false);return linkData('all',true).scenes.map(s=>[s.num,s.loc,s.pages,s.part,s.pt+'/'+s.pts,s.tod,(s.tods||[]).join('+')])},fdx);
console.log(JSON.stringify(G));console.log(JSON.stringify(S));
ok('same scenes, numbers, pages, parts and times of day in both readers',JSON.stringify(G)===JSON.stringify(S));
ok('an unnumbered heading is a part, never 12+',G.map(x=>x[0]).join()==='1,2 pt 1,2 pt 2,2 pt 3,3,4,5',G.map(x=>x[0]).join());
ok('the montage carries its times of day',/DAWN/.test(G[4][6])&&/NIGHT/.test(G[4][6]));
console.log(`${pass} passed ${fail} failed`);await b.close();
