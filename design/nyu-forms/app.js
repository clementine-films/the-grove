const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.k);toast.k=setTimeout(()=>e.classList.remove('on'),1800)}
/* ---------- navigator ---------- */
const scr=$$('.scr');
scr.forEach(s=>{const a=document.createElement('a');a.textContent=s.dataset.n;a.dataset.go=s.id;$('#mnav').appendChild(a)});
function go(id,arg){scr.forEach(s=>s.classList.toggle('on',s.id===id));$$('#mnav a').forEach(a=>a.classList.toggle('on',a.dataset.go===id));
 try{history.replaceState(null,'','#'+id+(arg?'/'+arg:''))}catch(e){}window.scrollTo(0,0);$('#drw').classList.remove('on');
 if(id==='s4'&&arg)SS.k=arg;if(id==='s5'&&arg)OF=arg;drawAll()}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-go]');if(a){go(a.dataset.go,a.dataset.arg);return}
 const h=e.target.closest('.sec>h3');if(h&&!e.target.closest('button,input,select,label,.st')){h.parentNode.classList.toggle('shut');const k=h.parentNode.dataset.key;if(k)SHUT[k]=h.parentNode.classList.contains('shut')}
 const sw=e.target.closest('[data-sw] [data-v]');if(sw){[...sw.parentNode.children].forEach(x=>x.classList.toggle('on',x===sw));const k=sw.parentNode.dataset.sw;SW[k]&&SW[k](sw.dataset.v)}
 const r=e.target.closest('.redl');if(r&&!e.target.closest('button'))r.classList.toggle('open');
});
const SW={},SHUT={};
$('#drwX').onclick=()=>$('#drw').classList.remove('on');

