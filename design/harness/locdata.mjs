// dump the sample's Locations data (LOCS, scout candidates, tech scouts, fixes, sets, days, crew, set operations) for the Locations mock
import fs from 'fs';
export default async function(page,ok){
 await page.evaluate(()=>GroveShell.tool('loc','Scouting'));await page.waitForTimeout(2000);
 const d=await page.evaluate(()=>{const h=GroveShell.handle();const all=t=>h.all(t).map(r=>Object.assign({id:r.id},r.d));
  const days={};try{for(const r of h.all('day')||[])days[r.id]=r.d}catch(x){}
  const sc={};for(const k of Object.keys(S))sc[k]={set:S[k].set,ie:S[k].ie,dn:S[k].dn,loc:S[k].loc,pg:S[k].pg||S[k].pages};
  let dd=null;try{dd=GroveDates.shootDays(h)}catch(x){}
  let fx=null;try{fx=document.querySelector('#main')?null:null}catch(x){}
  let crew=[];try{crew=GrovePeople.crewRoles().map(x=>({id:x.p.id,name:x.p.name,title:x.r&&x.r.title,dept:x.r&&x.r.dept}))}catch(x){}
  let ops=[];try{ops=GrovePeople.ops()}catch(x){}
  let clr={};try{for(const n of Object.keys(LOCS))clr[n]={rel:GroveClear.locRel(n),perm:GroveClear.permitsFor(n),cert:GroveClear.certsFor(n)}}catch(x){clr.err=String(x)}
  return {LOCS,cands:all('scand'),techs:all('tscout'),cfg:all('scoutcfg'),pq:all('pwrq'),scenes:sc,shoot:dd,crew,ops,clr,boardDays:typeof DAYS!=='undefined'?DAYS:null}});
 fs.writeFileSync('locdata.json',JSON.stringify(d,null,1));ok('dumped',1);
 // the Fix List rows as the live tool works them out
 await page.evaluate(()=>GroveScout.view('Fix List'));await page.waitForTimeout(800);
 const F=await page.evaluate(()=>[...document.querySelectorAll('#main tbody tr')].map(r=>[...r.querySelectorAll('td')].map(td=>{const s=td.querySelector('select');const i=td.querySelector('input:not([type=checkbox])');const c=td.querySelector('input[type=checkbox]');return c?(c.checked?'x':''):s?(s.selectedOptions[0]||{}).text:i?i.value:td.innerText.trim()})));
 fs.writeFileSync('locfix.json',JSON.stringify(F,null,1));
}
