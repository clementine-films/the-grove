// node shots.mjs OUT : every print, page overflow, pictures (from the harness folder's playwright)
import {chromium} from '/home/claude/harness/node_modules/playwright-core/index.mjs';import fs from 'fs';
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push(String(e)));p.on('response',r=>r.status()>399&&!/favicon/.test(r.url())&&errs.push(r.url()));
const U='http://127.0.0.1:8000/design/print-group6/index.html';await p.goto(U);await p.waitForSelector('.pg');
const snap=async n=>{const r=await p.evaluate(()=>[...document.querySelectorAll('.pg')].map((g,i)=>{const C=g.querySelector('.pc').getBoundingClientRect(),bad=[];g.querySelectorAll('.pc *').forEach(x=>{if(x.closest('.gs.s'))return;const r=x.getBoundingClientRect();if(r.bottom>C.bottom+2||r.right>C.right+9.5)bad.push(x.className||x.tagName)});return [i+1,[...new Set(bad)].slice(0,4)]}));console.log(n,r.length,JSON.stringify(r.filter(x=>x[1].length)));
 const c=await p.locator('.pg').count();for(let i=0;i<c;i++){await p.evaluate(i=>{const g=document.querySelectorAll('.pg')[i].cloneNode(true);const d=document.createElement('div');d.id='one';d.style.cssText='position:absolute;left:0;top:0;z-index:99';d.appendChild(g);document.body.appendChild(d)},i);await p.locator('#one .pg').screenshot({path:`${out}/${n}-${i+1}.png`});await p.evaluate(()=>document.getElementById('one').remove())}};
for(const t of ['index','drives','subs','brief','time']){await p.click(`[data-t=${t}]`);await snap(t)}
await p.selectOption('[data-g=lay]','up');await snap('up');await p.selectOption('[data-g=lay]','second');await snap('second');await p.selectOption('[data-g=lay]','feature');await snap('feature');await p.selectOption('[data-g=lay]','spring');
await p.screenshot({path:out+'/screen.png'});
await p.selectOption('[data-g=color]','#1f3a5f');for(const t of ['index','brief','time']){await p.click(`[data-t=${t}]`);await snap('navy-'+t)}
await p.selectOption('[data-g=color]','#111111');await p.check('[data-g=bw]');await p.click('[data-t=time]');await snap('bw-time');await p.check('[data-g=mark]');await p.click('[data-t=drives]');await snap('bw');
await p.click('[data-t=diff]');await p.screenshot({path:out+'/diff.png',fullPage:true});
const m=await b.newPage({viewport:{width:390,height:844}});for(const t of ['index','subs','time','diff']){await m.goto('about:blank');await m.goto(U+'#'+t);await m.waitForTimeout(600);console.log('phone',t,await m.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await m.screenshot({path:`${out}/ph-${t}.png`})}
console.log('errors',errs);await b.close();
