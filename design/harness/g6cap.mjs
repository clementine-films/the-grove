// 4.15 group 6: every print on the list as it is live, color and Black & White (pages as pictures + text)
import fs from 'fs';
export default async function(page,ok,shot,errs){const out=process.argv[2];const w=ms=>page.waitForTimeout(ms);const R={};
 const go=async(t,p)=>{await page.evaluate(([t,p])=>GroveShell.tool(t,p),[t,p]);await w(1600)};
 const T=async(n,js)=>{const r=await page.evaluate(async js=>{try{let s=null;const o=GrovePrint.print;GrovePrint.print=async g=>{s=g};try{let x=eval(js);if(x&&x.then)x=await x;if(!s&&x)s=typeof x==='function'?x:()=>x}finally{GrovePrint.print=o}if(!s)return {err:'no source'};const S=s();const O={};for(const bw of [false,true]){const h=wmCfgB();h.bw=bw;wmSave(h);const S2=s();const P=await GrovePrint.build(S2.h,S2.opt||{});O[bw]={bw:P.length&&P.every(p=>p.classList.contains('bw')),n:P.length,t:P.map(p=>{const q=p.cloneNode(true);q.querySelectorAll('style').forEach(z=>z.remove());return q.textContent.replace(/\s+/g,' ').trim()})};if(!bw){document.getElementById('ppx')?.remove();const d=document.createElement('div');d.id='ppx';d.style.cssText='position:absolute;left:0;top:0;z-index:99999;background:#888;display:flex;flex-direction:column;gap:14px';P.forEach(p=>d.appendChild(p));document.body.appendChild(d)}}const h=wmCfgB();h.bw=false;wmSave(h);return {O,file:S.file}}catch(e){return {err:String(e.stack||e).slice(0,300)}}},js);
  if(r.err){console.log(n,'ERR',r.err);return}R[n]=r;console.log(n,'pages',r.O.false.n,'bw reaches',r.O.true.bw,r.file);const k=Math.min(3,await page.locator('#ppx>*').count());for(let i=0;i<k;i++)await page.locator('#ppx>*').nth(i).screenshot({path:`${out}/${n}-${i+1}.png`}).catch(()=>{});await page.evaluate(()=>document.getElementById('ppx')?.remove())};
 await go('rights');await T('index',"GroveRights.print('idx')");
 await go('postsch','Print');await T('drives',"GrovePost.print('drives')");
 await go('deliv');await T('paperidx',"GroveDeliv.print('pw')");await T('assets',"GroveDeliv.print('as')");
 await go('fest','Print');await T('rule',"(()=>{const f=GroveFestLib.all().find(s=>s.status==='active');GroveFest.prFest&&GroveFest.prFest(f.id);return GroveFest.print('rs')})()");await T('subs',"GroveFest.print('subs')");await T('plans',"GroveFest.print('path')");
 await go('clear','Placements');await T('place',"GrovePlace.print()");
 await go('wrap');for(const k of ['loc','perm','ret','kept'])await T('wb-'+k,`(async()=>{const x=GroveWBook._sec&&GroveWBook._sec('${k}');return x})()`);
 await go('hat','Decision Brief');await T('decision',"(()=>{const b=document.querySelector('[data-a=dbprint]');if(b)b.click()})()");
 await go('hat','The Squeeze Report');await T('squeeze',"(()=>{document.querySelector('[data-a=prsq]').click()})()");
 await T('brief',"GroveHat._prSrc?GroveHat._prSrc():null");
 await go('sb','Print');await page.evaluate(()=>{GroveSB.pr('sel','kf',true)});await T('story',"GroveSB._src");
 await go('tl','Print');await page.evaluate(()=>{GroveTL.prTog('cd',true);GroveTL.prTog('wk',true)});await T('timeline',"GroveTL._src");
 await go('sched','Print & Reports');await T('cal',"(()=>{const c=prCfg();c.sel=['cal'];const {h,sel}=prPages();return {h,sel,opt:{bw:!!wmCfgB().bw}}})");
 await go('loc','Scouting');await T('scout',"(()=>{let L=null;const o=GroveLook.open;GroveLook.open=(i)=>{L=i};GroveScout.print();GroveLook.open=o;return {h:L.map(i=>i.fn('#bd5103')).join(''),sel:[1],opt:{bw:!!wmCfgB().bw}}})");
 await go('budget');await T('pitch',"GroveBB.act&&0||GroveBBCash.ppPrint()");
 await go('credits');await T('credits',"GroveCredits.pdf&&GroveCredits.pdf()");
 fs.writeFileSync(out+'/pages.json',JSON.stringify(R,null,1))}
