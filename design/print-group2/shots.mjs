// node shots.mjs OUT : every print and option, overflow checks, pictures
import {chromium} from '/home/claude/harness/node_modules/playwright-core/index.mjs';import fs from 'fs';
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push(String(e)));
const U='http://127.0.0.1:8000/design/print-group2/index.html';await p.goto(U);await p.waitForSelector('.pg');
const chk=async n=>{const r=await p.evaluate(()=>[...document.querySelectorAll('.pg')].map((g,i)=>{const C=g.querySelector('.pc').getBoundingClientRect();const bad=[];for(const x of g.querySelectorAll('.pc *')){const r=x.getBoundingClientRect();if(r.bottom>C.bottom+2||r.right>C.right+1.5)bad.push('out:'+(x.className||x.tagName));if(!x.children.length&&x.clientWidth&&x.scrollWidth>x.clientWidth+1)bad.push('wide:'+x.textContent.slice(0,30))}return bad.length?[i+1,[...new Set(bad)].slice(0,4)]:0}).filter(Boolean));console.log(n,await p.locator('.pg').count(),'pages',r.length?'BAD '+JSON.stringify(r):'ok')};
const snap=async n=>{await chk(n);const c=await p.locator('.pg').count();for(let i=0;i<c;i++){await p.evaluate(i=>{const g=document.querySelectorAll('.pg')[i].cloneNode(true);const d=document.createElement('div');d.id='one';d.style.cssText='position:absolute;left:0;top:0;z-index:99';d.appendChild(g);document.body.appendChild(d)},i);await p.locator('#one .pg').screenshot({path:`${out}/${n}-${i+1}.png`});await p.evaluate(()=>document.getElementById('one').remove())}};
const tab=t=>p.click(`[data-t=${t}]`);
await snap('todo');for(const w of await p.$$eval('[data-p=who] option',o=>o.map(x=>x.value).filter(Boolean))){await p.selectOption('[data-p=who]',w);if(w==='Sam Cole')await snap('sam');else await chk('todo '+w)}
await p.selectOption('[data-p=who]','');await p.click('[data-v=day4]');await snap('day4');
await tab('returns');await snap('returns');await p.selectOption('[data-p=who]','Sam Cole');await snap('rsam');
await tab('miles');await snap('miles');await p.selectOption('[data-g=color]','#1f3a5f');await snap('navy');await p.selectOption('[data-g=color]','#111111');
for(const k of [1,2]){await tab('box');await p.click('[data-step="VFX & Graphics"]');await p.click('#mck');await p.screenshot({path:out+'/box.png'});await tab('miles');console.log('tick',k,await p.locator('.pg').first().evaluate(x=>/VFX & Graphics/.test(x.textContent)));if(k===1)await snap('vfx')}
await tab('box');for(const n of await p.$$eval('[data-step]',L=>L.map(x=>x.dataset.step))){await p.click(`[data-step="${n}"]`);if(!await p.isChecked('#mck'))await p.click('#mck')}await tab('miles');await snap('every');await p.reload();await p.waitForSelector('.pg');
await tab('hand');await snap('hand');await p.check('[data-g=bw]');await p.check('[data-g=mark]');await snap('handbw');await tab('diff');await p.screenshot({path:out+'/diff.png',fullPage:true});
const m=await b.newPage({viewport:{width:390,height:844}});for(const t of ['todo','miles','box','diff']){await m.goto('about:blank');await m.goto(U+'#'+t);await m.waitForTimeout(700);console.log('phone',t,await m.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await m.screenshot({path:`${out}/ph-${t}.png`})}
console.log(errs);await b.close();
