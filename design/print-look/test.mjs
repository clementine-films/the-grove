// node test.mjs [outdir]: every printout at 1440 and 390, every switch twice, nothing over a page's edge or past its footer
import {chromium} from 'playwright-core';import fs from 'fs';const out=process.argv[2]||'shots';fs.mkdirSync(out,{recursive:true});
const F='/home/claude/the-grove/vendor/fonts/';const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});let bad=0,n=0;const ok=(l,c)=>{n++;if(!c){bad++;console.log('FAIL',l)}};
for(const [W,H] of [[1440,900],[390,844]]){const p=await b.newPage({viewport:{width:W,height:W>700?3000:H},deviceScaleFactor:W<700?2:1});p.on('pageerror',e=>ok('error '+e,false));
 const ff=(f,w,s,n)=>`@font-face{font-family:"${f}";font-weight:${w};font-style:${s};src:url(data:font/ttf;base64,${fs.readFileSync(F+n).toString('base64')})}`;
 const css=[ff('Lato',400,'normal','Lato-Regular.ttf'),ff('Lato',700,'normal','Lato-Bold.ttf'),ff('EB Garamond',600,'normal','EBGaramond-SemiBold.ttf'),ff('EB Garamond',600,'italic','EBGaramond-SemiBoldItalic.ttf')].join('');
 await p.route(/fonts\.googleapis/,r=>r.fulfill({contentType:'text/css',body:css}));
 await p.goto('file:///home/claude/the-grove/design/print-look/index.html');await p.waitForTimeout(600);
 const ids=await p.evaluate(()=>[...document.querySelectorAll('#pick option')].map(o=>o.value));
 for(const d of ['rule','bar','slim']){await p.click('#h-'+d);for(const id of ids){await p.evaluate(i=>{location.hash=i},id);await p.waitForTimeout(180);
  const r=await p.evaluate(()=>({pg:[...document.querySelectorAll('.pg')].map(s=>{const f=s.querySelector('footer').getBoundingClientRect(),c=s.querySelector('.ct').getBoundingClientRect(),S=s.getBoundingClientRect(),z=S.width/s.offsetWidth;const w=[...s.querySelectorAll('td,th')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.textContent).slice(0,4);const l=s.querySelector('tbody:last-of-type tr:last-child');return {fit:c.bottom<=f.top+1&&c.right<=S.right&&![...s.querySelectorAll('.ct *')].some(x=>{const q=x.getBoundingClientRect();return q.width&&(q.right>S.right-46*z||q.left<S.left+44*z)}),w,orphan:!!(l&&l.classList.contains('gr')&&l===[...s.querySelectorAll('tr')].at(-1))}}),t:document.querySelector('#pick').value}));
  ok(d+' '+id+' '+W+' shows',r.t===id&&r.pg.length);r.pg.forEach((x,i)=>{ok(`${d} ${id} ${W} p${i+1} fits`,x.fit);ok(`${d} ${id} ${W} p${i+1} cells ${x.w}`,!x.w.length);ok(`${id} p${i+1} group alone at the bottom`,!x.orphan)});
  if(W>700){await p.evaluate(()=>document.querySelector('#z-fit').click());const e=await p.$('#pv');await e.screenshot({path:`${out}/${d}-${id}.png`})}}}
 await p.evaluate(()=>{location.hash='set-needs'});await p.waitForTimeout(200);
 for(let k=0;k<2;k++){await p.click('#hd-theme');ok('theme',await p.evaluate(()=>getComputedStyle(document.querySelector('.pg header')).backgroundColor==='rgb(189, 81, 3)'));await p.click('#hd-black');ok('black',await p.evaluate(()=>getComputedStyle(document.querySelector('.pg header')).backgroundColor==='rgb(17, 17, 17)'));
  await p.click('#cr');ok('credit off',!(await p.$('.pg .mk')));await p.click('#cr');ok('credit on',!!(await p.$('.pg .mk')));await p.click('#bw');ok('bw',await p.$('#pv.bw'));await p.click('#bw');ok('color',!(await p.$('#pv.bw')));await p.click('#z-full');await p.click('#z-fit');
  await p.click('#go');ok('bar shows',await p.isVisible('#busy'));await p.waitForTimeout(1900);ok('bar goes',!(await p.isVisible('#busy')))}
 ok('no sideways scroll',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:`${out}/ui-${W}.png`});await p.close()}
console.log(n-bad,'passed',bad,'failed');await b.close();
