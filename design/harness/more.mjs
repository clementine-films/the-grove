import fs from 'fs';
export default async function(page,ok,shot,errs){const out=process.argv[2];const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);await ev(()=>{window.print=()=>{window.__P=1}});
 const pr=async(n,js,want)=>{await ev(js=>{window.__P=0;window.__x='';try{const r=eval(js);if(r&&r.catch)r.catch(e=>window.__x=String(e.stack))}catch(e){window.__x=String(e.stack)}},js);try{await page.waitForFunction(()=>window.__P||window.__x,null,{timeout:60000})}catch(e){}
  const r=await ev(()=>{const P=[...document.querySelectorAll('#prbody>.pgx')];return {n:P.length,hs:P.filter(p=>p.classList.contains('hs')).length,bw:P.filter(p=>p.classList.contains('bw')).length,hb:P[0]&&P[0].style.getPropertyValue('--hb'),x:window.__x,un:/undefined|NaN|\[object|\[PUBLISHER/.test(P.map(p=>p.querySelector('.pgc').textContent).join(' ')),empty:P.map((p,i)=>p.querySelector('.pgc').textContent.trim()||p.querySelector('.pgc img')?'':i+1).filter(Boolean)}});
  ok(`${n}: ${JSON.stringify(r)}`,r.n&&!r.x&&!r.un&&!r.empty.length&&(!want||want(r)));
  if(r.n&&out){await page.emulateMedia({media:'print'});fs.writeFileSync(`${out}/${n}.pdf`,await page.pdf({preferCSSPageSize:true,printBackground:true}));await page.emulateMedia({media:null})}await ev(()=>window.dispatchEvent(new Event('afterprint')));await w(500);return r};
 const go=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await w(1500)};
 const look=async(n,want)=>{const its=await ev(()=>[...document.querySelectorAll('.cs-pk input')].length);if(!its){ok(n+': no print panel',false);return}await ev(()=>[...document.querySelectorAll('.cs-pk input')].forEach((_,i)=>{const x=document.querySelectorAll('.cs-pk input')[i];if(!x.checked)x.click()}));await pr(n,'GroveLook.print()',want)};
 const all=async(tag,want)=>{
 await go('people','Casting');await ev(()=>GroveCast.print());await w(500);await look(tag+'casting',want);
 await go('locs','Scouting');await ev(()=>{const c=GroveShell.handle();GroveScout.print()});await w(600);await look(tag+'scouting',want);
 await go('hat');await ev(()=>GroveHat.tab&&0);
 const id=await ev(()=>{const s=GroveHat.squeeze();return s.decisions[0]&&s.decisions[0].id});if(id)await pr(tag+'decbrief',`(()=>{const b=document.createElement('i');b.dataset.id=${JSON.stringify(id)};b.dataset.a='dbprint';document.getElementById('main').appendChild(b);b.click()})()`,want);
 await go('hat','The Squeeze Report');for(const [k,l] of [['0','sum'],['1','full']]){await ev(k=>{const b=document.createElement('i');b.dataset.k=k;b.dataset.a='repm';document.getElementById('main').appendChild(b);b.click()},k);await w(700);await pr(tag+'squeeze-'+l,`document.querySelector('[data-a="prsq"]').click()`,r=>r.hs===0)}
 await go('credits');await pr(tag+'credits',"GroveCredits.doExp('final','pdf')",r=>r.hs===0);
 await go('wrap','Wrap Book');await pr(tag+'wbook','GroveWBook.pdf()');};
 await all('');
 // a theme color applied takes over; back to black and white after
 await go('call','Sheet Layout');await ev(()=>GroveSheets.set('theme','#1f3a5f'));await w(500);const T=r=>r.hb==='#1f3a5f';
 await go('needs');await pr('theme-needs','GroveNeeds.printDay()',T);await go('rights');await pr('theme-chain',"GroveRights.print('sum')",T);await go('people','Casting');await ev(()=>GroveCast.print());await w(500);await look('theme-casting',T);await go('sched','Print & Reports');await pr('theme-els',"prQuick('els',{})",T);
 await ev(()=>{const w=wmCfgB();w.bw=true;wmSave(w)});for(const [t,p,js,n] of [['rights',,"GroveRights.print('sum')",'bw-chain'],['postsch',,"GrovePost.print('cal')",'bw-cal'],['fest',,"GroveFest.print('plan')",'bw-fest'],['deliv',,"GroveDeliv.print('pw')",'bw-pw'],['hat',,'GroveHat.print()','bw-brief'],['credits',,"GroveCredits.doExp('final','pdf')",'bw-credits'],['needs','To Do','GroveNeeds.printTodo()','bw-todo']]){await go(t,p);await pr(n,js,r=>r.bw===r.n)}
 await ev(()=>{const w=wmCfgB();w.bw=false;wmSave(w)});
 // the switch is on every tool's print spot, and works twice
 for(const [t,p] of [['needs','To Do'],['needs','Returns'],['postsch','Print'],['rights','Print'],['fest','Print'],['deliv','Print'],['wrap','Close-Out']]){await go(t,p);for(const v of [true,false,true,false]){const b=page.locator('.gp-bw input').first();await b.click();await w(250);const g=await ev(()=>!!wmCfgB().bw&&true||false);if(g!==v){ok(`${t} ${p} B&W switch`,false);break}}ok(`${t} ${p||''} B&W switch twice`,await page.locator('.gp-bw').count()===2);if(process.env.SH)await shot(`${t}-${p}`)}
 if(errs.length)console.log(errs.slice(0,4).join('\n'))}
