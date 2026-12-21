// People panel in full (textContent of the whole docked panel), plus a minor and a person with two roles
import fs from 'fs';
const W=ms=>new Promise(r=>setTimeout(r,ms));const OUT='peoplive';
export default async function(page,ok,shot){
 const ev=(f,a)=>page.evaluate(f,a);
 const pan=async n=>{const t=await ev(()=>{const ph=document.querySelector('.gp-ph');if(!ph)return 'NO PANEL';const p=ph.parentElement;const C=[];
   for(const e of p.querySelectorAll('button,input,select,textarea,a,summary,label.gp-av,[role=button]')){const t=e.tagName;const lab=(e.getAttribute('aria-label')||e.placeholder||e.closest('.gp-f')?.querySelector('label')?.textContent||'').trim();
     if(t==='SELECT')C.push('S: '+lab+' ['+[...e.options].map(o=>o.text).join(' | ')+'] = '+(e.selectedOptions[0]||{}).text+(e.disabled?' (disabled)':''));
     else if(t==='INPUT'||t==='TEXTAREA')C.push('I('+(e.type||t)+'): '+lab+' = '+String(e.value).slice(0,40)+(e.disabled?' (disabled)':''));
     else C.push(t[0]+': '+(e.textContent||lab).trim().replace(/\s+/g,' ').slice(0,80))}
   return p.innerText+'\n\n== PANEL CONTROLS\n'+C.join('\n')});fs.writeFileSync(`${OUT}/full-${n}.txt`,t);await shot('full-'+n)};
 await ev(()=>GroveShell.tool('people','Roster'));await W(1800);
 const ids=await ev(()=>({cast:GrovePeople.castPP('3').id,dp:GrovePeople.dpPP(GrovePeople.dpRoles()[0]).id,crew:GrovePeople.crewRoles()[0].p.id,crew2:GrovePeople.crewRoles()[3].p.id}));
 for(const [k,id] of Object.entries(ids)){await ev(id=>GrovePeople.at(id),id);await W(800);await ev(()=>{window._gpSz=null;document.querySelectorAll('details.gp-sz').forEach(d=>d.open=true)});await W(300);await pan(k)}
 // a minor cast member, a two-role crew member, a cast member also on the crew
 await ev(id=>{GrovePeople.set(id,'minor',true,1)},ids.cast);await W(500);await ev(id=>GrovePeople.at(id),ids.cast);await W(700);await pan('cast-minor');
 await ev(id=>GrovePeople.roleAdd(id),ids.crew2);await W(500);await ev(id=>GrovePeople.role(id,1,'dept','CAMERA'),ids.crew2);await ev(id=>GrovePeople.role(id,1,'title','Steadicam Operator'),ids.crew2);await W(500);await ev(id=>GrovePeople.at(id),ids.crew2);await W(700);await pan('crew-two-roles');
 await ev(()=>GrovePeople.tab('crew'));await W(500);await shot('crew-two-roles-list');
 // view only: what a member without edit sees (simulated by the shell's own check is not possible here; the code paths are read from grove-people.js)
 // phone
}
