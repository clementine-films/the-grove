import {start,signUp,OLD} from './lib7.mjs';import fs from 'fs';
const {browser,page,errs}=await start({});const email=`big${Date.now()}@example.com`;await signUp(page,OLD,email);
await page.evaluate(()=>GroveHome.sample());await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:90000});await page.waitForTimeout(3500);
const sample=await page.evaluate(()=>GroveShell.handle().id);
console.log(await page.evaluate(async()=>{GroveShell.tool('sched','Schedule');await new Promise(r=>setTimeout(r,1500));const h=GroveShell.handle();const c={};for(const r of h.all()){c[r.t]=(c[r.t]||0)+1}return JSON.stringify({c,board:BOARD,days:DAYS,seqdays:Object.keys(SEQ.days),d1:SEQ.days[1],shot:Object.entries(SEQ.shots)[0],scr:Object.entries(SCRIPTS)[0],cast:CAST,key:Object.entries(SEQ.key||{})[0],pp:h.all('pp').slice(0,2).map(r=>r.d)}).slice(0,6500)}));
fs.writeFileSync('acct0.json',JSON.stringify({email,sample}));await browser.close();
