import {chromium} from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const ctx=await b.newContext({serviceWorkers:'block'});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('http://127.0.0.1:8001/');await p.waitForFunction(()=>typeof gvRows==='function'&&typeof LIB!=='undefined'&&LIB.baby1k,null,{timeout:30000});await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const su={build:'turn:x',items:[{id:'a',t:'baby1k',role:'Key',watts:1000,kelvin:3200,intensity:80,gel:'1/4 CTO',modifier:'Barn doors',mount:'C-stand'},{id:'b',t:Object.keys(LIB).find(k=>LIB[k].shape==='sun')},{id:'c',t:'inky',on:false}],
  shots:[{id:'s',num:'7A',desc:'Walks',size:'MS',move:'Static',items:[{id:'d',t:'tweenie',role:'Fill',watts:650,kelvin:3200,intensity:100,gel:'None',modifier:'None',mount:'C-stand'},{id:'a',t:'baby1k'}]}]};
  return gvRows(su)});
console.log(JSON.stringify(r));
const good=r.lt.length===2&&r.lt[0].n==='Baby 1K Fresnel'&&r.lt[0].int===80&&r.lt[0].gel==='1/4 CTO'&&r.lt[0].mod==='Barn doors'&&r.lt[1].gel===''&&r.lt[1].role==='Fill'&&r.sx[0].num==='7A'&&r.sx[0].sz==='MS'&&r.tn===true;
console.log(good?'ok gvRows':'FAIL gvRows');console.log('errors',errs.slice(0,5));await b.close();
