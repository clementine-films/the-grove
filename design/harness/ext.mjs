import {chromium} from 'playwright-core';import fs from 'fs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage();const R={};
for(const f of fs.readdirSync('prn').filter(f=>f.endsWith('.html')&&!/items|ppl/.test(f))){await p.setContent(fs.readFileSync('prn/'+f,'utf8'));
 R[f.replace('.html','')]=await p.evaluate(()=>{const T=x=>x.innerText!=null?x.innerText.replace(/\s*\n\s*/g,' / ').trim():x.textContent.trim();document.querySelectorAll('script,style').forEach(x=>x.remove());const seen=[];const w=n=>{for(const c of n.children){if(c.tagName==='TABLE'){seen.push({t:[...c.querySelectorAll('tr')].map(r=>[...r.children].map(T))})}else if(c.querySelector('table'))w(c);else{const x=T(c);if(x)seen.push(x)}}};w(document.body);return seen})}
fs.writeFileSync('ext.json',JSON.stringify(R,null,0));await b.close();for(const k in R)console.log(k,JSON.stringify(R[k]).slice(0,k.match(/sch-sum|sch-bd|sch-cal/)?200:1500));