/* ---------- sample facts (fictional sample production "Orchard Hours") ---------- */
const D=(y,m,d)=>new Date(y,m-1,d);
const fmt=x=>x.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
const iso=x=>`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;
const fromIso=s=>{const [y,m,d]=s.split('-').map(Number);return D(y,m,d)};
function bback(dt,n){const x=new Date(dt);let k=0;while(k<n){x.setDate(x.getDate()-1);const w=x.getDay();if(w&&w<6)k++}return x}
const TODAY=D(2027,2,15),CO=D(2027,3,11),DAY1=D(2027,3,12),RET=D(2027,3,17);
const PADUE=bback(DAY1,15),RMDUE=bback(CO,10);
const t12=m=>{let h=Math.floor(m/60),mm=m%60,ap=h>=12?'PM':'AM';h=h%12||12;return `${h}:${String(mm).padStart(2,'0')} ${ap}`};
const dur=m=>`${Math.floor(m/60)} hr${m%60?' '+m%60+' min':''}`;

/* ---------- source tags ---------- */
const TAGT={g:'',n:'Needs you',s:'Standard answer',y:'Yours',e:'Edited',sig:'Sign'};
const tagHtml=f=>f.k==='g'?`<span class="sg g">${esc(f.src)}</span>`:f.k==='sig'?`<span class="sg sig">${f.signed?'Signed':'Sign'}</span>`:`<span class="sg ${f.k}">${TAGT[f.k]}${f.k==='n'&&f.src?' · '+esc(f.src):''}</span>`;
const filled=f=>f.t==='sig'?!!f.signed:f.t==='ticks'?f.opts.some(o=>o[1])||f.k!=='n':f.t==='people'?f.v.length>0:f.t==='html'||f.t==='trs'||f.t==='rows'?true:String(f.v||'').trim()!=='';

/* ---------- form definitions ---------- */
const PEOPLE=['Arsh · Producer','Nell Park · Producer','Max Reyes · Director','Leo Marsh · 1st AD','Ivy Chen · 2nd AD','Priya Kaur · DP','Dev Shah · 1st AC','Kai Moreno · 2nd AC','Jo Kim · Gaffer','Sal Romero · Key Grip','Omar Haddad · Sound Mixer','Sam Cole · Prop Master','Gus Patel · Driver','Mo Diallo · PA'];
const f=(id,l,t,v,k,src,o)=>{if(t==='sig')k='sig';return Object.assign({id,l,t,v,k,src:src||'',orig:v,origK:k},o||{})};
/* transportation: per day, per vehicle (from the Travel plan; pickup / return days from Production & Set Needs) */
const TDAYS=[
 {k:'p',lab:'Pickup · Thu Mar 11',rows:[{veh:'Cargo van · Zip Van Rental',dr:'Gus Patel',call:9*60,from:'Zip Van Rental, Greenpoint',pas:'Dev Shah, Sal Romero',eq:'NYU checkout, Lensworks camera package, Grip & Glow G&E',sec:16*60+30,where:'Dev Shah\'s building garage (attended 24 hr), Bushwick'}]},
 {k:'1',lab:'Day 1 · Fri Mar 12',rows:[{veh:'Cargo van · Zip Van Rental',dr:'Gus Patel',call:4*60+45,from:'Crew Meet, 212 Knickerbocker Ave',pas:'Dev Shah, Kai Moreno, Jo Kim, Sal Romero',eq:'Camera, sound, G&E',sec:16*60+30,where:'Crew Meet garage'},{veh:'2016 Honda Fit · Nell Park\'s',dr:'Nell Park',call:4*60+30,from:'Bed-Stuy',pas:'Max Reyes, Priya Kaur, Leo Marsh',eq:'Monitors, props tote',sec:16*60+40,where:'Nell Park, street'}]},
 {k:'2',lab:'Day 2 · Sat Mar 13',rows:[{veh:'Cargo van · Zip Van Rental',dr:'Gus Patel',call:5*60+30,from:'Crew Meet, 212 Knickerbocker Ave',pas:'Dev Shah, Kai Moreno, Jo Kim, Sal Romero',eq:'Camera, sound, G&E',sec:18*60+5,where:'Crew Meet garage'},{veh:'2016 Honda Fit · Nell Park\'s',dr:'Nell Park',call:5*60+15,from:'Bed-Stuy',pas:'Max Reyes, Priya Kaur, Leo Marsh',eq:'Monitors',sec:17*60+20,where:'Nell Park, street'}]},
 {k:'3',lab:'Day 3 · Sun Mar 14',rows:[{veh:'Cargo van · Zip Van Rental',dr:'Gus Patel',call:5*60+30,from:'Crew Meet, 212 Knickerbocker Ave',pas:'Dev Shah, Kai Moreno, Jo Kim, Sal Romero',eq:'Camera, sound, G&E',sec:17*60,where:'Crew Meet garage'},{veh:'2016 Honda Fit · Nell Park\'s',dr:'Max Reyes',call:5*60+15,from:'Williamsburg',pas:'Priya Kaur, Leo Marsh',eq:'Monitors',sec:17*60,where:'Nell Park, street'}]},
 {k:'4',lab:'Day 4 · Mon Mar 15',rows:[{veh:'Cargo van · Zip Van Rental',dr:'Gus Patel',call:12*60,from:'Crew Meet, 212 Knickerbocker Ave',pas:'Dev Shah, Kai Moreno, Jo Kim, Sal Romero',eq:'Camera, sound, G&E, lantern + extinguisher',sec:23*60+30,where:'Crew Meet garage'}]},
 {k:'5',lab:'Day 5 · Tue Mar 16',rows:[{veh:'Cargo van · Zip Van Rental',dr:'Gus Patel',call:5*60+30,from:'Crew Meet, 212 Knickerbocker Ave',pas:'Dev Shah, Kai Moreno, Jo Kim, Sal Romero',eq:'Camera, sound, G&E',sec:17*60+15,where:'Dev Shah\'s building garage (attended 24 hr), Bushwick'}]},
 {k:'r',lab:'Return · Wed Mar 17',rows:[{veh:'Cargo van · Zip Van Rental',dr:'Gus Patel',call:8*60+30,from:'Bushwick',pas:'Dev Shah, Kai Moreno, Mo Diallo',eq:'All gear back: NYU 10:00 AM, Lensworks 11:30 AM, Grip & Glow 12:15 PM',sec:13*60+30,where:'Van returned, Zip Van Rental'}]}];
let TDAY='1';
const CANT=['CC Rentals','Edge Auto','U-Haul'];
function trRed(r){const out=[];if(/Max Reyes/.test(r.dr))out.push(['Max Reyes is the Director and drives on a shoot day','NYU (Safety Plan, rev. Aug 2026): "Directors cannot be designated drivers on shoot days."']);
 if(r.sec-r.call>12*60)out.push([`${r.dr}: ${dur(r.sec-r.call)} from driver call to vehicle secured`,'NYU (Safety Plan): "All crew, including drivers, must work within the 12-hour day."']);
 if(CANT.some(c=>r.veh.includes(c)))out.push([`${r.veh}: this company doesn't carry NYU's $500,000 liability`,'NYU (Safety Plan): CC Rentals, Edge Auto and U-Haul are named as vendors that don\'t provide the required coverage.']);return out}
let CHKIN=['Gus Patel · Driver','Dev Shah · 1st AC','Kai Moreno · 2nd AC','Mo Diallo · PA'];
const LOCS=[{n:'Orchard',a:'Hollow Creek Orchard, 41 Hollow Creek Rd, Warwick, NY',scn:'Sc 1, 2, 7, 8, 9, 13',hosp:'St. Anthony Community Hospital, Warwick',hold:'Barn, ground floor',bath:'Farmhouse downstairs bath'},
 {n:'Farmhouse',a:'Hollow Creek farmhouse, 41 Hollow Creek Rd, Warwick, NY',scn:'Sc 3, 4, 6, 10, 14',hosp:'St. Anthony Community Hospital, Warwick',hold:'Front parlor',bath:'Downstairs bath'},
 {n:'Farm Stand',a:'Route 94 farm stand, Warwick, NY',scn:'Sc 5, 11, 12',hosp:'St. Anthony Community Hospital, Warwick',hold:'Van + stand shed',bath:'Warwick Valley Kitchen (opens 7:00 AM)'}];

function mkSP(){return [
 {id:'names',h:'Names',rows:[f('dir','Director name (print)','txt','Max Reyes','g','People'),f('pro','Producer name (print)','txt','Arsh, Nell Park','g','People'),f('tit','Project title','txt','Orchard Hours','g','Settings'),f('sem','Project / semester & year','txt','Grad Film II · Spring 2027','g','Settings')]},
 {id:'trans',h:'Transportation and travel',rows:[
  f('pt','How cast and crew travel to set','ticks',null,'g','Travel plan',{opts:[['Public transportation',1],['Car service (Uber, Lyft, Yellow Cab)',0],['Personal vehicle',1],['Rented production vehicle',1]]}),
  f('prc','Vehicle rental company(ies) · people','txt','Zip Van Rental (Greenpoint)','e','Production & Set Needs',{chg:{tool:'Production & Set Needs',nv:'Greenpoint Van Co.'},orig:'Zip Van Rental',origK:'g'}),
  f('et','How the equipment travels','ticks',null,'g','Travel plan',{opts:[['Public transportation',0],['Car service',0],['Personal vehicle',1],['Rented production vehicle',1]]}),
  f('erc','Vehicle rental company(ies) · equipment','txt','Zip Van Rental','g','Production & Set Needs')]},
 {id:'sched',h:'Transportation schedule and plan',rows:[f('trs','Each vehicle, each day: driver call to vehicle secured','trs',null,'g','Travel plan')]},
 {id:'rent',h:'Rented production vehicles',rows:[
  f('r1','Confirm','ticks',null,'n','',{opts:[['The vehicle has the required $500,000 liability coverage',0],['I purchased the required Collision Liability Waiver',0],['I have copies of valid driver\'s licenses for all drivers',0]]}),
  f('rd','Name(s) of the driver(s)','txt','Gus Patel','g','Travel plan'),
  f('rp','Commercial plates: road maps and driving routes researched?','yn','','n','',{opts:['YES','NO'],sub:'Cargo van (Needs: "Cargo van") usually has commercial plates'})]},
 {id:'pers',h:'Personal production vehicles',rows:[
  f('p1','Confirm','ticks',null,'n','',{opts:[['Each vehicle has $500,000 in liability coverage',0],['Each vehicle has collision liability coverage',0],['I will take photos before using it and before returning it',0],['I have copies of valid driver\'s licenses for all drivers',0]]}),
  f('po','Owner(s) of each vehicle','txt','Nell Park · 2016 Honda Fit','g','Travel plan'),
  f('pd','Name(s) of the driver(s)','txt','Nell Park, Max Reyes','g','Travel plan',{red:()=>/Max Reyes/.test(SPV('pd'))?['Max Reyes (Director) is listed as a driver','NYU (Safety Plan): "Directors cannot be designated drivers on shoot days." Day 3 in the Travel plan has him driving.']:null})]},
 {id:'over',h:'Overnight travel and accommodations',rows:[
  f('trv','NYU Traveler registration (overnight, beyond 30 mi from Columbus Circle)','yn','N/A','g','Travel plan',{opts:['YES','NO','N/A'],sub:'No overnight stay in the Travel plan. Warwick, NY is about 39 mi from Columbus Circle (straight line, from Locations).'}),
  f('acc','Overnight accommodations','area','None: no overnight stay in the Travel plan.','g','Travel plan')]},
 {id:'stor',h:'Equipment storage',rows:[
  f('cs','Camera, lenses & sound: storage plan (dates, where)','area','','n','',{sub:'Indoors where a crew member sleeps. Never a locker, vehicle or street.'}),
  f('csw','Crew responsible for overnight storage','people',[],'n',''),
  f('os','All other equipment: storage plan','area','G&E stays locked in the cargo van in the attended Crew Meet garage, Mar 11–16.','y',''),
  f('pub','Equipment staging in public locations','area','No public locations: all three locations are private (Locations).','g','Locations')]},
 {id:'ret',h:'Equipment returns',rows:[
  f('tl','Return timeline, call to all equipment and vehicles back','area','Tue Mar 16 · crew call 7:00 AM · est. camera wrap 4:30 PM (Schedule) · leave Warwick 5:15 PM · Crew Meet 6:45 PM (Travel plan) · gear stored overnight\nWed Mar 17 · NYU check-in 10:00 AM · Lensworks 11:30 AM · Grip & Glow 12:15 PM · van back 1:30 PM (Production & Set Needs)','g','Schedule · Travel plan · Needs'),
  f('ci','NYU check-in crew (at least 4)','people',CHKIN,'g','Travel plan · return day',{red:()=>SPF('ci').v.length<4?[`${SPF('ci').v.length} on the check-in crew`,'NYU (Safety Plan): "For NYU check-ins, at least four (4) people are required."']:null}),
  f('lci','Later check-in requested 24 hours ahead','ticks',null,'n','',{opts:[['Not needed: check-in is within Production Center hours',0]]}),
  f('drv','Accommodations for the driver and support personnel','area','','n','',{sub:'Staggered calls, extra personnel. Everyone stays within the 12-hour day.'})]},
 {id:'wx',h:'Weather plans',rows:[
  f('wp','Weather plan for each location','area','','n','',{sub:'Mar 12–16 · Warwick, NY · exteriors: Sc 1, 2, 5, 7, 9, 11, 13 (Schedule)'}),
  f('wm','Who monitors the weather on set','people',[],'n',''),
  f('wo','How often they check','txt','','n','',{std:1}),
  f('ws','Which weather service','txt','','n','',{std:1}),
  f('w30','Exteriors: no restart until 30 min after the last thunder or lightning','ticks',null,'n','',{opts:[['Confirmed',0]]})]},
 {id:'hosp',h:'Hospital and emergency access',rows:[
  f('hl','Nearest 24-hour ER, each location','rows',null,'g','Locations',{rows:LOCS.map(l=>[l.n,l.hosp,''])}),
  f('ep','How to call for emergency help on set','area','Dial 911. The 1st AD makes the call and gives the address from the call sheet; the nearest crew member stays with the person; a PA meets the ambulance at the road.','s',''),
  f('pf','Remote location: nearest police and fire departments','area','','n','Locations · new fields',{sub:'The Grove fills this once Locations has Fire station and Police station.'})]},
 {id:'hold',h:'Holding areas and bathrooms',rows:[f('hb','Holding and bathrooms, each location','rows',null,'g','Locations',{rows:LOCS.map(l=>[l.n,`Holding: ${l.hold} · Bathroom: ${l.bath}`,''])})]},
 {id:'gen',h:'General cast & crew safety information',rows:[
  f('gc','Confirm','ticks',null,'n','',{opts:[['I will make Campus Safety, Grad Film Reporting, Wellness Exchange, Title IX, Bias Response and Protection of Minors available to all NYU student participants',0]]}),
  f('gs','Summary and link','area','The NYU safety contacts print in the setup block of every call sheet (Call Sheets).','g','Call Sheets',{std:1})]},
 {id:'sig',h:'Signatures',rows:[f('ds','Director signature','sig',''),f('dp','Director name (print)','txt','Max Reyes','g','People'),f('dd','Date','txt','','n',''),f('ps','Producer signature','sig',''),f('pp','Producer name (print)','txt','Arsh','g','People'),f('pd2','Date','txt','','n','')]}
]}
let SP=mkSP();
const allF=secs=>secs.flatMap(s=>s.rows);
const SPF=id=>allF(SP).find(x=>x.id===id),SPV=id=>SPF(id).v;

/* ---------- field rendering (shared) ---------- */
function fieldInput(x,form){
 const d=`data-fm="${form}" data-fid="${x.id}"`;
 if(x.t==='txt')return `<input type="text" ${d} value="${esc(x.v)}">`;
 if(x.t==='area')return `<textarea ${d} rows="${Math.max(3,String(x.v||'').split('\n').length+1)}">${esc(x.v)}</textarea>`;
 if(x.t==='ticks')return `<div class="ticks">${x.opts.map((o,i)=>`<label class="tick"><input type="checkbox" ${d} data-oi="${i}" ${o[1]?'checked':''}> ${esc(o[0])}</label>`).join('')}</div>`;
 if(x.t==='yn')return `<span class="sw" ${d}>${x.opts.map(o=>`<span data-yn="${o}" class="${x.v===o?'on':''}">${o}</span>`).join('')}</span>`;
 if(x.t==='sig')return `<span class="sigb" style="min-width:240px;margin:0">${x.signed?'<i style="font:italic 600 20px EB Garamond,serif;text-transform:none;letter-spacing:0">'+esc(x.signed)+'</i>':'&nbsp;'}</span> <button class="b" ${d} data-sign="1">${x.signed?'Clear':/signature/i.test(x.l)?'Sign with stored signature':'Initial with stored initials'}</button>`;
 if(x.t==='people')return `<div class="row">${x.v.map(p=>`<span class="tg" style="display:inline-flex;align-items:center;gap:4px;border:1.5px solid #111;padding:2px 4px 2px 8px;font-weight:900;font-size:12px">${esc(p)}<button ${d} data-prm="${esc(p)}" aria-label="Remove" style="border:0;background:none;font-weight:900">✕</button></span>`).join('')}<select ${d} data-padd="1"><option value="">+ Add from People…</option>${PEOPLE.filter(p=>!x.v.includes(p)).map(p=>`<option>${esc(p)}</option>`).join('')}</select></div>`;
 if(x.t==='rows')return `<table class="trt"><thead><tr><th>Location</th><th>${x.id==='hl'?'Hospital (Locations)':'Holding & bathroom (Locations)'}</th><th style="width:110px">${x.id==='hl'?'Miles':'Miles · hours'}</th></tr></thead><tbody>${x.rows.map((r,i)=>`<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td><input type="text" ${d} data-ri="${i}" value="${esc(r[2])}" style="width:100%"></td></tr>`).join('')}</tbody></table>${x.rows.some(r=>!r[2])?`<div class="mini" style="margin-top:4px"><span class="sg n">Needs you</span> miles (or Locations › new "miles" field)</div>`:''}`;
 if(x.t==='trs')return trsHtml();
 return esc(x.v);
}
function fieldRow(x,form){
 const rl=x.red&&x.red();const need=!filled(x)&&x.t!=='sig';
 return `<div class="fr ${rl?'red':need?'need':''}" data-row="${x.id}"><label>${esc(x.l)}${x.sub?`<span class="mini">${esc(x.sub)}</span>`:''}</label><div>${fieldInput(x,form)}${rl?`<div class="redl" data-redf="${x.id}">${esc(rl[0])}<div class="why">${esc(rl[1])}</div></div>`:''}</div>
 <div class="tg2">${tagHtml(x)}${x.k==='e'&&x.origK==='g'&&!x.chg?`<button class="lk" data-fm="${form}" data-fid="${x.id}" data-undo="1">Back to ${esc(x.src)}</button>`:''}${x.std&&x.k!=='s'&&filled(x)?`<button class="lk" data-fm="${form}" data-fid="${x.id}" data-std="1">★ Save as standard answer</button>`:''}${x.std&&x.k==='s'?`<span class="mini">Fills in on your next NYU production</span>`:''}</div>
 ${x.chg?`<div class="chg" data-chg="${x.id}">Changed in ${esc(x.chg.tool)}: “${esc(x.chg.nv)}”. Yours: “${esc(x.v)}”.<button class="b" data-fm="${form}" data-fid="${x.id}" data-use="1">Use new</button><button class="b" data-fm="${form}" data-fid="${x.id}" data-keep="1">Keep mine</button></div>`:''}</div>`;
}
function trsHtml(){
 const d=TDAYS.find(x=>x.k===TDAY);
 return `<div class="row" style="margin-bottom:6px"><span class="sw" data-sw="tday">${TDAYS.map(x=>`<span data-v="${x.k}" class="${x.k===TDAY?'on':''}">${x.k==='p'?'Pickup':x.k==='r'?'Return':'Day '+x.k}</span>`).join('')}</span><b>${esc(d.lab)}</b></div>
 <table class="trt" id="trT"><thead><tr><th>Vehicle</th><th>Driver · call</th><th>Passengers</th><th>Equipment</th><th>Secured</th><th>Hours</th></tr></thead><tbody>${d.rows.map(r=>{const rl=trRed(r);return `<tr class="${rl.length?'red':''}"><td><b>${esc(r.veh)}</b><div class="mini">from ${esc(r.from)}</div></td><td><b>${esc(r.dr)}</b><br>${t12(r.call)}</td><td>${esc(r.pas)}</td><td>${esc(r.eq)}</td><td>${t12(r.sec)}<div class="mini">${esc(r.where)}</div></td><td><b>${dur(r.sec-r.call)}</b></td></tr>${rl.map(x=>`<tr><td colspan="6" style="padding:0"><div class="redl" style="margin:0">${esc(x[0])}<div class="why">${esc(x[1])}</div></div></td></tr>`).join('')}`}).join('')}</tbody></table>
 <div class="mini" style="margin-top:4px">Prints as an attached page: "Transportation schedule, Mar 11–17" (7 days). Edit routes and drivers in the Travel plan.</div>`;
}
/* one handler for every form's fields */
const FORMS={sp:()=>SP};
function fget(form,id){return allF(FORMS[form]()).find(x=>x.id===id)}
function touched(x){if(x.k==='g'||x.k==='s'||x.k==='n')x.k=x.k==='n'?'y':'e'}
function redrawForm(form){if(form==='sp')drawSP();else if(form==='ss')drawSS();else drawOF()}
document.addEventListener('input',e=>{const t=e.target.closest('[data-fid]');if(!t||t.type==='checkbox'||t.tagName==='SELECT')return;const x=fget(t.dataset.fm,t.dataset.fid);if(!x)return;
 if(t.dataset.ri!=null){x.rows[+t.dataset.ri][2]=t.value}else{x.v=t.value;touched(x)}
 const row=t.closest('.fr');if(row){const tg=row.querySelector('.tg2');const k=x.k;const rl=x.red&&x.red();row.classList.toggle('red',!!rl);row.classList.toggle('need',!filled(x)&&x.t!=='sig'&&!rl);const old=row.querySelector('.redl');if(old)old.remove();if(rl){t.insertAdjacentHTML('afterend',`<div class="redl" data-redf="${x.id}">${esc(rl[0])}<div class="why">${esc(rl[1])}</div></div>`)}tg.innerHTML=tagHtml(x)+(k==='e'&&x.origK==='g'&&!x.chg?`<button class="lk" data-fm="${t.dataset.fm}" data-fid="${x.id}" data-undo="1">Back to ${esc(x.src)}</button>`:'')+(x.std&&k!=='s'&&filled(x)?`<button class="lk" data-fm="${t.dataset.fm}" data-fid="${x.id}" data-std="1">★ Save as standard answer</button>`:'')}
 counts()});
document.addEventListener('change',e=>{const t=e.target.closest('[data-fid]');if(!t)return;const x=fget(t.dataset.fm,t.dataset.fid);if(!x)return;
 if(t.type==='checkbox'&&t.dataset.oi!=null){x.opts[+t.dataset.oi][1]=t.checked?1:0;touched(x);redrawForm(t.dataset.fm)}
 if(t.dataset.padd&&t.value){x.v=[...x.v,t.value];touched(x);redrawForm(t.dataset.fm)}
 if(t.dataset.pick!=null){x.v=t.value;touched(x);redrawForm(t.dataset.fm)}});
document.addEventListener('click',e=>{const t=e.target.closest('[data-fid]');if(!t||t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT')return;const x=fget(t.dataset.fm,t.dataset.fid);if(!x)return;const fm=t.dataset.fm;
 const yn=e.target.closest('[data-yn]');if(yn){x.v=x.v===yn.dataset.yn?'':yn.dataset.yn;touched(x);redrawForm(fm);return}
 if(t.dataset.prm){x.v=x.v.filter(p=>p!==t.dataset.prm);touched(x);redrawForm(fm);return}
 if(t.dataset.sign){x.signed=x.signed?'':(/signature/i.test(x.l)?(/Producer/.test(x.l)?'Arsh':'Max Reyes'):'MR');redrawForm(fm);return}
 if(t.dataset.undo){x.v=x.orig;x.k=x.origK;redrawForm(fm);return}
 if(t.dataset.std){x.k='s';redrawForm(fm);toast('Saved to your NYU rule set');return}
 if(t.dataset.use){x.v=x.chg.nv;x.k='g';x.orig=x.v;x.origK='g';delete x.chg;redrawForm(fm);return}
 if(t.dataset.keep){delete x.chg;x.k='e';redrawForm(fm);return}});

/* ---------- 3 SAFETY PLAN ---------- */
SW.tday=v=>{TDAY=v;drawSP()};
function secCount(s){const r=s.rows.filter(x=>x.t!=='html');return [r.filter(filled).length,r.length,r.filter(x=>x.red&&x.red()).length+(s.id==='sched'?TDAYS.reduce((a,d)=>a+d.rows.reduce((b,r)=>b+trRed(r).length,0),0):0)]}
function drawSP(){
 $('#spSecs').innerHTML=SP.map(s=>{const [a,b,r]=secCount(s);const k='sp-'+s.id;const shut=SHUT[k]??!['trans','sched','ret'].includes(s.id);
  return `<div class="sec ${shut?'shut':''}" data-key="${k}" data-sp="${s.id}"><h3>${esc(s.h)}<span class="sp">${r?`<span class="chip rd">${r} to check</span>`:''}${a<b?`<span class="chip am">${b-a} need you</span>`:'<span class="chip bk">Filled</span>'}<span class="prog" style="width:80px"><i class="c" style="width:${a/b*100}%"></i></span></span></h3><div class="in" style="padding:0">${s.rows.map(x=>fieldRow(x,'sp')).join('')}</div></div>`}).join('');
 $('#spSt').innerHTML=stepsHtml(ROWS.find(r=>r.form==='sp'));counts();
}
function counts(){
 const a=allF(SP).filter(x=>x.t!=='html'),n=a.filter(filled).length;$('#spCount').textContent=`${n} of ${a.length} answered`;
 const ss=allSS(),m=ss.filter(filled).length;if($('#ssCnt'))$('#ssCnt').textContent=`${m} of ${ss.length} answered`;
 if(OFD[OF]&&OFD[OF].secs){const o=allF(OFD[OF].secs).filter(x=>x.t!=='html');$('#ofCount').textContent=`${o.filter(filled).length} of ${o.length} answered`}
}
$('#spPrev').onclick=()=>{$('#drwT').textContent='Safety Plan · preview';$('#drwB').innerHTML=`<div class="mini" style="margin-bottom:8px">ORCHARD HOURS_Safety Plan_V1_2027-02-15.pdf</div>`+SP.map(s=>`<div style="font:600 17px EB Garamond,serif;margin-top:10px;border-bottom:1.5px solid #111">${esc(s.h)}</div>`+s.rows.map(x=>`<div style="font-size:12px;margin-top:4px"><b>${esc(x.l)}:</b> ${x.t==='ticks'?x.opts.filter(o=>o[1]).map(o=>'☒ '+esc(o[0])).join(' ')||'—':x.t==='people'?esc(x.v.join(', '))||'—':x.t==='sig'?(x.signed?'<i>'+esc(x.signed)+'</i>':'(fillable signature field)'):x.t==='trs'?'see attached page':x.t==='rows'?x.rows.map(r=>esc(r[0]+': '+r[1]+(r[2]?' · '+r[2]+' mi':''))).join('; '):esc(x.v)||'—'}</div>`).join('')).join('');$('#drw').classList.add('on')};
$('#spPdf').onclick=()=>toast('ORCHARD HOURS_Safety Plan_V1_2027-02-15.pdf');

/* ---------- 4 SPECIAL SCENE FORM ---------- */
const SS={k:'fire',split:'one'};
const SSD={
 fire:{h:'Fire, Open Flames & Pyrotechnics',sub:'fire',scn:[{n:14,slug:'INT. FARMHOUSE – PORCH – NIGHT',d:'Day 4 · Mon Mar 15',pg:'8/8 pg · p. 11',type:'6+ candles, open flame, fireplace, sparklers',note:'Oil lantern, lit, hung on the porch rail',loc:1}],
  inc:[
   ['What?',[['Relevant script pages or scene numbers',1],['The type of fire, flame or pyrotechnic effect',1],['Practical or simulated (e.g. VFX)',0],['Interactions between performers and the fire source',0]]],
   ['When & Where?',[['Filming date(s)',1],['Location address(es), with the Locations folder',1],['Public or private',1],['Interior or exterior',1],['Ventilation plans (if indoors)',0],['Nearest fire exits',0],['Nearest fire department',0],['Permits or approvals, incl. owner approval',1]]],
   ['Who?',[['Cast & crew members',1],['Safety personnel',1],['Fire department personnel (if applicable)',0],['Pyrotechnics specialists (if applicable)',0],['Experience, responsibilities, comfort level for each',0]]],
   ['How?',[['Fire or pyrotechnic equipment',0],['Fuel source and quantity',0],['Ignition method (long-stem match, Bic / Zippo, short-stem match)',0],['Lighters tested by a crew member',0],['Containment',0],['Extinguishing',0],['PPE and flame-retardant materials',0],['Fuel storage and handling',0],['Emergency response',0],['Vendor and product information',0],['Guidance from experts or authorities',0]]]],
  add:['Actors walking with candles / lanterns','Actors holding candles in their lap','Candles not on a stationary hard surface','Minors lighting candles','Candles outside in windy conditions','Candles in small, enclosed spaces','HMU, wardrobe or set dressing close to a flame','Talent lighting a cigarette in another actor\'s mouth','Fireplaces using real wood / needing a lighter','Pouring boiling water (use room temperature)','Propane stoves, hot plates, fire pits, BBQs, torches'],
  docs:[['Completed Special Scene Form','ORCHARD HOURS_Fire_Special Scene Form.pdf',1],['Location photos','Farmhouse_porch_1.jpg … _4.jpg (Scouting)',1],['Overhead diagram of each setup','Sc 14_Setup A_plan.pdf (Shot Plot)',1],['Photos of the lantern and lighter','',0],['Fire extinguisher photo (type, expiration)','',0],['Written fire safety officer confirmation','',0]]},
 mpv:{h:'Moving & Stationary Picture Vehicles, Bikes / Scooters, Skating & Road Closures',sub:'vehicles',scn:[{n:12,slug:'INT. TRUCK – MOVING – DAY',d:'Day 5 · Tue Mar 16',pg:'4/8 pg · p. 9',type:'Moving vehicle (any engine)',note:'Walt\'s pickup, driven; hostess tray mount',loc:2}],
  inc:[
   ['What?',[['Relevant script pages or scene numbers',1],['Moving or stationary',1],['Practical or simulated',0],['Dialogue / performance while moving',0],['B-roll, towing, process trailer, external mounts, rigging',1]]],
   ['When & Where?',[['Filming date(s)',1],['Address(es) with cross-streets',0],['Public or private',1],['Road closures or traffic control',0],['How much of the area the production controls',0]]],
   ['Who?',[['Vehicle owner(s)',1],['Vehicle operator(s)',1],['Performers in the scene',1],['Stunt drivers (if applicable)',0],['Who locks up the area',0],['Police, flaggers, traffic control',0],['Experience and comfort for each operator / performer',0]]],
   ['How?',[['Movement, route and maximum speed',0],['Tricks, maneuvers, sudden movements',0],['Traffic and pedestrian control',0],['PPE',0],['Safety briefings and communication',0],['Emergency procedures',0],['Guidance from experts',0],['Confirm: seatbelts, helmets, traffic laws, planned paths',0]]]],
  add:['Minors riding bikes / skateboards','Minors in moving vehicles'],
  docs:[['Completed Special Scene Form','ORCHARD HOURS_MPV-Cars_Special Scene Form.pdf',1],['Driver\'s license(s)','',0],['Vehicle photos incl. plate','Walts_pickup_1.jpg (Needs · item photo)',1],['Vehicle make / model, owner','1979 Ford F-100 · Dale H. (Needs)',1],['Auto insurance ($500,000 liability)','',0],['Maps: vehicle path, crew positions, speeds','',0],['Hostess tray mount specs + rigging crew CV','',0]]}};
const SSA={};/* answers per form kind */
function mkSSA(k){const d=SSD[k],s=d.scn[0],L=LOCS[s.loc];
 const who=k==='fire'?'Cast: Tess Albright (June), Harold Brenner (Walt) · People\nSafety officer: Leo Marsh, 1st AD (Day 4) · Schedule\nFire safety officer: — not named yet (Specialists, Sc 14)\nLantern handled by: Sam Cole, Prop Master · Production & Set Needs':'Vehicle owner: Dale H., Hollow Creek Orchard (Needs · picture car)\nDriver: Harold Brenner (Walt), on camera · Script\nCast: Tess Albright (June), Harold Brenner (Walt) · People\nSafety officer: Leo Marsh, 1st AD (Day 5) · Schedule\nPrecision driver: — not named yet (Specialists, Sc 12)';
 return [
  {id:'hd',h:'Header',rows:[f('dn','Director\'s name & email','txt','Max Reyes · max.reyes@nyu.edu','g','People'),f('pa','Project title / Production Advisor','txt','Orchard Hours · Dana Whitfield','g','Settings')]},
  {id:'b1',h:'1 · What?',box:0,rows:[f('a1','Response','area',`Sc ${s.n} · ${s.slug} · ${s.pg} (Script)\nTagged: ${s.type} · “${s.note}” (Special scenes)\n`,'g','Script · Special scenes')]},
  {id:'b2',h:'2 · When & Where?',box:1,rows:[f('a2','Response','area',`${s.d}, Sc ${s.n} (Schedule)\n${L.a} · Private · NYU Location Agreement signed (Locations · Clearances)\n${s.slug.startsWith('INT')?'Interior':'Exterior'} (Script)\n`,'g','Schedule · Locations')]},
  {id:'b3',h:'3 · Who?',box:2,rows:[f('a3','Response','area',who+'\n','g','People · Schedule · Needs')]},
  {id:'b4',h:'4 · How?',box:3,rows:[f('a4','Response','area','','n','',{sub:'Always yours. The Grove never writes how something is done safely.'})]}]}
function allSS(){if(!SSA[SS.k])SSA[SS.k]=mkSSA(SS.k);return allF(SSA[SS.k])}
FORMS.ss=()=>{allSS();return SSA[SS.k]};
const ADD={fire:new Set(),mpv:new Set()},INC={};
SW.ssK=v=>{SS.k=v;drawSS()};SW.ssSplit=v=>{SS.split=v;drawSS()};
function drawSS(){
 const d=SSD[SS.k];allSS();const secs=SSA[SS.k];
 $$('[data-sw="ssK"] [data-v]').forEach(x=>x.classList.toggle('on',x.dataset.v===SS.k));
 $('#ssH').textContent=d.h;const row=ROWS.find(r=>r.form==='ss-'+SS.k);
 $('#ssMeta').innerHTML=`<span class="lv l3">Level 3</span><b>${d.scn.map(s=>'Sc '+s.n+' · '+esc(s.type)).join(' · ')}</b><span class="mini">Folder 2 › ${SS.k==='fire'?'Fire':'MPV/Cars'}</span>${SS.split==='per'?`<span class="chip">1 form per scene · ${d.scn.length} form${d.scn.length>1?'s':''}</span>`:''}<span class="mini" id="ssCnt"></span><span style="margin-left:auto">${stepsHtml(row)}</span>`;
 if(!INC[SS.k])INC[SS.k]=d.inc.map(g=>g[1].map(x=>x[1]));
 $('#ssBody').innerHTML=secs.map(s=>{const k='ss-'+SS.k+s.id;const shut=SHUT[k]??false;
  if(s.box==null)return `<div class="sec ${shut?'shut':''}" data-key="${k}"><h3>${esc(s.h)}</h3><div class="in" style="padding:0">${s.rows.map(x=>fieldRow(x,'ss')).join('')}</div></div>`;
  const x=s.rows[0],g=d.inc[s.box],ck=INC[SS.k][s.box];
  return `<div class="sec ${shut?'shut':''}" data-key="${k}"><h3>${esc(s.h)}<span class="sp">${tagHtml(x)}</span></h3><div class="box"><div><textarea data-fm="ss" data-fid="${x.id}" id="ssA${s.box}">${esc(x.v)}</textarea>${x.k==='e'?`<button class="b" style="margin-top:4px" data-fm="ss" data-fid="${x.id}" data-undo="1">Back to The Grove's lines</button>`:''}${x.sub?`<div class="mini" style="margin-top:4px">${esc(x.sub)}</div>`:''}</div>
  <div class="inc"><h5>NYU: include</h5>${g[1].map((it,i)=>(it[1]?`<label class="auto"><span style="width:13px;text-align:center">✓</span> ${esc(it[0])} · The Grove</label>`:`<label><input type="checkbox" data-inc="${s.box}:${i}" ${ck[i]?'checked':''}> ${esc(it[0])}</label>`)).join('')}</div></div></div>`}).join('')+
 `<div class="sec" data-key="ss-add"><h3>5 · Supporting documents<span class="sp"><span class="chip">${d.docs.filter(x=>x[2]).length} of ${d.docs.length} in the book</span></span></h3><div class="in" style="padding:0">${d.docs.map(x=>`<div class="bkr" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr) 90px"><span class="nm">${esc(x[0])}</span><span class="mini">${x[1]?'<span class="src" style="color:var(--grn)">● </span>'+esc(x[1]):'<span class="sg n">Upload in the Book</span>'}</span><span>${x[2]?'<span class="chip bk">In book</span>':''}</span></div>`).join('')}
 <div style="padding:10px 12px;border-top:1.5px solid #111"><div class="mini" style="font-weight:900;margin-bottom:4px">ADDENDUM PRESENTATION FOR THE UNDERWRITER · tick what applies</div><div class="ticks">${d.add.map((a,i)=>`<label class="tick"><input type="checkbox" data-add="${i}" ${ADD[SS.k].has(i)?'checked':''}> ${esc(a)}</label>`).join('')}</div>${ADD[SS.k].size?`<div class="warn" id="addW">Added to Folder 2 › ${SS.k==='fire'?'Fire':'MPV/Cars'}: “Addendum presentation for the underwriter (RM will advise)”.</div>`:''}</div></div></div>`;
 counts();
}
$('#ssBody').addEventListener('change',e=>{if(e.target.tagName==='TEXTAREA'){drawSS();return}const a=e.target.closest('[data-add]');if(a){const i=+a.dataset.add;a.checked?ADD[SS.k].add(i):ADD[SS.k].delete(i);syncAddRow();drawSS()}
 const c=e.target.closest('[data-inc]');if(c){const [b,i]=c.dataset.inc.split(':').map(Number);INC[SS.k][b][i]=c.checked?1:0}});
function syncAddRow(){['fire','mpv'].forEach(k=>{const id='add-'+k,has=ROWS.some(r=>r.id===id);if(ADD[k].size&&!has){const at=ROWS.findIndex(r=>r.sub===(k==='fire'?'Fire':'MPV/Cars'))+1;ROWS.splice(at,0,{id,f:'F2',sub:k==='fire'?'Fire':'MPV/Cars',l3:1,nm:'Addendum presentation for the underwriter (RM will advise)',st:0})}if(!ADD[k].size&&has)ROWS=ROWS.filter(r=>r.id!==id)})}
$('#ssWord').onclick=()=>toast(`ORCHARD HOURS_${SS.k==='fire'?'Fire':'MPV-Cars'}_Special Scene Form_V1_2027-02-15.docx`);
$('#ssPdf').onclick=()=>toast(`ORCHARD HOURS_${SS.k==='fire'?'Fire':'MPV-Cars'}_Special Scene Form_V1_2027-02-15.pdf`);

/* ---------- 5 OTHER FORMS ---------- */
const OFD={
 spa:{g:'Folder 1',n:'Student Project Agreement',file:'ORCHARD HOURS_Student Project Agreement.pdf',secs:[
  {id:'h',h:'Header',rows:[f('d','Director name (print)','txt','Max Reyes','g','People'),f('p','Producer name (print)','txt','Arsh','g','People'),f('t','Project title','txt','Orchard Hours','g','Settings'),f('c','Course / semester / year','txt','Grad Film II · Spring 2027','g','Settings'),f('di','Directing instructor','txt','Prof. R. Alvarez','g','Settings'),f('wi','Writing instructor','txt','','n','Settings'),f('pa','Production Advisor','txt','Dana Whitfield','g','Settings')]},
  {id:'i',h:'Director initials (10 sections)',rows:['Script','Schedule','Budget','Cast & Crew','Location','Equipment, Props & Transportation','Other','Review','Document Retention','Accidents & Claims'].map((s,i)=>f('in'+i,s,'sig',''))},
  {id:'s',h:'Signatures',rows:[f('ds','Director signature','sig',''),f('dd','Date','txt','','n',''),f('ps','Producer signature','sig',''),f('pd','Date','txt','','n','')]}]},
 tl:{g:'All folders',n:'Production Task List (NYU workbook)',file:'FTV AY27 Production Task List – Orchard Hours.xlsx',xl:1,secs:[
  {id:'h',h:'F1 · Production info',rows:[f('dn','Student Director\'s name','txt','Max Reyes','g','People'),f('dp','Student Dir. phone','txt','(917) 555-0112','g','People'),f('de','Student Dir. e-mail','txt','max.reyes@nyu.edu','g','People'),f('tt','Project / film title','txt','Orchard Hours','g','Settings'),f('cy','Course / yr','txt','Grad Film II · 2027','g','Settings'),f('ad','Production Advisor','txt','Dana Whitfield','g','Settings'),f('rv','Initial book review due','txt','Thu Feb 18 (about 3 weeks before checkout)','g','Production Timeline'),f('co','Equipment checkout','txt','Thu Mar 11','g','Production & Set Needs'),f('fd','First date of filming','txt','Fri Mar 12','g','Schedule'),f('er','Equipment return','txt','Wed Mar 17','g','Production & Set Needs')]},
  {id:'sb',h:'F1 · Script breakdown',rows:[f('xb','','html','','g','Script · Schedule')]},
  {id:'f2',h:'F2 · Special scenes',rows:[f('x2','','html','','g','Special scenes')]},
  {id:'f5',h:'F5 · Cast & crew',rows:[f('x5','','html','','g','People')]}]},
 cr:{g:'Folder 3',n:'Condition Report · Location 1',file:'Location 1_Orchard_Condition Report.docx',secs:[
  {id:'h',h:'Project information',rows:[f('sn','Student name','txt','Max Reyes','g','People'),f('id','NYU ID#','txt','','n','',{std:1}),f('em','E-mail','txt','max.reyes@nyu.edu','g','People'),f('ph','Contact phone','txt','(917) 555-0112','g','People'),f('dp','Department / school','txt','Tisch · Kanbar Institute · Grad Film','g','Settings'),f('pt','Project title','txt','Orchard Hours','g','Settings'),f('dt','Production start & end dates','txt','Fri Mar 12 – Tue Mar 16, 2027','g','Schedule'),f('in','Instructor / professor','txt','Prof. R. Alvarez','g','Settings'),f('sv','Prod. supervisor / advisor','txt','Dana Whitfield','g','Settings')]},
  {id:'l',h:'Location',rows:[f('ln','Location name (in script)','txt','ORCHARD – ROWS · ORCHARD – BARN · ORCHARD – HILLTOP · BARN','g','Script'),f('la','Location address','txt','41 Hollow Creek Rd, Warwick, NY','g','Locations'),f('oc','Owner / location contact name','txt','Dale H.','g','Locations'),f('oe','Owner / location contact email','txt','','n','Locations'),f('ww','Excessive wear and tear found?','yn','','n','',{opts:['YES','NO']})]},
  {id:'d',h:'Pre-existing damage',rows:[f('wh','When was it identified?','yn','','n','',{opts:['During initial scout','Upon arrival']}),f('wl','Location of damage','txt','','n',''),f('wd','Description of damage','area','','n',''),f('wp','Photos (at least 2)','txt','','n','',{sub:'Pick from this location\'s scouting photos, or upload'})]}]},
 ml1:{g:'Folder 3',n:'Marsh COI · Location 1 (Orchard)',file:'MARSH_Max Reyes_Location 1.pdf',pdf:1,secs:[
  {id:'a',h:'Requestor (Production Advisor)',rows:[f('rd','Request date','txt','02/15/2027','g','Today'),f('pn','Production Advisor name','txt','Dana Whitfield','g','Settings'),f('pe','Production Advisor email','txt','dw00@nyu.edu','g','Settings')]},
  {id:'b',h:'Certificate holder',rows:[f('en','Entity name','txt','Hollow Creek Orchard LLC','g','Location agreement'),f('cp','Contact person','txt','Dale H.','g','Locations'),f('ad','Address','txt','41 Hollow Creek Rd','g','Location agreement'),f('cz','City, State, Zip','txt','Warwick, NY 10990','g','Location agreement'),f('ph','Phone','txt','(845) 555-0141','g','Locations'),f('em','Email','txt','','n','Locations')]},
  {id:'c',h:'Other',rows:[f('dn','Date certificate needed','txt','03/04/2027','g','Insurance · due'),f('ti','Title of student production','txt','Orchard Hours','g','Settings'),f('sd','Filming start date','txt','03/12/2027','g','Schedule'),f('ed','Shoot end date','txt','03/16/2027','g','Schedule'),f('dr','Director name','txt','Max Reyes','g','People'),f('de','Director email','txt','max.reyes@nyu.edu','g','People'),f('do','Description of operations','area','Orchard Hours · Mar 12–16, 2027 · Max Reyes · 41 Hollow Creek Rd, Warwick, NY','g','Settings · Schedule · Locations')]}]},
 mv1:{g:'Folder 4',n:'Marsh COI · Lensworks Rentals',file:'MARSH_Max Reyes_Vendor 1.pdf',pdf:1,secs:[
  {id:'b',h:'Certificate holder',rows:[f('en','Entity name','txt','Lensworks Rentals NY, Inc.','g','Vendor record'),f('ad','Address','txt','','n','Vendor record',{sub:'Not on NYU\'s common cert-holder list: from the quote, or ask the vendor'}),f('cz','City, State, Zip','txt','','n','Vendor record'),f('ph','Phone','txt','(212) 555-0190','g','Vendor record'),f('em','Email','txt','rentals@lensworks.example','g','Vendor record')]},
  {id:'c',h:'Other',rows:[f('dn','Date certificate needed','txt','03/08/2027','g','Insurance · due'),f('ti','Title of student production','txt','Orchard Hours','g','Settings'),f('sd','Filming start / end','txt','03/12/2027 – 03/16/2027','g','Schedule'),f('dr','Director name · email','txt','Max Reyes · max.reyes@nyu.edu','g','People')]}]},
 cv1:{g:'Folder 4',n:'CSI COI · Lensworks Rentals',file:'CSI_Max Reyes_Vendor 1.pdf',pdf:1,secs:[
  {id:'a',h:'Policy holder (Student Director, exactly as on the CSI policy)',rows:[f('nm','Name','txt','Max Reyes','g','Insurance · CSI policy'),f('pn','Policy number','txt','CSI-4471029','g','Insurance · CSI policy'),f('ad','Address on your CSI policy','txt','88 Grand St, Apt 3','g','Insurance · CSI policy'),f('cz','City / State / Zip','txt','Brooklyn, NY 11211','g','Insurance · CSI policy'),f('em','Email','txt','max.reyes@nyu.edu','g','People'),f('ht','Home telephone','txt','(917) 555-0112','g','People'),f('pa','Production Advisor','txt','Dana Whitfield','g','Settings')]},
  {id:'b',h:'Rental',rows:[f('pr','Production name','txt','Orchard Hours','g','Settings'),f('dt','Shoot start & end date','txt','03/12/2027 – 03/16/2027','g','Schedule'),f('ch','Name & address of certificate holder / loss payee','area','Lensworks Rentals NY, Inc.\n(address needed)','g','Vendor record'),f('ev','Equipment order total replacement value','txt','$48,500','g','Production & Set Needs · quote'),f('rd','Rental dates','txt','03/11/2027 – 03/17/2027','g','Production & Set Needs')]}]},
 cr2:{g:'Folder 3',n:'Condition Report · Location 2',file:'',stub:'Farmhouse'},cr3:{g:'Folder 3',n:'Condition Report · Location 3',file:'',stub:'Farm Stand'},
 mv2:{g:'Folder 4',n:'Marsh COI · Grip & Glow NYC',stub:'Grip & Glow NYC'},cv2:{g:'Folder 4',n:'CSI COI · Grip & Glow NYC',stub:'Grip & Glow NYC'}};
Object.keys(OFD).forEach(k=>{FORMS['of-'+k]=()=>OFD[k].secs||[]});
let OF='spa';
function drawOF(){
 if(!OFD[OF])OF='spa';
 $('#ofList').innerHTML=[...new Set(Object.values(OFD).map(o=>o.g))].map(g=>`<div class="g">${g}</div>`+Object.entries(OFD).filter(([k,o])=>o.g===g).map(([k,o])=>{const a=o.secs?allF(o.secs).filter(x=>x.t!=='html'):[];const n=a.filter(filled).length;return `<a data-of="${k}" class="${k===OF?'on':''}"><span>${esc(o.n)}</span><span class="mini">${o.secs?n+'/'+a.length:''}</span></a>`}).join('')).join('');
 const o=OFD[OF];$('#ofH').textContent=o.n;const row=ROWS.find(r=>r.form==='of-'+OF);$('#ofSt').innerHTML=row?stepsHtml(row):'';
 if(!o.secs){$('#ofBody').innerHTML=`<div class="warn" style="border-color:#111;background:#fff">Same form as the one above it, for <b>${esc(o.stub)}</b>. (Left out of the mock to keep it short.)</div>`;$('#ofCount').textContent='';$('#ofDl').textContent='Download';return}
 $('#ofDl').textContent=o.xl?'Download filled workbook':o.pdf?'Download filled PDF':'Download';
 $('#ofBody').innerHTML=(o.pdf?`<div class="mini" style="margin-bottom:8px">Fills NYU's own form fields · <b>${esc(o.file)}</b> (renamed with the director's name, NYU's rule)</div>`:o.xl?`<div class="mini" style="margin-bottom:8px">Fills a copy of the NYU workbook you uploaded · <b>${esc(o.file)}</b> · Student / Advisor status columns stay yours</div>`:'')+
 o.secs.map(s=>{const k='of-'+OF+s.id;const shut=SHUT[k]??false;const a=s.rows.filter(x=>x.t!=='html'),n=a.filter(filled).length;
  return `<div class="sec ${shut?'shut':''}" data-key="${k}"><h3>${esc(s.h)}<span class="sp">${a.length?(n<a.length?`<span class="chip am">${a.length-n} need you</span>`:'<span class="chip bk">Filled</span>'):''}</span></h3><div class="in" style="padding:0">${s.rows.map(x=>x.t==='html'?`<div style="padding:10px 12px">${xlHtml(x.id)}</div>`:fieldRow(x,'of-'+OF)).join('')}</div></div>`}).join('');
 counts();
}
function xlHtml(id){
 if(id==='xb')return `<div class="mini" style="margin-bottom:6px"><span class="sg g">Script · Schedule</span> 14 scenes · character list #01 JUNE · #02 WALT · #03 MARISOL · NYU's dropdown wording</div><div class="xlw"><table class="xl"><thead><tr><th>Sc #</th><th>INT./EXT. + D/N</th><th>Slug line + location</th><th>Cast #</th><th>Scene description</th><th>Special scene type</th></tr></thead><tbody>${[[5,'EXT. – DAY','FARM STAND','01, 03','Marisol runs the stand like she owns it. June learns the prices.',''],[12,'INT. – DAY','TRUCK – MOVING','01, 02','Driving the last crates to the stand, neither speaks, then both laugh.','Moving & Stationary Picture Vehicle(s) / Road Closures'],[13,'EXT. – DAY','ORCHARD – HILLTOP','01','June watches the sun come up over the trees she is keeping.',''],[14,'INT. – NIGHT','FARMHOUSE – PORCH','01, 02','On the porch, Walt hands June the orchard ledger.','Fire / Flames / Pyrotechnics']].map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="mini" style="margin-top:4px">Sc 13 is DAWN on the Schedule: NYU's list has only DAY / NIGHT, so dawn, morning, magic hour and dusk go in as DAY; evening goes in as NIGHT (my mapping, change it if your PA reads it differently).</div>`;
 if(id==='x2')return `<div class="xlw"><table class="xl"><thead><tr><th>Question</th><th>Answer</th></tr></thead><tbody><tr><td>Any Special Scenes / Hazardous Activities?</td><td>YES</td></tr><tr><td>Fire, Open Flames, Pyrotechnics</td><td>YES · Lvl 3 (RM)</td></tr><tr><td>Moving & Stationary Picture Vehicles…</td><td>YES · Lvl 3 (RM)</td></tr><tr><td>Every other kind (15)</td><td>NO (N/A)</td></tr></tbody></table></div>`;
 return `<div class="xlw"><table class="xl"><thead><tr><th>Position / role</th><th>Name</th><th>NYU affiliation</th><th>NYU safety training?</th><th>E-mail</th><th>Phone</th><th>Allergies / dietary</th><th>Emergency contact</th></tr></thead><tbody>${[['Writer / Director','Max Reyes','','','max.reyes@nyu.edu','(917) 555-0112','None','R. Reyes · (917) 555-0170'],['Producer / UPM','Arsh','','','arsh@nyu.edu','(917) 555-0110','',''],['1st A.D.','Leo Marsh','','','','(917) 555-0113','Peanuts','S. Marsh · (646) 555-0144'],['D.P.','Priya Kaur','','','','(917) 555-0116','Vegetarian','']].map(r=>`<tr>${r.map((c,i)=>`<td class="${!c&&(i===2||i===3)?'n':''}">${esc(c)||(i===2||i===3?'People › new field':'')}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="mini" style="margin-top:4px">27 crew positions in NYU's list; unfilled ones get NYU's "*N/A*". Cast: character, last / first name, union (N/A / SAG / Other), minor (age), contact, dietary, emergency contact. All from People.</div>`;
}
$('#ofList').addEventListener('click',e=>{const a=e.target.closest('[data-of]');if(a){OF=a.dataset.of;try{history.replaceState(null,'','#s5/'+OF)}catch(x){}drawOF()}});
$('#ofDl').onclick=()=>toast(OFD[OF].file||OFD[OF].n);

/* ---------- 2 BOOK ROWS ---------- */
const PA=['Needed','Complete','Sent to PA','Approved'],RM=['Needed','Complete','Sent to PA','Ready for RM','Sent to RM','Approved'];
let ROWS=[
 {id:'r1',f:'F1',nm:'Final script with scene numbers',src:'Script Desk · Blue Rev',st:1},
 {id:'r2',f:'F1',nm:'Student Project Agreement (signed PDF)',form:'of-spa',st:0},
 {id:'r3',f:'F1',nm:'Production schedule',src:'Schedule · Shooting Schedule PDF',st:2,pa:'2027-02-12'},
 {id:'r4',f:'F1',nm:'Production budget',src:'Budget & Books · Top sheet',st:2,pa:'2027-02-12'},
 {id:'r5',f:'F1',nm:'CSI policy (with $25k equipment endorsement)',src:'Insurance · CSI policy',st:1},
 {id:'r6',f:'F1',nm:'I&RM Project Information Form',online:1,st:0},
 {id:'r7',f:'F1',nm:'Production Task List (NYU workbook)',form:'of-tl',st:1},
 {id:'r8',f:'F2',nm:'Safety Plan (completed, signed)',form:'sp',l3:1,st:0},
 {id:'r9',f:'F2',sub:'Fire',nm:'Special Scene Form · Fire',form:'ss-fire',l3:1,st:0},
 {id:'r10',f:'F2',sub:'Fire',nm:'Overhead diagram of each setup',src:'Shot Plot · Sc 14 plan',l3:1,st:1},
 {id:'r11',f:'F2',sub:'Fire',nm:'Fire extinguisher photo (type, expiration)',l3:1,st:0},
 {id:'r12',f:'F2',sub:'MPV/Cars',nm:'Special Scene Form · MPV/Cars',form:'ss-mpv',l3:1,st:0},
 {id:'r13',f:'F2',sub:'MPV/Cars',nm:'Proof of insurance ($500k auto / umbrella)',l3:1,st:0},
 {id:'r14',f:'F3',sub:'Location 1_Orchard, Scenes 1, 2, 7, 8, 9, 13',nm:'Condition Report',form:'of-cr',st:0},
 {id:'r15',f:'F3',sub:'Location 1_Orchard, Scenes 1, 2, 7, 8, 9, 13',nm:'Signed NYU Location Agreement',src:'Clearances · Releases › Orchard',st:2,pa:'2027-02-12'},
 {id:'r16',f:'F3',sub:'Location 1_Orchard, Scenes 1, 2, 7, 8, 9, 13',nm:'Marsh Location Request',form:'of-ml1',st:1},
 {id:'r17',f:'F4',sub:'Vendor 1_Lensworks Rentals',nm:'Marsh COI Request',form:'of-mv1',st:0},
 {id:'r18',f:'F4',sub:'Vendor 1_Lensworks Rentals',nm:'CSI COI Request',form:'of-cv1',st:1},
 {id:'r19',f:'F4',sub:'Vendor 1_Lensworks Rentals',nm:'Rental quote (director\'s name, dates, replacement values)',st:0},
 {id:'r20',f:'F5',nm:'Cast & Crew Contact List (Task List › F5)',form:'of-tl',st:1},
 {id:'r21',f:'F5',nm:'SAG-AFTRA Student Film Agreement + confirmation email',src:'Uploaded · SAG-AFTRA agreement.pdf',st:4,pa:'2027-02-10',ok:1}];
ROWS.forEach(r=>{if(r.ok){r.st=PA.length-1;delete r.ok}});
const FN={F1:'Production Info',F2:'Safety Plan',F3:'Locations',F4:'Rentals',F5:'Personnel'};
const stepsOf=r=>r.l3?RM:PA;
function formCount(r){if(!r.form)return null;let a;if(r.form==='sp')a=allF(SP);else if(r.form.startsWith('ss-')){const k=r.form.slice(3);if(!SSA[k])SSA[k]=mkSSA(k);a=allF(SSA[k])}else a=allF(OFD[r.form.slice(3)].secs);a=a.filter(x=>x.t!=='html');return [a.filter(filled).length,a.length]}
function stepsHtml(r){if(!r)return'';const S=stepsOf(r);return `<span class="st" data-row="${r.id}">${S.map((s,i)=>`<span data-k="${i}" class="${r.fix?'':i===r.st?'on'+(s==='Approved'?' ap':''):i<r.st?'done':''}">${s}${s==='Sent to PA'&&r.pa&&r.st>=i?`<i>${fmt(fromIso(r.pa)).replace(/^\w+, /,'')}</i>`:''}${s==='Sent to RM'&&r.rm&&r.st>=i?`<i>${fmt(fromIso(r.rm)).replace(/^\w+, /,'')}</i>`:''}</span>`).join('')}<span data-k="fix" class="fx ${r.fix?'on':''}">Fix</span></span>`}
function setStep(r,k){if(k==='fix'){r.fix=!r.fix;return}r.fix=false;const S=stepsOf(r);r.st=+k;const s=S[r.st];
 if(r.st>=S.indexOf('Sent to PA')&&!r.pa)r.pa=iso(TODAY);if(r.st<S.indexOf('Sent to PA'))delete r.pa;
 if(r.l3){if(r.st>=S.indexOf('Sent to RM')&&!r.rm)r.rm=iso(TODAY);if(r.st<S.indexOf('Sent to RM'))delete r.rm}}
document.addEventListener('click',e=>{const s=e.target.closest('.st[data-row] [data-k]');if(!s)return;const r=ROWS.find(x=>x.id===s.parentNode.dataset.row);setStep(r,s.dataset.k);drawAll()});
function bkRow(r){const fc=formCount(r),S=stepsOf(r);
 return `<div class="bkr" data-bk="${r.id}"><span class="nm">${esc(r.nm)}${r.fix?`<div class="mini" style="color:var(--red)">Back from review: fix and send again</div>`:''}</span>
 <span class="fillp">${fc?`<span class="mini">${fc[0]} of ${fc[1]} answered</span><span class="prog"><i class="c" style="width:${fc[0]/fc[1]*100}%"></i></span>`:''}</span>
 <span>${stepsHtml(r)}${r.st>=S.indexOf('Sent to PA')&&!r.fix?`<span class="sendd"><span class="mini">PA</span><input type="date" data-sd="pa:${r.id}" value="${r.pa||''}"></span>`:''}${r.l3&&r.st>=S.indexOf('Sent to RM')&&!r.fix?`<span class="sendd"><span class="mini">RM</span><input type="date" data-sd="rm:${r.id}" value="${r.rm||''}"></span>`:''}</span>
 <span>${r.form?`<button class="b" data-fill="${r.form}">Fill</button>`:r.src?`<span class="src"><i>●</i>${esc(r.src)}</span>`:r.online?`<span class="mini">Submitted online</span>`:`<button class="b" data-upl="${r.id}">Upload</button>`}</span></div>`}
function drawBook(){
 const live=ROWS,c=k=>live.filter(r=>!r.fix&&stepsOf(r)[r.st]===k).length,sent=live.filter(r=>!r.fix&&r.st>=2).length;
 $('#bkHead').innerHTML=`<div class="lvbar"><div class="big"><span class="lv l3" style="border-color:#fff">L3</span>Level 3</div><div class="dt"><span>Share with your PA</span><b>${fmt(PADUE)}</b><span>15 business days before Day 1</span></div><div class="dt"><span>Due to Risk Management</span><b>${fmt(RMDUE)}</b><span>10 business days before checkout</span></div><div class="dt"><span>Sent</span><b>${sent} of ${live.length}</b></div><div class="dt"><span>Approved</span><b>${c('Approved')}</b></div></div>`;
 $('#bkFolders').innerHTML=Object.keys(FN).map(fk=>{const rs=ROWS.filter(r=>r.f===fk),k='bk-'+fk,shut=SHUT[k]??false;const subs=[...new Set(rs.map(r=>r.sub||''))];
  return `<div class="sec ${shut?'shut':''}" data-key="${k}"><h3>${fk} · ${FN[fk]}<span class="sp"><span class="mini">${rs.filter(r=>r.st>=2&&!r.fix).length} of ${rs.length} sent</span></span></h3><div class="in" style="padding:0">${subs.map(s=>(s?`<div class="sub" style="font:italic 600 15px EB Garamond,serif;color:var(--or);padding:6px 12px 2px">${esc(s)}${fk==='F2'?' <span class="lv l3">L3</span>':''}</div>`:'')+rs.filter(r=>(r.sub||'')===s).map(bkRow).join('')).join('')}</div></div>`}).join('');
 $('#sideA').innerHTML=`<h4>Clearances</h4>`+['Releases','Permits','Insurance','Production Book','Music','Placements','Forms'].map(x=>`<a class="${x==='Production Book'?'on':''}">${x}</a>`).join('');
}
$('#bkFolders').addEventListener('click',e=>{const b=e.target.closest('[data-fill]');if(b){const v=b.dataset.fill;if(v==='sp')go('s3');else if(v.startsWith('ss-'))go('s4',v.slice(3));else go('s5',v.slice(3));return}
 const u=e.target.closest('[data-upl]');if(u){const r=ROWS.find(x=>x.id===u.dataset.upl);r.src='Uploaded · '+r.nm.split(' ').slice(0,2).join(' ')+'.pdf';r.st=Math.max(r.st,1);drawBook()}});
$('#bkFolders').addEventListener('change',e=>{const d=e.target.closest('[data-sd]');if(d){const [k,id]=d.dataset.sd.split(':');const r=ROWS.find(x=>x.id===id);if(d.value)r[k]=d.value;drawBook()}});
/* Mark sent */
function msList(){const all=$('#msAll').checked;$('#msList').innerHTML=ROWS.filter(r=>r.st===1&&!r.fix).map(r=>`<label class="tick" style="display:flex;margin:3px 0"><input type="checkbox" data-ms="${r.id}" ${all?'checked':''}> <span class="trg">${r.f}</span> ${esc(r.nm)}</label>`).join('')||'<div class="mini">No rows are Complete.</div>'}
$('#mkSent').onclick=()=>{$('#bkSend').classList.remove('hide');$('#msD').value=iso(TODAY);msList()};
$('#msX').onclick=()=>$('#bkSend').classList.add('hide');
$('#msAll').onchange=msList;
$('#msGo').onclick=()=>{const d=$('#msD').value||iso(TODAY);const ids=$$('#msList [data-ms]:checked').map(x=>x.dataset.ms);ids.forEach(id=>{const r=ROWS.find(x=>x.id===id);r.st=2;r.pa=d});$('#bkSend').classList.add('hide');toast(`${ids.length} row${ids.length===1?'':'s'} marked Sent to PA`);drawBook()};
$('#pbZip').onclick=()=>{$('#drwT').textContent='Download book';$('#drwB').innerHTML=`<div class="mini" style="margin-bottom:8px">ORCHARD HOURS_Production Book_2027-02-15.zip</div>`+Object.entries(FN).map(([k,n],i)=>`<div style="font-weight:900;margin-top:8px">Folder ${i+1} – ${n}</div>`+ROWS.filter(r=>r.f===k&&r.st>=1).map(r=>`<div class="mini" style="padding-left:14px">${r.sub?esc(r.sub)+' / ':''}${esc(r.nm)}</div>`).join('')).join('')+`<button class="b or" style="margin-top:12px">Download</button>`;$('#drw').classList.add('on')};

/* ---------- 1 PLAN MAP ---------- */
const PM=[
 ['Student Project Agreement','F1',[['g','Director, producer, title, course, instructors, advisor','Settings · People'],['sig','Ten "Dir. Initial" lines, both signatures, dates','']]],
 ['Production Task List','All',[['g','Prod. info header and key dates','Settings · Schedule · Needs · Timeline'],['g','Character list + scene breakdown, NYU wording','Script · Schedule'],['g','Special scenes YES/NO + levels','Special scenes'],['g','Locations: set names, cert holder, permission type','Locations · Clearances'],['g','Rentals: vendor, type, address, CSI policy','Needs · Insurance · vendor'],['g','Cast & crew contact list','People'],['n','NYU affiliation + safety training (until People has them)','People › new'],['n','Student / Advisor status columns','']]],
 ['I&RM Project Information Form','F1',[['n','Submitted online at NYU; row keeps the date','']]],
 ['Safety Plan','F2',[['g','Names, title, semester','Settings · People'],['g','How people and gear travel, rental companies','Travel plan · Needs'],['g','Transportation schedule, every day','Travel plan · Needs'],['g','Drivers, vehicle owners','Travel plan'],['n','Insurance / license / waiver confirmations','You tick'],['g','NYU Traveler, accommodations','Travel plan · Locations'],['n','Camera & sound storage plan + who','You'],['g','Return timeline, check-in crew','Schedule · Travel · Needs'],['n','Weather plan; SWAP who','You'],['s','SWAP how often, which service','Standard answer'],['g','Hospital, holding, bathrooms per location','Locations'],['n','Miles; police and fire stations','Locations › new'],['s','Emergency process, safety summary','Standard answer'],['sig','Director + producer signatures','']]],
 ['Special Scene Forms (17 kinds)','F2',[['g','Header: director, email, title, advisor','People · Settings'],['g','1 What: scenes, pages, tagged type + note','Script · Special scenes'],['g','2 When & where: dates, address, INT/EXT, public/private, agreement','Schedule · Locations · Clearances'],['g','3 Who: cast, safety officer, specialist, handler','People · Schedule · Needs'],['n','Practical vs simulated, experience, comfort','You'],['n','4 How: always yours','You'],['g','5 Supporting documents by file name','Production Book']]],
 ['Location Condition Report','F3',[['g','Project info, location, owner contact','Settings · People · Locations'],['n','NYU ID#','Standard answer'],['n','Wear and tear, damage, photos','You (photos from Scouting)']]],
 ['NYU Location Agreement','F3',[['g','Already built: Clearances › Releases › location','Clearances']]],
 ['Marsh COI Request (locations, vendors)','F3 · F4',[['g','Advisor, cert holder, dates, director, description','Settings · Locations · vendor · Insurance'],['n','Cert holder address when not on NYU\'s list','Vendor record']]],
 ['CSI COI Request (equipment vendors)','F4',[['g','Policy holder, policy #, address (as on CSI)','Insurance · CSI policy'],['g','Cert holder, replacement value, rental dates','Needs · quote · vendor']]]];
function drawPM(){const only=$('#pmYou').checked;
 $('#pmGrid').innerHTML=PM.map(([n,fo,it])=>{const l=it.filter(x=>!only||x[0]!=='g');if(!l.length)return'';return `<div class="card"><h4>${esc(n)}<span class="mini">${fo}</span></h4><ul style="list-style:none;padding:0">${l.map(([k,t,s])=>`<li style="display:grid;grid-template-columns:96px 1fr;gap:6px;align-items:start;margin:4px 0"><span>${k==='g'?'<span class="sg g">Tool</span>':k==='s'?'<span class="sg s">Standard</span>':k==='sig'?'<span class="sg sig">Sign</span>':'<span class="sg n">Needs you</span>'}</span><span><b>${esc(t)}</b>${s?`<br><span class="mini">${esc(s)}</span>`:''}</span></li>`).join('')}</ul></div>`}).join('')}
$('#pmYou').onchange=drawPM;

/* ---------- draw ---------- */
function drawAll(){const on=($('.scr.on')||{}).id;drawPM();drawBook();if(on==='s3')drawSP();if(on==='s4')drawSS();if(on==='s5')drawOF();counts()}
window.__reset=()=>{SP=mkSP();delete SSA.fire;delete SSA.mpv;drawAll()};
(()=>{const h=(location.hash||'#s1').slice(1).split('/');go(h[0]||'s1',h[1])})();
