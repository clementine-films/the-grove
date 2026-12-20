// grove-ops.js on its own: random records, random edits. `node ops.test.mjs [path to grove-ops.js]`
import fs from 'fs';new Function(fs.readFileSync(process.argv[2]||'../../grove-ops.js','utf8'))();
const O=globalThis.GroveOps;let seed=7;const R=n=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed%n};const cl=x=>JSON.parse(JSON.stringify(x));
const leaf=()=>[null,'',0,false,true,R(99),'w'+R(9),[R(9),R(9)],{},[]][R(10)];
function gen(d){if(d<=0||R(4)===0)return leaf();const t=R(3);if(t===0){const n=R(4),o=[];for(let i=0;i<n;i++)o.push(Object.assign({id:'x'+R(50)},{v:gen(d-1)}));const s=new Set();return o.filter(x=>!s.has(x.id)&&s.add(x.id))}
  const o={};const n=R(5);for(let i=0;i<n;i++)o[['a','b/c','d|e','f#','%g','rows',''+R(5)][R(7)]]=gen(d-1);return o}
function edit(x,d=0){x=cl(x);if(Array.isArray(x)){const k=x.every(v=>v&&v.id);if(!k||R(6)===0)return gen(2);const t=R(4);if(t===0)x.splice(R(x.length+1),0,{id:'n'+R(999999),v:R(9)});else if(t===1)x.splice(R(x.length),1);else if(t===2)x.reverse();else if(x.length){const i=R(x.length);x[i].v=edit(x[i].v??null,d+1)}return x}
  if(x&&typeof x==='object'){const ks=Object.keys(x);const t=R(5);if(t===0||!ks.length)x['k'+R(6)]=gen(2);else if(t===1)delete x[ks[R(ks.length)]];else{const k=ks[R(ks.length)];x[k]=edit(x[k],d+1)}return x}return d?gen(1):{}}
let bad=0;const ck=(n,c,...a)=>{if(!c){bad++;if(bad<6)console.log('FAIL',n,...a.map(x=>JSON.stringify(x)))}};
for(let i=0;i<20000;i++){const a={r:gen(3),s:gen(2)};let m=a,f={},t=1000;const dev='d1';
  for(let j=0;j<1+R(5);j++){const n=edit(m);const D=O.diff(m,n);if(!D){ck('diff null',0,m,n);break}Object.assign(f,O.stamp(D,++t,dev));m=n;const p=O.play(cl(a),f);ck('replay',O.eq(p,m),a,m,p,f)}
  // two devices, different top fields: both kept
  const x=cl(a),y=cl(a);x.r=edit(x.r);y.s=edit(y.s);const F=Object.assign({},O.stamp(O.diff(a,x),50,'p'),O.stamp(O.diff(a,y),51,'q'));ck('two',O.eq(O.play(cl(a),F),{...(x.r===undefined?{}:{r:x.r}),s:y.s}),a,x,y);
  ck('merge3',O.eq(O.merge3(a,x,y),{r:x.r,s:y.s}),a,x,y);
  const e=O.play({},O.stamp(O.fresh(a),5,'z'));ck('fresh',O.eq(e,a),a,e)}
// a late phone: its older tap doesn't replace a newer one, its other tap is added
const b={st:{k1:{s:10}}};const f=Object.assign({},O.stamp({'st/k1/s':'12'},200,'A'),O.stamp({'st/k1/s':'11','st/k2':'{"s":20}'},100,'B'));const p=O.play(cl(b),f);ck('late',p.st.k1.s===12&&p.st.k2.s===20,p);
// two people start the same day
const g=Object.assign({},O.stamp(O.fresh({st:{a:{s:1}},ban:{},req:null}),10,'A'),O.stamp(O.fresh({st:{b:{s:2}},ban:{m:{s:3}},req:null}),11,'B'));const q=O.play({},g);ck('start',q.st.a.s===1&&q.st.b.s===2&&q.ban.m.s===3&&q.req===null,q);
// the same list, two adds and a move
const L={rows:[{id:1},{id:2},{id:3}]};const l1={rows:[{id:1},{id:9},{id:2},{id:3}]},l2={rows:[{id:3},{id:1},{id:2},{id:8}]};const z=O.play(cl(L),Object.assign({},O.stamp(O.diff(L,l1),5,'A'),O.stamp(O.diff(L,l2),6,'B')));ck('list',z.rows.map(x=>x.id).join()==='3,1,9,2,8',z);
console.log(bad?bad+' failed':'ops ok');process.exit(bad?1:0);
