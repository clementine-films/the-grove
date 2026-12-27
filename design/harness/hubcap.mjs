import fs from 'fs';
const tag=process.env.TAG||'s';
export default async(page,ok,shot,errs)=>{const dump={};
 const text=async(sel)=>page.evaluate(s=>{const el=[...document.querySelectorAll(s)].find(x=>x.offsetParent!==null||x.getClientRects().length);return el?el.innerText:''},sel);
 const ctl=async(sel)=>page.evaluate(s=>{const el=[...document.querySelectorAll(s)].find(x=>x.getClientRects().length);if(!el)return[];return [...el.querySelectorAll('button,a,input,select,textarea,summary,[draggable=true]')].filter(x=>x.getClientRects().length).map(x=>[x.tagName,(x.getAttribute('aria-label')||x.title||'').slice(0,90),(x.innerText||x.value||x.placeholder||'').replace(/\s+/g,' ').slice(0,80)].join('|'))},sel);
 const snap=async(n,sel='#gShell')=>{await page.waitForTimeout(900);dump[n]={text:await text(sel),ctl:await ctl(sel)};await shot(tag+'-'+n)};
 await page.evaluate(()=>{const p=document.getElementById('gPrompt');if(p)p.remove();if(window.GroveBoard&&GroveBoard.tool())return GroveBoard.leave().then(()=>GroveShell.hub());GroveShell.hub()});
 await snap('hub');
 for(const k of ['dev','pre','phys','post','dist']){await page.evaluate(k=>GroveShell.stage(k),k);await snap(k)}
 await page.evaluate(()=>GroveShell.jump());await snap('jump','#gJump');
 await page.fill('#gJq','day 4');await snap('jump-day4','#gJump');await page.keyboard.press('Escape');
 await page.evaluate(()=>GroveShell.tool('tl'));await page.waitForTimeout(2500);
 await snap('tl','body');
 dump.tabs=await page.evaluate(()=>[...document.querySelectorAll('.side button,.side a,nav button')].filter(x=>x.getClientRects().length).map(x=>x.innerText.trim()));
 for(const p of ['Month','Plan','Print']){const r=await page.evaluate(p=>{try{GroveShell.tool('tl',p);return 1}catch(e){return String(e)}},p);await page.waitForTimeout(900);await snap('tl-'+p,'body')}
 fs.writeFileSync('cap-'+tag+'.json',JSON.stringify(dump,null,1));
};
