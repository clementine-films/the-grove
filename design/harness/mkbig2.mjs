import {start,signIn,signUp,OLD} from './lib7.mjs';import fs from 'fs';
const A=JSON.parse(fs.readFileSync('acct0.json'));
const {browser,page,errs}=await start({});await signIn(page,OLD,A.email);await page.waitForFunction(()=>window.GroveHome&&window.GroveShell);await page.waitForTimeout(3000);
// a second sample in the same account becomes the large production; a blank one too
await page.evaluate(()=>{if(GroveShell.handle())GroveShell.home()});await page.waitForTimeout(1500);
await page.evaluate(()=>GroveHome.sample());await page.waitForFunction(o=>GroveShell.handle()&&GroveShell.handle().id!==o,A.sample,{timeout:90000});await page.waitForTimeout(3500);
const big=await page.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const h=GroveShell.handle();
 await h.update({title:'Large · 100 Scenes'}); GroveShell.tool('sched','Schedule');await W(1500);
 const cl=o=>JSON.parse(JSON.stringify(o));const names=['WES','ADA','OTIS','PRIYA','GUS','LENA','MARCO','IVY','SAUL','BEA','TOMAS','RUTH','ELI','NIA','HANK','ZOE','COLE','FERN','DEV'];
 for(let i=0;i<19;i++)CAST[i+4]={ch:names[i],actor:'Actor '+names[i][0]+names[i].slice(1).toLowerCase()};
 const locs=Object.keys(LOCS);let sh=0;const tmpl=Object.values(SEQ.shots)[0];
 for(let n=15;n<=100;n++){const src=(n-1)%14+1;const s=cl(S[src]);s.cast=[...new Set([1+(n%22),1+((n*7)%22),1+((n*5)%22)])];s.els=[];s.shots=null;S[n]=s;const t=cl(SCRIPTS[src]||{text:'',tags:[]});t.brk=[[0,String(n)]];SCRIPTS[n]=t;
  for(let k=0;k<4;k++){const id='big'+n+'_'+k;const x=cl(tmpl);Object.assign(x,{id,sc:String(n),sh:'ABCD'[k],light:null,cast:s.cast.slice(0,2),ln:[],bd:[],act:'Shot '+'ABCD'[k]+' of scene '+n});SEQ.shots[id]=x;sh++}}
 const d0=new Date(DAYS[5].iso+'T12:00');let sc=15;
 for(let d=6;d<=22;d++){const x=new Date(d0);x.setDate(x.getDate()+(d-5));const iso=x.toISOString().slice(0,10);DAYS[d]={date:'',call:420,sunset:1012,crew:null,iso};const r=[{t:'DAY'},{t:'PREP',label:'Crew call → first shot'}];for(let k=0;k<5&&sc<=96;k++){r.push({t:'STRIP',sc:sc++});if(k===2)r.push({t:'MEAL',label:'MEAL'})}r.push({t:'WRAP',label:'Last shot → wrap'},{t:'END'});BOARD[d]=r}
 for(;sc<=100;sc++)BONE.push(sc);
 try{const c=cal();if(c&&c.start)c.days&&(c.days=22)}catch(e){}
 render();saveNow();await W(1500);await h.flush();
 const have=h.all('pp').length;const pj=h.all('pp');const ppl=[];for(let i=have;i<45;i++){const t=cl(pj[i%pj.length].d);t.name='Person '+(i+1)+' Example';t.kind=i%3?'crew':'cast';if(t.kind==='cast'){t.cast=[String(4+(i%19))];delete t.roles}ppl.push(Object.assign(t,{id:'pbig'+i}))}
 GrovePeople.seed(h,{people:ppl});await W(800);
 // six uploaded PDFs of ~600 KB, as Clearances keeps them
 const blob='data:application/pdf;base64,'+'JVBERi0x'.repeat(75000);for(let i=0;i<6;i++)h.put('clx~big'+i,{t:'clx',ar:'clear',w:['clear'],d:{data:blob,name:'Signed '+i+'.pdf'}});
 await W(1000);await h.flush();await W(3000);const c={};for(const r of h.all())c[r.t]=(c[r.t]||0)+1;return {id:h.id,c,days:Object.keys(DAYS).length,E:Math.round((()=>{const a=performance.now();evaluate(BOARD);return performance.now()-a})()),seq:Object.keys(SEQ.days).length}});
console.log(JSON.stringify(big),errs.slice(0,5));A.big=big.id;fs.writeFileSync('acct.json',JSON.stringify(A));await browser.close();
