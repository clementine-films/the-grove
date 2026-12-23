import {serve,start} from './shot.mjs';const {s,u}=await serve(),b=await start();
const D={w:1440,h:900},M={w:390,h:844};
for(const [n,v] of [['d',D],['m',M]]){const p=await b.newPage({viewport:{width:v.w,height:v.h},deviceScaleFactor:n==='m'?2:1,isMobile:n==='m'});await p.goto(u);await p.waitForSelector('.q-mv');await p.waitForTimeout(200);
 const c=async L=>{for(const x of L)await p.locator(`#main [data-s="${x}"]`).first().click()};const s1=f=>p.screenshot({path:`shots/${n}_${f}.png`,fullPage:true});
 await s1('start0');await c(['gen_nh']);await s1('start');await c(['no_tr','no_qz']);if(await p.locator('[data-s=sent_te]').count())await c(['sent_te']);
 await p.evaluate(()=>document.querySelector('[data-f=all]').open=true);await c(['yes_dc']);await s1('decide');await p.evaluate(()=>document.querySelectorAll('.q-a').forEach(d=>d.open=true));await c(['pl-exit_dc','ex1_dc']);await s1('asked');await c(['undo','undo']);
 await c(['tab_list']);await p.evaluate(()=>{const d=document.querySelector('[data-f=i_lo]');d&&(d.open=true)});await s1('list');await c(['tab_set']);await s1('set');await c(['tab_test']);await s1('test');
 await p.click('#tabs [data-t=path]');await p.waitForSelector('.pg');await p.waitForTimeout(200);await s1('print');await p.click('#tabs [data-t=diff]');await s1('diff');await p.close()}
{const p=await b.newPage({viewport:{width:1440,height:900}});await p.goto(u);await p.waitForSelector('.q-mv');for(const x of ['gen_nh','yes_tr','pl-split_tr'])await p.locator(`#main [data-s="${x}"]`).first().click();await p.evaluate(()=>document.querySelector('[data-f=all]').open=true);await p.locator('[data-s=pz_tr]').selectOption('won');await p.screenshot({path:'shots/d_won.png',fullPage:true})}await b.close();s.close();
