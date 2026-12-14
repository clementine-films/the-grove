/* The Grove · Special scenes, the Production Book and Reviews & filings. Agreed Dec 13 (7:18–8:19 PM, mock
   design/special-scenes/mock.html) + the NYU forms answers (9:03 PM).
   - ONE tag, Script Desk's lists: NYU production → Script Desk's RISK chart (NYU FTV Special Scenes / Hazardous
     Activities, rev. 7/8/2026; levels 2 / 3, "Level 2 or 3" types take the level chosen on each tag); outside
     production → Script Desk's general SAFE checklist (no levels). Stored on the scene exactly as Script Desk does:
     S[sc].risk [{id,lvl,cat,sub,note,q}] · S[sc].safe [{id,cat,note,q}]. Linked scripts bring Script Desk's tags in
     (grove-sdsync.js); tags made here on a linked scene are kept (src:'g').
   - The Grove adds: the specialist per type (✕ removes it from a scene), the call-sheet safety lines (grove-safety.js),
     the production's level + Risk Management date, and SUGGESTIONS from facts (Lighting Plan, Locations, Needs,
     Casting; Script Desk's word spotting on an imported script; scene headings when there is no script). Suggestions
     never lower a level and never tag on their own. A dismissed one stays dismissed until its fact changes.
   - Board: no mark on strips; a day with special scenes shows ONE mark beside its date (day's highest level, or
     "Safety" outside NYU), hover lists scenes, types and specialists.
   - Clearances & Releases side tab: "Production Book" on NYU productions (Special scenes · Book · Reviews & filings),
     "Safety / Hazards" outside (Safety · Reviews & filings). Badge = suggestions waiting.
   - Book rows: Needed → Complete → Sent to PA → Approved (Level 3 rows add Ready for RM → Sent to RM) + Fix from any
     step. Sent stamps today (editable). NO NYU date ever blocks anything: late = amber.
   - NYU dates: share with the Production Advisor 15 business days before the FIRST SHOOT DAY; Risk Management 10
     business days before equipment checkout (Level 3); initial book review about 3 weeks before checkout.
   Records: `ssb` (area clear) {rows:{key:{s,d:{},note}}, coi:{loc:0|1} (unticked until she ticks), vcoi:{vendor:0|1} (default: not for vehicle-only vendors), vpap:{vendor:0|1}, rf:[item], sent:{id:iso}, gen, irm, show}
            `pbx~<key>` an uploaded file {u,n,at}. Dismissed suggestions live on the scene: S[sc].ssd {key:fact}. */
(function(){
  'use strict';
  const RISK=[
   ['air','Airports & Aircraft (including drones / UAS)','',[['a',3,'Airports, aircraft or drones','Airports & Aircraft, including drones / UAS photography.']]],
   ['animals','Animals, Livestock & Pets','',[['a',2,'Household pets (vaccinated)','Typical household animals with immunizations (dogs, cats, birds, fish, etc.).'],['b',3,'Livestock, wild or exotic animals','Livestock, "wild" animals, animals that require wranglers and exotic household pets (insects, spiders, snakes, reptiles, chickens, pigs, large animals, etc.).']]],
   ['stunts','Choreographed Stunts, Fights, Falls, Contact Sports & Physical Restraints','',[['a',2,'Faked hit or light fall, no contact','Faked slap, punch, kick, or light fall that will be storyboarded and explained how the shot will be done without contact or injury.'],['b',3,'Needs a stunt coordinator','More complex stunts/fights requiring a stunt coordinator, including most trips/falls.'],['c',3,'Restraints or breathing restricted','Any stunt/wardrobe/prop that could restrict breathing/airways, or physical restraints on any part of the body (handcuffs, rope tied-up, taped mouth, etc.).']]],
   ['build','Construction, Platforms, Sets/Walls/Flats, Custom or Advanced Rigging','',[['a',2,'Freestanding flats','Stand-alone flats; freestanding or simple flats only.'],['b',2,'Small prop / dressing builds','Small props and similarly small projects for set dressing or production design.'],['c',3,'Set construction or platforms','Set construction/platforms, including a professional volunteer designer/construction coordinator, third-party contractor or platform construction.'],['d',3,'Power tools or blades for builds','Use of power tools or tools with sharp blades for construction/building for production design.']]],
   ['drones','Drones/UAS Photography','See also Airports & Aircraft.',[['a',3,'Drones / UAS photography','Drones/UAS Photography (see also Airports & Aircraft).']]],
   ['fire','Fire, Open Flames, Pyrotechnics','',[['a',2,'1–5 candles, lighter, stove','A few candles (1 to 5), a cigarette lighter, a stove/oven being used as intended.'],['b',3,'6+ candles, open flame, fireplace, sparklers','Multiple candles (more than 5), open flames/fire pits/fireplaces, "sparklers".'],['c',3,'Any outdoor fire','Outdoor fires of any kind.'],['d',3,'Pyrotechnics or fireworks','Pyrotechnics or fireworks (requires a specialist).']]],
   ['haz','Hazardous Locations','',[['a',3,'Abandoned or collapsed structures','Abandoned / collapsed structures or towns, etc.'],['b',3,'Factory, construction or work site','Factories, construction and/or work sites, etc.'],['c',23,'Remote wilderness (caves, cliffs, trails)','Remote wilderness & nature (caves, cliffs, hiking/climbing trails, etc.). Large parks/forestry locations not close to a ranger or other families are Level 3. RM or PA; complexity & risks TBD.'],['d',3,'Extreme weather or climate','Extreme weather/climate locations.']]],
   ['tools','Hazardous Tools: Used as intended as a prop','For any tool used in a menacing way, use Weapons → Tool as a weapon.',[['a',2,'Household tool used normally','Traditional use of common household tools (e.g. kitchen knife under 6", scissors) used for cooking or normal use, not as a weapon.'],['b',3,'Sharp, hot, powered or heavy tool','Any tool or equipment used as a prop that has an elevated risk during filming due to sharpness, heat, moving parts, power source or weight.']]],
   ['intl','International Production','Consult the PA & RM early; some countries need extra review time.',[['a',2,'Advisory Level 1–2 country','State Department Advisory Level 1 or 2 country (and no special scenes requiring RM review).'],['b',3,'Advisory Level 3–4 or listed country','State Department Advisory Level 3 or 4 country, or any countries/areas on NYU’s list.'],['c',3,'Special-coverage country (6–8 wks)','Special coverage country: needs 4 weeks’ lead time with the insurer; begin the process 6–8 weeks ahead. Grad students: consult Tom Mangan.']]],
   ['misc','Miscellaneous Other','',[['a',2,'Elevated-risk activity, no category','Any proposed activity that may involve an elevated risk but does not clearly fit another Special Scene category.'],['b',23,'Elevated-risk element, TBD','Any proposed production element that may involve an elevated risk but does not clearly fit another category. Level 2 or 3; RM or PA, complexity & risks TBD.']]],
   ['vehicles','Moving & Stationary Picture Vehicles; includes Bicycles/Scooters/Rollerskates/etc. and Road Closures','Includes bicycles, scooters, rollerskates, etc.',[['a',2,'Parked / prop vehicle','Stationary/prop vehicle (non-moving).'],['b',2,'Normal bike riding, helmet','Bicycles (normal riding, with helmet); camera on tripod or handheld.'],['c',3,'Stunt biking/skating or camera on a vehicle','Bicycles or rollerskating (stunt riding and/or without helmet); moving camera on a bike or vehicle.'],['d',3,'Moving vehicle (any engine)','Moving vehicle (anything with an engine).'],['e',3,'Road closure / crew in the roadway','Road closures (with or without vehicles). Required whenever cast/crew/equipment are positioned within the limits of an active roadway.']]],
   ['intimacy','Nudity, Simulated Sex & Non-Consensual Acts','Consultation with the NYU Intimacy Advisor is required.',[['a',3,'Nudity or modesty garments','Nudity: actual or prosthetic nudity as defined by NYU, including with less than full opaque covering, or any implied nudity that requires modesty garments.'],['b',3,'Simulated sex','Simulated sex of any kind as defined by NYU. Actual sex acts are prohibited.'],['c',3,'Non-consensual acts','Non-consensual acts: any simulated bodily or verbal harassment or abuse. If unsure, schedule a call with NYU’s Intimacy Advisor.']]],
   ['rail','Railroad Exposure (trains, train tracks, platforms, stations, etc)','',[['a',2,'50+ ft from tracks','Railroad exposure over 50 feet away from tracks.'],['b',3,'Within 50 ft of tracks','Within 50 ft of tracks: apply for insurance 4–6 weeks ahead; extra insurance costs may apply.']]],
   ['heights','Rooftop, Balcony, Bridge, & High Altitude Locations ("Heights")','Fire escapes are prohibited.',[['a',2,'Under 30 ft / floors 1–2','Balconies, bridges, open windows and other high-up exposures below 30 ft (~10 m), or 1st & 2nd floors only, including stairwells, foyers and lobbies.'],['b',3,'Over 30 ft / floor 3+ / rooftop','Rooftops, high platforms, balconies, bridges, open windows and other heights above 30 ft (~10 m), or 3rd floor and higher, including stairwells, foyers and lobbies.']]],
   ['subst','Simulated Alcohol, Drugs, Smoking, Vaping, other Substances','',[['a',2,'Herbal cigarettes or vaping','Cigarettes (herbal), vaping (herbal).'],['b',2,'Non-alcoholic “alcohol”','Simulated alcohol (non-alcoholic only).'],['c',2,'Simulated drugs','Drugs/illicit substances (simulated only).']]],
   ['sfxmu','Special Effects HMU (Hair/Make-Up), Prosthetics, Fake Blood and other liquids, Contacts','',[['a',2,'Simple SFX makeup','Simple SFX make-up.'],['b',2,'Fake blood or fluids, prop glass','Bodily fluids (blood, urine, vomit, etc.), taxidermy/fur/skin, or prop glass, etc.'],['c',3,'Full-face prosthetic, contacts, airways/eyes','Full-face prosthetics, or any wardrobe/prop/make-up that may affect breathing and/or eyes (such as contacts). Use the Stunts Special Scene Form.']]],
   ['equip','Specialty Equipment: Generators, Hazer/Fog, Large Ladders, Scissor Lift, Jibs, etc.','',[['a',2,'Generator 7000 W or less','Generators (7000 W or less).'],['b',2,'Water-based hazer / fog','Hazer/fog/smoke machine (water-based fluid only).'],['c',2,'Ladder under 10 ft, small jib','Ladders under 10 ft (ladders over 6 ft must be platform), small jibs (Porta-Jib).'],['d',3,'Crane, lift, car mount, big gen or 10K+','Large film equipment (jib arm, crane, lifts, car mounts, generators over 7000 W, single light units over 10K).'],['e',3,'Ladder over 10 ft','Ladders over 10 ft: must be platform; may require hiring certified, trained crew.']]],
   ['water','Water Proximity & Watercraft (Including: Pools, Showers, Bathrooms, and large volumes of liquid)','Includes pools, showers, bathrooms and large volumes of liquid.',[['a',2,'Bathroom, battery light, normal water use','Filming in a bathroom with available light only and/or battery-powered lights, and the water source used normally (sink, tub, shower).'],['b',3,'Bathroom with film lights or heavy water use','Filming in a bathroom with lighting and/or unusual/significant use of the water source (sink, tub, shower).'],['c',3,'Rain or rain machine','Filming in the rain or simulating precipitation with a rain machine/system.'],['d',2,'Within 10–20 ft of water / knee-deep','Minimal water vicinity: within 10–20 ft of the water’s edge (beaches, pools, piers, decks near water, up to knee-high in water with a shallow entrance).'],['e',3,'Deeper than knee, drop-offs or currents','Significant water vicinity: in water beyond knee-high and/or with a steep drop-off or tumultuous current/waves.'],['f',3,'Underwater filming','Underwater photography in a pool or other body of water.'],['g',3,'Actor swimming or submerged','Actor swimming and/or body submerged in water.'],['h',3,'Boats (under 55 ft)','Boats/watercraft (under 55 ft).']]],
   ['weapons','Weapons (Simulated), Firearms (Simulated/Non-Firing), Tools as Weapons; Military/Police Uniforms','All prop weapon requests must also be approved by the Dept. Safety Coordinator.',[['a',3,'Prop or simulated weapon','Prop or simulated weapons of all kinds (in all locations).'],['b',3,'Tool used as a weapon','Any tool used as a weapon in a menacing, aggressive or threatening way.'],['c',3,'Simulated police activity in public','Simulated police activity of any kind (in uniform or not) in view of the public.'],['d',3,'Military/police/EMS uniforms in public','Military, police or emergency-service uniforms in view of the public.']]]];
  const RISK_SHORT={"air": "Aircraft", "animals": "Animals", "stunts": "Stunts", "build": "Construction", "fire": "Fire", "haz": "Hazardous locations", "tools": "Hazardous tools", "intl": "International", "misc": "Other", "vehicles": "Vehicles", "intimacy": "Intimacy", "rail": "Railroad", "heights": "Heights", "subst": "Substances", "sfxmu": "SFX makeup", "equip": "Specialty equipment", "water": "Water", "weapons": "Weapons", "drones": "Drones"};
  // Book subfolder + specialist per type (agreed on the special scenes mock, Dec 13): [folder, specialist]
  const XT={"air.a": ["Aircraft", "Licensed pilot / drone operator"], "animals.a": ["Animals", "Animal handler"], "animals.b": ["Animals", "Animal wrangler"], "stunts.a": ["Stunts", ""], "stunts.b": ["Stunts", "Stunt coordinator"], "stunts.c": ["Stunts", "Stunt coordinator"], "build.a": ["Construction", ""], "build.b": ["Construction", ""], "build.c": ["Construction", "Construction coordinator"], "build.d": ["Construction", "Construction coordinator"], "drones.a": ["Aircraft", "Licensed drone operator"], "fire.a": ["Fire", ""], "fire.b": ["Fire", "Fire safety officer"], "fire.c": ["Fire", "Fire safety officer"], "fire.d": ["Fire", "Pyrotechnician"], "haz.a": ["Hazardous Locations", "Safety lead"], "haz.b": ["Hazardous Locations", "Safety lead"], "haz.c": ["Hazardous Locations", "Field guide"], "haz.d": ["Hazardous Locations", "Safety lead"], "tools.a": ["Hazardous Tools", ""], "tools.b": ["Hazardous Tools", "Tool handler"], "intl.a": ["International", ""], "intl.b": ["International", ""], "intl.c": ["International", ""], "misc.a": ["Misc", ""], "misc.b": ["Misc", ""], "vehicles.a": ["MPV/Cars", ""], "vehicles.b": ["MPV/Cars", ""], "vehicles.c": ["MPV/Cars", "Precision driver"], "vehicles.d": ["MPV/Cars", "Precision driver"], "vehicles.e": ["MPV/Cars", "Traffic flagger"], "intimacy.a": ["Nudity/SS", "Intimacy coordinator"], "intimacy.b": ["Nudity/SS", "Intimacy coordinator"], "intimacy.c": ["Nudity/SS", "Intimacy coordinator"], "rail.a": ["Railroads / Trains", ""], "rail.b": ["Railroads / Trains", "Railroad flagger"], "heights.a": ["Roofs/Heights", ""], "heights.b": ["Roofs/Heights", "Safety officer"], "subst.a": ["Misc", ""], "subst.b": ["Misc", ""], "subst.c": ["Misc", ""], "sfxmu.a": ["Misc", ""], "sfxmu.b": ["Misc", ""], "sfxmu.c": ["Misc (Stunts form)", "SFX makeup artist"], "equip.a": ["Specialty Equipment", ""], "equip.b": ["Specialty Equipment", ""], "equip.c": ["Specialty Equipment", ""], "equip.d": ["Specialty Equipment", "Certified operator"], "equip.e": ["Specialty Equipment", "Certified operator"], "water.a": ["Water", ""], "water.b": ["Water", ""], "water.c": ["Water", ""], "water.d": ["Water", "Water safety"], "water.e": ["Water", "Lifeguard"], "water.f": ["Water", "Lifeguard"], "water.g": ["Water", "Lifeguard"], "water.h": ["Water", "Licensed boat operator"], "weapons.a": ["Weapons/Uniforms", "Armorer"], "weapons.b": ["Weapons/Uniforms", "Armorer"], "weapons.c": ["Weapons/Uniforms", ""], "weapons.d": ["Weapons/Uniforms", ""]};
  const RISKM={};RISK.forEach(([c,n,note,subs])=>{RISKM[c]={name:n,note,subs:{}};subs.forEach(([k,l,sh,full])=>RISKM[c].subs[k]={lvl:l,short:sh,full})});
  const CODES=RISK.map(r=>r[0]);
  const REV='7/8/2026';
  // Script Desk's general checklist, same ids and wording. Specialists: the six agreed on the step 2 mock (Dec 13).
  const SAFE=[['stunts','Stunts, fights & falls','Stunt coordinator'],['weapons','Weapons & prop firearms','Armorer'],['vehicles','Moving vehicles & picture cars','Picture car coordinator'],
    ['heights','Heights, rooftops & ladders',''],['water','Water',''],['fire','Fire, smoke, haze & effects','Fire safety officer'],['animals','Animals','Wrangler'],
    ['minors','Minors on set','Studio teacher'],['intimacy','Intimacy & nudity',''],['public','Public space, crowds & uniforms',''],['night','Night exteriors & weather',''],
    ['rigging','Rigging, electrical & heavy gear',''],['air','Drones & aircraft',''],['other','Other','']];
  const SAFEM=Object.fromEntries(SAFE.map(x=>[x[0],x]));
  // Script Desk's word spotting (SP_HAZ, copied as is) — used only on an imported script, never on a linked one
  const SP_HAZ=[['weapons',/\b(gun|guns|pistol|revolver|rifle|shotgun|handgun|firearm|knife|knives|blade|sword|machete|switchblade|bullets?|holster)\b/i],
    ['fire',/\b(fire|flames?|burn(s|ing)?|smoke|smoking|cigarettes?|cigars?|lighter|matches|candles?|haze|explo(des|sion)|fireworks?)\b/i],
    ['water',/\b(pool|river|ocean|sea|lake|bathtub|underwater|swim(s|ming)?|drown(s|ing)?|waves?|surf)\b/i],
    ['heights',/\b(roof|rooftop|ledge|ladder|cliff|balcony|fire escape|scaffold(ing)?|edge of the)\b/i],
    ['stunts',/\b(fights?|punch(es)?|kicks?|tackles?|falls?|shoves?|struggle(s)?|chases?|slams? (him|her|them) |stunt|brawl|wrestle(s)?|jumps? (off|from|out))\b/i],
    ['vehicles',/\b(drives?|driving|speeds?|swerves?|crash(es)?|car chase|behind the wheel|grips the wheel)\b/i],
    ['animals',/\b(dog|cat|horse|bird|gulls?|pigeons?|rat|snake)s?\b/i],
    ['minors',/\(\s*(1[0-7]|[1-9])\s*\)|\b(child|children|kid|kids|toddler|baby|teen(ager)?)\b/i],
    ['intimacy',/\b(kiss(es|ing)?|undress(es)?|naked|nude|in bed together|sex)\b/i],
    ['public',/\b(crowd|street|sidewalk|subway platform|police uniform|cop uniform|protest)\b/i]];
  const S2R={weapons:'weapons',fire:'fire',water:'water',heights:'heights',stunts:'stunts',vehicles:'vehicles',animals:'animals',intimacy:'intimacy',air:'air'};

  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const q=s=>e(JSON.stringify(String(s)));
  const H=()=>window.GroveBoard&&GroveBoard.handle&&GroveBoard.handle();
  const isNYU=()=>{try{return GroveShell.isNYU()}catch(x){return false}};
  const lv=t=>{const h=H();return h?h.level(t):'n'};
  const canTag=()=>['e','o'].includes(lv('sched'));
  const canBook=()=>['e','o'].includes(lv('clear'));
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const p2=n=>String(n).padStart(2,'0');
  const I=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
  const D0=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  const today=()=>I(new Date());
  const fmt=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):''};
  const bback=(s,n)=>{const d=D0(s);if(!d)return '';let k=0;while(k<n){d.setDate(d.getDate()-1);if(d.getDay()%6)k++}return I(d)};
  const addD=(s,n)=>{const d=D0(s);if(!d)return '';d.setDate(d.getDate()+n);return I(d)};
  const tst=t=>{if(typeof toast==='function')toast(t)};
  const sv=()=>{try{saveSoon()}catch(x){}try{pushG()}catch(x){}};
  const rr=()=>{try{render()}catch(x){}};

  // ---------- tags
  function norm(sc){const s=S[sc];if(!s||!Array.isArray(s.hz))return;const cur=s.safe||[];s.safe=cur.concat(s.hz.filter(k=>SAFEM[k]&&!cur.some(x=>x.cat===k)).map(k=>({id:'f'+k,cat:k,note:'',q:'',src:'g'})));if(!s.safe.length)delete s.safe;delete s.hz}
  const tagsOf=sc=>{norm(sc);const s=S[sc]||{};return ((isNYU()?s.risk:s.safe)||[]).filter(t=>isNYU()?!!(RISKM[t.cat]&&RISKM[t.cat].subs[t.sub]):!!SAFEM[t.cat])};
  const tLv=t=>{const sb=RISKM[t.cat].subs[t.sub];return sb.lvl===23?(+t.lvl===2?2:3):sb.lvl};
  const catS=c=>RISK_SHORT[c]||(RISKM[c]||{}).name||c;
  // one line per tag, shared by the scene panel, call sheets, the Book and the forms
  function items(sc){const out=[];const seen=new Set();for(const t of tagsOf(sc)){
      if(isNYU()){const k=t.cat+'.'+t.sub;if(seen.has(k))continue;seen.add(k);const sb=RISKM[t.cat].subs[t.sub];const x=XT[k]||['',''];
        out.push({k,id:t.id,cat:t.cat,sub:t.sub,lab:`${catS(t.cat)} — ${sb.short}`,lv:tLv(t),spec:x[1],fold:x[0],note:t.note||'',full:sb.full,t})}
      else{if(seen.has(t.cat))continue;seen.add(t.cat);const m=SAFEM[t.cat];out.push({k:t.cat,id:t.id,cat:t.cat,lab:m[1],lv:0,spec:m[2],fold:'',note:t.note||'',t})}}
    return out}
  const scLevel=sc=>Math.max(0,...items(sc).map(x=>x.lv||0));
  function prodLevel(){if(!isNYU())return 0;let m=1;for(const sc in S)m=Math.max(m,scLevel(sc));return m}
  const strips=d=>(((typeof BOARD!=='undefined'&&BOARD)||{})[d]||[]).filter(r=>r.t==='STRIP'&&S[r.sc]).map(r=>String(r.sc));
  const dayOf=sc=>{for(const d in (typeof BOARD!=='undefined'?BOARD:{}))if(strips(d).includes(sc))return d;return null};
  const slug=sc=>{const s=S[sc]||{};return `${s.ie?s.ie+'. ':''}${s.set||''}${s.dn?' — '+s.dn:''}`.trim()};

  // ---------- NYU dates
  const sets=()=>((H()&&H().doc&&H().doc.settings)||{});
  function day1(){const L=Object.values(typeof DAYS!=='undefined'?DAYS:{}).map(x=>x&&x.iso).filter(Boolean).sort();return L[0]||sets().first||''}
  function checkout(){const kd=sets().keyDates||{};if(kd.co)return kd.co;try{const h=H();const t=h&&h.get('tl');const m=t&&t.d&&(t.d.ms||[]).find(x=>/equipment check-?out/i.test(x.name||''));if(m&&m.rule&&m.rule.date)return m.rule.date}catch(x){}return ''}
  const retDate=()=>((sets().keyDates||{}).ret)||'';
  const paDue=()=>day1()?bback(day1(),15):'';
  const rmDue=()=>checkout()?bback(checkout(),10):'';
  const reviewDue=()=>checkout()?addD(checkout(),-21):'';

  // ---------- suggestions (facts → a proposed tag)
  const sdLink=()=>{try{return (typeof PROD!=='undefined'&&PROD&&PROD.sd)||((H()&&H().get('link')||{}).d||{}).sd||null}catch(x){return null}};
  const linked=()=>!!sdLink();
  // a linked script: tags made here go to Script Desk through g_<id> {t:{num:{risk,safe}}, nyu} (Script Desk adds them and
  // asks once when its NYU setting differs). Once Script Desk sends a tag back, it is Script Desk's (src 'sd').
  let gT=null;function pushG(){const L=sdLink();if(!L||!L.id||!window.CFAccount)return;clearTimeout(gT);gT=setTimeout(()=>{try{const col=CFAccount.collection('scriptdesk');if(!col)return;const T={};
      const X=[];for(const sc in S){const s=S[sc];(s.ssx||[]).forEach(id=>X.push(id));for(const f of ['risk','safe']){const g=(s[f]||[]).filter(t=>t.src==='g');if(g.length){T[sc]=T[sc]||{};T[sc][f]=g.map(t=>{const o=Object.assign({},t);delete o.src;return o})}}}
      col.doc('g_'+L.id).set({kind:'g',nyu:isNYU()},{merge:true}).then(()=>col.doc('g_'+L.id).update({t:T,x:X})).catch(()=>{})}catch(x){}},1500)}
  function facts(){const out=[];const nyu=isNYU();const seen=new Set();
    const add=(sc,cat,sub,src,fact)=>{if(!S[sc])return;if(nyu&&!RISKM[cat])return;if(!nyu&&!SAFEM[cat])return;if(sub&&!(RISKM[cat]&&RISKM[cat].subs[sub]))sub=null;
      const key=cat+(sub?'.'+sub:'');if(seen.has(sc+'|'+key))return;seen.add(sc+'|'+key);out.push({sc,cat,sub,key,src,fact,fp:src+' · '+fact})};
    const R=(c,sub,safe)=>nyu?[c,sub]:[safe||c,null];
    const h=H();const nd=h?h.all('nd').map(r=>r.d).filter(Boolean):[];
    for(const sc of Object.keys(S)){const s=S[sc];if(s.cut)continue;const txt=(typeof SCRIPTS!=='undefined'&&SCRIPTS[sc]&&SCRIPTS[sc].text)||'';
      // the script's words: only on an imported script (Script Desk spots its own)
      if(txt&&!linked())for(const [c,re] of SP_HAZ){const m=txt.match(re);if(!m)continue;const rc=nyu?S2R[c]:c;if(rc)add(sc,rc,null,'Script',`“${m[0]}” in Sc ${sc}`)}
      // no script: the heading alone
      if(!txt){const ext=/EXT/.test(s.ie||''),night=/NIGHT|EVENING|DUSK/.test(s.dn||'');if(ext&&night&&!nyu)add(sc,'night',null,'Scene heading',`${slug(sc)}`);
        if(/\bMOVING\b|\bDRIVING\b/i.test(s.set||'')){const [c,u]=R('vehicles','d');add(sc,c,u,'Scene heading',slug(sc))}}
      // elements tagged on the scene
      for(const id of s.els||[]){const el=(typeof EL!=='undefined'&&EL[id])||null;if(!el)continue;const n=el.name||'';
        if(el.cat==='Vehicles'){const mv=/driv|moving|chase/i.test(n+' '+(el.notes||''));const [c,u]=R('vehicles',mv?'d':'a');add(sc,c,u,'Elements',`Vehicle “${n}” on Sc ${sc}`)}
        else if(el.cat==='Animals'){const [c,u]=R('animals','a');add(sc,c,u,'Elements',`Animal “${n}” on Sc ${sc}`)}
        else if(el.cat==='Weapons'){const [c,u]=R('weapons','a');add(sc,c,u,'Elements',`“${n}” on Sc ${sc}`)}
        else if(el.cat==='Special Effects'&&/smoke|haze|fog/i.test(n)){const [c,u]=R('equip','b','fire');add(sc,c,u,'Elements',`“${n}” on Sc ${sc}`)}}}
    // Production & Set Needs
    for(const x of nd){const n=String(x.n||'');const scs=String(x.sc||'').split(/[,\s]+/).filter(k=>S[k]);if(!n||!scs.length)continue;
      for(const sc of scs){const f=`“${n}” on Sc ${sc}`;
        if(/\bcandles?\b/i.test(n)){const k=(+x.q||1)>5?'b':'a';const [c,u]=R('fire',k);add(sc,c,u,'Production & Set Needs',f)}
        else if(/lantern|lighter|matches|torch|fire ?pit|fireplace|sparkler/i.test(n)){const [c,u]=R('fire',null);add(sc,c,u,'Production & Set Needs',f)}
        if(/\b(driven|drives|driving|moving)\b/i.test(n)){const [c,u]=R('vehicles','d');add(sc,c,u,'Production & Set Needs',f)}
        if(/\b(gun|pistol|revolver|rifle|shotgun|sword|machete)\b/i.test(n)){const [c,u]=R('weapons','a');add(sc,c,u,'Production & Set Needs',f)}
        else if(/\b(knife|knives|axe|hatchet|saw|scissors|cleaver|chainsaw)\b/i.test(n)){const [c,u]=R('tools',null,'weapons');add(sc,c,u,'Production & Set Needs',f)}
        if(/\b(hazer|fog machine|smoke machine)\b/i.test(n)){const [c,u]=R('equip','b','fire');add(sc,c,u,'Production & Set Needs',f)}
        if(/\bgenerator\b/i.test(n)){const [c,u]=R('equip',null,'rigging');add(sc,c,u,'Production & Set Needs',f)}}}
    // Locations
    for(const sc of Object.keys(S)){const s=S[sc];if(s.cut||!s.loc)continue;const L=(typeof LOCS!=='undefined'&&LOCS[s.loc])||{};const t=[s.loc,L.address,L.notes,L.parking,s.set].filter(Boolean).join(' · ');
      const fl=/(\d+)(st|nd|rd|th)\s+floor/i.exec(t);
      if(/\broof(top)?\b/i.test(t)||(fl&&+fl[1]>=3)){const [c,u]=R('heights','b');add(sc,c,u,'Locations',`${s.loc}${fl?' · '+fl[0]:/\broof/i.test(t)?' · rooftop':''}`)}
      else if(fl&&+fl[1]<3){const [c,u]=R('heights','a');add(sc,c,u,'Locations',`${s.loc} · ${fl[0]}`)}
      if(/\b(pool|lake|river|beach|pier|ocean|pond|creek bank)\b/i.test(t)){const [c,u]=R('water','d');add(sc,c,u,'Locations',`${s.loc} · near water`)}
      if(/\b(abandoned|construction site|factory)\b/i.test(t)){const [c,u]=R('haz',/abandoned/i.test(t)?'a':'b','other');add(sc,c,u,'Locations',s.loc)}
      if(/\b(train|tracks|railroad|subway)\b/i.test(t)){const [c,u]=R('rail',null,'public');add(sc,c,u,'Locations',s.loc)}}
    // Casting: animals in the cast, minors (minors are on the general checklist only; on NYU they switch on Book rows)
    try{for(const p of (window.GrovePeople?GrovePeople.all():[])){if(p.kind!=='cast')continue;const ch=(typeof CAST!=='undefined'&&CAST[p.ck])||{};const who=`${p.name||ch.actor||''} ${ch.ch||''}`;
      const scs=Object.keys(S).filter(k=>(S[k].cast||[]).includes(+p.ck));
      if(/\b(dog|cat|horse|bird|parrot|chicken|goat|snake)\b/i.test(who))for(const sc of scs){const [c,u]=R('animals','a');add(sc,c,u,'Casting',`${(p.name||ch.actor||ch.ch)} is cast for Sc ${sc}`)}
      if(p.minor&&!nyu)for(const sc of scs)add(sc,'minors',null,'Casting',`${p.name||ch.actor||ch.ch} is under 18`)}}catch(x){}
    // Lighting Plan (Sequencer): rigs, big units, film light in a bathroom
    try{const Q=(typeof SEQ!=='undefined'&&SEQ)||{};const shots=Object.values(Q.shots||{});
      for(const x of shots){if(!S[x.sc])continue;const rg=String(x.rig||'');const nm=x.name||x.n||'';
        if(/crane|car mount|process trailer/i.test(rg)){const [c,u]=R('equip','d','rigging');add(x.sc,c,u,'Lighting Plan',`${rg} on Sc ${x.sc}${nm?' shot '+nm:''}`)}
        else if(/drone/i.test(rg)){const [c,u]=R('drones','a','air');add(x.sc,c,u,'Lighting Plan',`Drone on Sc ${x.sc}`)}
        const L=x.light&&Q.key&&Q.key[x.light];if(!L)continue;const big=(L.rows||[]).find(r=>(parseFloat(r.w||r.watts)||0)>=10000);
        if(big){const [c,u]=R('equip','d','rigging');add(x.sc,c,u,'Lighting Plan',`Light ${x.light} (${big.w||big.watts}W) on Sc ${x.sc}`)}
        const lit=(L.rows||[]).find(r=>(parseFloat(r.w||r.watts)||0)>0);
        if(lit&&/BATH|SHOWER/i.test(S[x.sc].set||'')&&!(Q.noL||{})[x.sc]){const [c,u]=R('water','b');add(x.sc,c,u,'Lighting Plan',`Light ${x.light} (${lit.w||lit.watts}W) is on · Sc ${x.sc} is in a bathroom`)}}}catch(x){}
    // one suggestion per scene and kind: the one that names a type wins
    const best=new Map();for(const p of out){const k=p.sc+'|'+p.cat;const b=best.get(k);if(!b||(!b.sub&&p.sub))best.set(k,p)}
    return out.filter(p=>best.get(p.sc+'|'+p.cat)===p)}
  const dis=sc=>((S[sc]||{}).ssd)||{};
  const tagged=(p)=>tagsOf(p.sc).some(t=>t.cat===p.cat);
  function waiting(){return facts().filter(p=>!tagged(p)&&dis(p.sc)[p.key]!==p.fp)}
  function dismissed(){return facts().filter(p=>!tagged(p)&&dis(p.sc)[p.key]===p.fp)}

  // ---------- tag edits
  function addTag(sc,o){const s=S[sc];if(!s||!canTag())return;norm(sc);if(isNYU()){s.risk=(s.risk||[]).concat([Object.assign({id:'r'+nid(),q:'',src:'g'},o)])}else{if((s.safe||[]).some(x=>x.cat===o.cat))return;s.safe=(s.safe||[]).concat([{id:'f'+nid(),cat:o.cat,note:o.note||'',q:'',src:'g'}]);const ix=c=>SAFE.findIndex(x=>x[0]===c);s.safe.sort((a,b)=>ix(a.cat)-ix(b.cat))}
    if(s.hzx){for(const k in s.hzx)if(k.split('.')[0]===o.cat)delete s.hzx[k];if(!Object.keys(s.hzx).length)delete s.hzx}sv();rr()}
  function delTag(sc,id){const s=S[sc];if(!s||!canTag())return;const f=isNYU()?'risk':'safe';const t=(s[f]||[]).find(x=>x.id===id);s[f]=(s[f]||[]).filter(x=>x.id!==id);if(t&&t.src==='sd'&&linked())s.ssx=[...new Set((s.ssx||[]).concat([id]))];if(!s[f].length)delete s[f];
    if(t){const k=isNYU()?t.cat+'.'+t.sub:t.cat;if(!items(sc).some(x=>x.k===k)){if(s.hzw){delete s.hzw[k];if(!Object.keys(s.hzw).length)delete s.hzw}if(s.hzx){delete s.hzx[k];if(!Object.keys(s.hzx).length)delete s.hzx}}}sv();rr()}

  // ---------- the picker (Level → Category → Type, NYU wording, plan / notes)
  let PK=null;
  const typeOpts=c=>Object.entries((RISKM[c]||{subs:{}}).subs);
  function pickerHTML(sc){const p=PK;const C=RISKM[p.cat];const sb=C&&p.sub&&C.subs[p.sub];
    const cur=prodLevel();const nl=sb?(sb.lvl===23?+p.lvl||3:sb.lvl):0;const was=p.id?(()=>{const t=tagsOf(sc).find(x=>x.id===p.id);return t?tLv(t):0})():0;
    const others=Math.max(1,...Object.keys(S).flatMap(k=>items(k).filter(x=>!(k===sc&&x.id===p.id)).map(x=>x.lv)));
    const warn=sb&&nl===3&&others<3&&!(p.id&&was===3);
    return `<div class="ssp-pk" role="group" aria-label="Special scene for Sc ${e(sc)}">
      <label><span>Category</span><select aria-label="Category" onchange="GroveSpecial.pk('cat',this.value)">${CODES.map(c=>`<option value="${c}" ${c===p.cat?'selected':''}>${e(catS(c))}</option>`).join('')}</select></label>
      ${C&&C.note?`<div class="ssp-n">${e(C.note)}</div>`:''}
      <label><span>Type</span><select aria-label="Type" onchange="GroveSpecial.pk('sub',this.value)"><option value="">Choose a type</option>${typeOpts(p.cat).map(([k,v])=>`<option value="${k}" ${k===p.sub?'selected':''}>${e(v.short)} · ${v.lvl===23?'Level 2 or 3':'Level '+v.lvl}</option>`).join('')}</select></label>
      ${sb?`<div class="ssp-full"><b>NYU:</b> ${e(sb.full)}</div>`:''}
      ${sb&&sb.lvl===23?`<div class="ssp-seg" role="group" aria-label="Level">${[2,3].map(l=>`<button type="button" class="${nl===l?'on':''}" onclick="GroveSpecial.pk('lvl',${l})">Level ${l}</button>`).join('')}</div>`:''}
      <label><span>Plan / notes</span><input aria-label="Plan or notes" value="${e(p.note||'')}" oninput="GroveSpecial.pk('note',this.value,1)" placeholder="e.g. Battery candles; fire extinguisher on set"></label>
      ${warn?`<div class="ssp-warn">Saving this makes the production Level 3 · due to Risk Management ${rmDue()?fmt(rmDue()):'10 business days before equipment checkout'}</div>`:''}
      <div class="ssp-act">${p.id?`<button type="button" class="ssp-b" onclick="GroveSpecial.pkDel(this)">Remove</button>`:''}<button type="button" class="ssp-b" onclick="GroveSpecial.pkClose()">Cancel</button><button type="button" class="ssp-b o" ${sb?'':'disabled'} onclick="GroveSpecial.pkSave()">${p.id?'Save':'Add'}</button></div></div>`}

  // ---------- scene panel: Special scenes (NYU) / Hazards (outside), suggestions, specialists
  const lvChip=(l,short)=>l?`<span class="ssl l${l}">${short?'L':'Level '}${l}</span>`:'';
  function sceneHTML(sc){ensure();const nyu=isNYU();const ed=canTag();const s=S[sc]||{};const L=items(sc);const W=s.hzw||{},X=s.hzx||{};
    const P=waiting().filter(p=>p.sc===sc);
    let h=`<div class="sec" id="sfSec"><h3>${nyu?'Special scenes':'Hazards'}</h3>`;
    if(nyu){h+=L.length?`<div class="ssp-tags">${L.map(x=>`<div class="ssp-tag">${x.t&&RISKM[x.cat].subs[x.sub].lvl===23&&ed?`<button type="button" class="ssl l${x.lv} sw" title="Switch Level 2 / 3" aria-label="Switch level, ${e(x.lab)}" onclick="GroveSpecial.lvSw(${q(sc)},'${x.id}')">L${x.lv}</button>`:lvChip(x.lv,1)}<button type="button" class="tx" ${ed?'':'disabled'} onclick="GroveSpecial.edit(${q(sc)},'${x.id}')">${e(x.lab)}${x.note?`<small> · ${e(x.note)}</small>`:''}</button>${ed?`<button type="button" class="x" aria-label="Remove ${e(x.lab)}" onclick="GroveSpecial.del(${q(sc)},'${x.id}',this)">✕</button>`:''}</div>`).join('')}</div>`:'';}
    else h+=`<div class="sf-hz">${SAFE.map(([k,l])=>{const on=L.some(x=>x.k===k);return `<button type="button" class="sf-t ${on?'on':''}" aria-pressed="${on}" ${ed?'':'disabled'} onclick="GroveSpecial.safeT(${q(sc)},'${k}')">${e(l)}</button>`}).join('')}</div>`;
    if(P.length)h+=`<div class="ssp-props">${P.map(p=>`<div class="ssp-prop"><span class="pl">${propLab(p)}</span><small>${e(p.src)} · ${e(p.fact)}</small>${ed?`<button type="button" class="ok" aria-label="Confirm" title="${p.sub||!nyu?'Confirm':'Choose type'}" onclick="GroveSpecial.confirm(${q(sc)},'${p.key}')">✓</button><button type="button" class="no" aria-label="Not this" title="Not this" onclick="GroveSpecial.dismiss(${q(sc)},'${p.key}')">✕</button>`:''}</div>`).join('')}</div>`;
    if(nyu){if(PK&&PK.sc===sc)h+=pickerHTML(sc);else if(ed)h+=`<button type="button" class="ssp-b" style="margin-top:8px" onclick="GroveSpecial.add(${q(sc)})">${L.length?'Add another':'Add a special scene'}</button>`}
    const sp=L.filter(x=>x.spec&&!X[x.k]);const names=(()=>{try{return GrovePeople.crewRoles().map(x=>GrovePeople.nameOf(x.p)).filter(Boolean)}catch(x){return []}})();
    const uniq=[];const seenS=new Set();for(const x of sp){if(seenS.has(x.spec))continue;seenS.add(x.spec);uniq.push(x)}
    if(uniq.length)h+=`<div class="ssp-h">Specialists</div><datalist id="sfPpl">${[...new Set(names)].map(n=>`<option value="${e(n)}">`).join('')}</datalist>`+uniq.map(x=>`<div class="sf-sp"><b>${e(x.spec)}</b><input list="sfPpl" ${ed?'':'disabled'} aria-label="${e(x.spec)} for Sc ${e(sc)}" placeholder="Name" value="${e(W[x.k]||'')}" onchange="safWho(${q(sc)},'${x.k}',this.value)">${ed?`<button type="button" style="background:none;border:0;color:#111;font-size:14px;cursor:pointer;padding:0 4px" aria-label="Remove ${e(x.spec)} from Sc ${e(sc)}" onclick="GroveSpecial.noSpec(${q(sc)},'${x.spec}')">✕</button>`:''}</div>`).join('');
    return h+'</div>'}
  function propLab(p){if(!isNYU())return `<b>${e(SAFEM[p.cat][1])}</b>`;const C=RISKM[p.cat];const sb=p.sub&&C.subs[p.sub];return sb?`${lvChip(sb.lvl===23?3:sb.lvl,1)} <b>${e(catS(p.cat))} — ${e(sb.short)}</b>`:`<b>${e(catS(p.cat))} — <i>type to choose</i></b>`}

  // ---------- day header mark (Board)
  function dayMark(d){const L=strips(d).flatMap(sc=>items(sc).map(x=>Object.assign({sc},x)));if(!L.length)return '';
    const tip=L.map(x=>`Sc ${x.sc} · ${x.lab}${x.spec&&!(((S[x.sc]||{}).hzx||{})[x.k])?' · '+x.spec:''}`).join('\n');
    if(isNYU()){const m=Math.max(...L.map(x=>x.lv||0));if(m<2)return '';return `<span class="ssp-dm l${m}" title="${e(tip)}" aria-label="Special scenes, Level ${m}">L${m}</span>`}
    return `<span class="ssp-dm" title="${e(tip)}" aria-label="Safety">Safety</span>`}
  {const cm=window.coverMark;window.coverMark=function(d){return (typeof cm==='function'?cm(d):'')+dayMark(d)}}

  // ---------- the Production Book (Clearances & Releases side tab)
  const PB=()=>{const h=H();const r=h&&h.get('ssb');return Object.assign({rows:{},coi:{},rf:[],sent:{},gen:'',irm:'',show:false},r&&r.d?JSON.parse(JSON.stringify(r.d)):{})};
  function putPB(o){const h=H();if(!h||!canBook())return;h.put('ssb',{t:'ssb',ar:'clear',w:['clear'],d:o})}
  const mut=fn=>{const o=PB();fn(o);putPB(o);rr()};
  const pageName=()=>isNYU()?'Production Book':'Safety / Hazards';
  let tab='ss',btab='book',mkOpen=false,mkDate='',mkSel=new Set();
  const FOLD=[['F1','Production Info'],['F2','Safety Plan'],['F3','Locations'],['F4','Rentals'],['F5','Personnel']];
  const SUBN={fire:'Fire',tools:'Hazardous Tools',water:'Water',heights:'Roofs/Heights',vehicles:'MPV/Cars',animals:'Animals',weapons:'Weapons/Uniforms',stunts:'Stunts'};
  const EXTRA={fire:[['Photo of the fire extinguisher on set (with type)',''],['Overhead diagram of each set-up with fire','Shot Plot · plan diagram']],tools:[['Photos of the tool','Production & Set Needs · item photo'],['Tool handler named + supervision plan','']],
    water:[['Overhead diagram with heights / depths','Shot Plot · plan diagram'],['Photos or links of PPE, rain covers, housings','']],heights:[['Overhead diagrams with positions and heights','Shot Plot · plan diagram'],['Written permission from the owner','']],
    vehicles:[['Proof of insurance ($500k+ auto / umbrella)',''],['Driver’s licenses for all drivers',''],['Storyboard or shot description of each vehicle shot','Storyboard']],animals:[['Vet / vaccination records',''],['Animal handler CV','']],
    weapons:[['Read NYU’s Simulated Weapons Policy',''],['Approval from the Dept. Safety Coordinator','']],stunts:[['Stunt coordinator CV','']]};
  const locked=()=>Object.keys(typeof LOCS!=='undefined'?LOCS:{}).filter(n=>(LOCS[n]||{}).stage==='Locked');
  const locScs=n=>Object.keys(S).filter(k=>S[k].loc===n&&!S[k].cut);
  // a rental vendor's kind, from what is rented there (NYU Rentals read-me: equipment → Marsh + CSI, props → Marsh, vehicles → none)
  const vendors=()=>{const h=H();const m=new Map();for(const r of h?h.all('nd'):[]){const d=r.d||{};if(d.src!=='rent'||!d.from)continue;const v=String(d.from).trim();const o=m.get(v)||{n:v,eq:false,prop:false,veh:false};const t=(d.dept||'')+' '+(d.n||'');
      if(/\b(van|truck|vehicle|car|suv|minivan|cargo)\b/i.test(t))o.veh=true;else if(/camera|grip|electric|lighting|sound|g&e|lens/i.test(t))o.eq=true;else o.prop=true;m.set(v,o)}
    return [...m.values()].map(o=>Object.assign(o,{onlyVeh:o.veh&&!o.eq&&!o.prop}))};
  const pplAll=()=>{try{return GrovePeople.all()}catch(x){return []}};
  // every row the book can hold; on = its trigger is met. form = an NYU form The Grove fills (grove-nyuforms.js)
  function bookRows(){const nyu=isNYU();if(!nyu)return [];const pl=prodLevel();const out=[];const h=H();
    const R=(f,doc,o)=>out.push(Object.assign({f,doc,key:f+'|'+doc,trg:'Always',on:true},o||{}));
    const cfgC=(()=>{try{return (h.get('clear')||{}).d||{}}catch(x){return {}}})();const ins=(cfgC.ins||{}).pol||{};
    // Folder 1
    R('F1','Final script with scene numbers',{src:Object.keys(S).length?(linked()?'Script Desk · linked script':'Schedule · scenes'):''});
    R('F1','Student Project Agreement (signed PDF)',{form:'spa'});
    R('F1','Production schedule',{src:day1()?'Schedule · Shooting Schedule':''});
    R('F1','Production budget',{src:h&&h.get('bb')?'Budget & Books · Top sheet':''});
    R('F1','CSI policy (with $25k equipment endorsement)',{src:(ins.eq||{}).on?'Insurance · equipment policy':''});
    R('F1','I&RM Project Information Form',{online:true});
    R('F1','Production Task List (NYU workbook)',{form:'task'});
    // Folder 2
    R('F2','Safety Plan (completed, signed)',{form:'sp',rm:pl===3});
    const kinds=new Map();for(const sc of Object.keys(S))for(const x of items(sc)){const o=kinds.get(x.cat)||{lv:0,scs:[]};o.lv=Math.max(o.lv,x.lv);if(!o.scs.includes(sc))o.scs.push(sc);kinds.set(x.cat,o)}
    for(const [c,o] of kinds){const g=`${SUBN[c]||catS(c)}`;const rm=o.lv===3;const base={grp:g,glv:o.lv,gsc:o.scs,trg:'Always',rm};
      R('F2','Special Scene Form · '+g,Object.assign({form:'ssf:'+c},base));
      R('F2',`Photos of the exact locations · ${g}`,Object.assign({src:locked().some(n=>o.scs.some(sc=>S[sc].loc===n))?'Locations':''},base));
      R('F2',`Email screenshots from everyone participating · ${g}`,base);
      if(window.GroveNYUF)for(const t of GroveNYUF.adds('ssf:'+c))R('F2',`Addendum presentation for the underwriter: ${t} · ${g}`,base);
      for(const [d,src] of EXTRA[c]||[])R('F2',`${d} · ${g}`,Object.assign({src:src&&/Storyboard/.test(src)?(h&&h.all('sbf').length?src:''):''},base))}
    // Folder 3 — one group per locked location
    locked().forEach((n,i)=>{const L=LOCS[n]||{};const scs=locScs(n);const g=`Location ${i+1}_${n}${scs.length?', Scenes '+scs.join(', '):''}`;
      // only real permits count (not an insurance certificate kept on the Permits page); "Public location" is her switch, on by itself when a permit is linked
      const permits=permitsOf(n);const pub=pubOf(n);const coiOn=!!PB().coi[n];
      R('F3','Condition Report · '+n,{grp:g,loc:n,form:'cr:'+n});
      R('F3','Signed NYU Location Agreement · '+n,{grp:g,loc:n,trg:'Always',on:!pub,form:'la:'+n,src:L.rel==='Signed'?'Clearances · location agreement':''});
      R('F3','Permit, or NYC Limited Size & Scope · '+n,{grp:g,loc:n,trg:'Public location',on:pub,pubSw:true,ck:pub,src:permits.some(p=>p.st==='Approved')?'Permits':''});
      R('F3','Marsh Location Request · '+n,{grp:g,loc:n,trg:'COI needed',on:coiOn,form:'mloc:'+n,coi:'l',ck:coiOn})});
    // Folder 4
    const nyuPick=h?h.all('nd').some(r=>r.d&&/nyu/i.test((r.d.from||'')+' '+(r.d.src||''))):false;
    R('F4','NYU equipment checkout form(s)',{src:nyuPick?'Production & Set Needs · NYU picksheet':''});
    const VB=PB();vendors().forEach((v,i)=>{const g=`Vendor ${i+1}_${v.n}`;const pap=VB.vpap&&VB.vpap[v.n]!=null?!!VB.vpap[v.n]:true;const coi=VB.vcoi&&VB.vcoi[v.n]!=null?!!VB.vcoi[v.n]:!v.onlyVeh;
      R('F4','Marsh COI Request · '+v.n,{grp:g,form:'mven:'+v.n,trg:'COI needed',on:pap&&coi,coi:'v',loc:v.n,ck:coi});
      R('F4','CSI COI Request · '+v.n,{grp:g,form:'csi:'+v.n,trg:'Equipment rental',on:pap&&coi&&v.eq});
      R('F4','Rental quote (director’s name, dates, replacement values) · '+v.n,{grp:g,trg:'Paperwork needed',on:pap,pap:true,loc:v.n,ck:pap})});
    // Folder 5
    const P=pplAll();
    R('F5','Cast & Crew Contact List (Task List › F5)',{src:P.length?'People':''});
    R('F5','NYU Media Release for every on-camera performer',{src:(()=>{try{const r=GroveClear.wrapFacts().filter(x=>/cast|performer|background|day/i.test(x.g||''));return r.length&&r.every(x=>x.st>=3)?'Clearances · releases':''}catch(x){return ''}})()});
    const sag=P.some(p=>p.kind==='cast'&&/SAG-AFTRA Member/.test(p.union||''));
    R('F5','SAG-AFTRA Student Film Agreement + confirmation email',{trg:'SAG-AFTRA cast',on:sag||!!sets().agreement&&sag});
    R('F5','Minor performer documents: guardian consent / work permit',{trg:'Minor in cast',on:P.some(p=>p.minor)});
    return out}
  const STEPS_PA=['Needed','Complete','Sent to PA','Approved'],STEPS_RM=['Needed','Complete','Sent to PA','Ready for RM','Sent to RM','Approved'];
  const stepsOf=r=>r.rm?STEPS_RM:STEPS_PA;
  // a row's state: s = index into its steps, or 'fix'. A row The Grove already holds starts Complete.
  function rowSt(r,B){B=B||PB();const x=B.rows[r.key];let s=x&&x.s!=null?x.s:(r.src||(r.form&&window.GroveNYUF&&GroveNYUF.done(r.form))||(r.online&&B.irm)?1:0);if(s!=='fix'&&s>=stepsOf(r).length)s=stepsOf(r).length-1;return {s,d:(x&&x.d)||{},note:(x&&x.note)||''}}
  const upKey=k=>'pbx~'+k.replace(/[^a-z0-9]+/gi,'_').slice(0,120);
  const upOf=k=>{const h=H();const r=h&&h.get(upKey(k));return r&&r.d&&r.d.u?r.d:null};

  ensure.css=`
.ssl{display:inline-block;font:900 10.5px Lato,sans-serif;border:1.5px solid #111;padding:0 5px;line-height:17px;background:#fff;color:#111;white-space:nowrap}
.ssl.l3{background:#111;color:#fff}.ssl.sw{cursor:pointer}
.ssp-tags{display:flex;flex-direction:column;gap:6px}.ssp-tag{display:flex;align-items:center;gap:8px;border:1.5px solid #111;padding:5px 8px;background:#fff}
.ssp-tag .tx{flex:1;text-align:left;background:none;border:0;font:700 12.5px Lato,sans-serif;color:#111;cursor:pointer;padding:0}.ssp-tag .tx small{font-weight:400;font-size:12px;color:#111}
.ssp-tag .x{background:none;border:0;font-size:14px;color:#111;cursor:pointer}
.ssp-props{display:flex;flex-direction:column;gap:6px;margin-top:8px}.ssp-prop{display:flex;align-items:center;gap:8px;flex-wrap:wrap;border:1.5px dashed #1f3c88;padding:5px 8px;color:#1f3c88;font-size:12.5px}
.ssp-prop .pl{color:#1f3c88}.ssp-prop small{flex:1 1 100%;order:3;font-size:11.5px;color:#1f3c88}.ssp-prop .ok,.ssp-prop .no{margin-left:auto;background:none;border:0;cursor:pointer;font:900 15px Lato,sans-serif}.ssp-prop .ok{color:#2e6b34}.ssp-prop .no{margin-left:0;color:#b3261e}
.ssp-pk{border:1.5px solid #111;padding:10px;margin-top:8px;display:flex;flex-direction:column;gap:8px;background:#fff}
.ssp-pk label{display:flex;flex-direction:column;gap:3px;font:900 10.5px Lato,sans-serif;letter-spacing:.6px;text-transform:uppercase;color:#111}
.ssp-pk select,.ssp-pk input{font:400 13px Lato,sans-serif;text-transform:none;letter-spacing:0;border:1.5px solid #c9c0b0;padding:5px 6px;color:#111;background:#fff;max-width:100%}
.ssp-n,.ssp-full{font-size:12px;color:#111;line-height:1.4}.ssp-warn{font:700 12px Lato,sans-serif;color:#b3261e}
.ssp-seg{display:flex}.ssp-seg button{border:1.5px solid #111;background:#fff;color:#111;font:900 11.5px Lato,sans-serif;padding:4px 10px;cursor:pointer}.ssp-seg button+button{border-left:0}.ssp-seg button.on{background:#111;color:#fff}
.ssp-act{display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap}
.ssp-b{border:1.5px solid #111;background:#fff;color:#111;font:900 12px Lato,sans-serif;padding:5px 11px;cursor:pointer}.ssp-b.o{background:#bd5103;border-color:#bd5103;color:#fff}.ssp-b:disabled{opacity:.45;cursor:default}
.ssp-h{font:900 11px Lato,sans-serif;letter-spacing:.8px;text-transform:uppercase;color:#111;margin:12px 0 2px}
.ssp-dm{display:inline-block;margin-left:8px;font:900 10.5px Lato,sans-serif;border:1.5px solid currentColor;padding:0 5px;line-height:16px;cursor:help}.ssp-dm.l3{background:#fff;color:#111;border-color:#fff}
/* page */
.pb-hd{display:flex;flex-wrap:wrap;border:1.5px solid #111;margin:0 0 16px;background:#fff}
.pb-hd>div{padding:10px 16px;border-right:1.5px solid #111;display:flex;flex-direction:column;justify-content:center;gap:3px;min-width:0}.pb-hd>div:last-child{border-right:0}
.pb-hd .lvb{font:600 26px 'EB Garamond',serif;color:#111;display:flex;align-items:center;gap:8px}.pb-hd .lvb.l3{background:#111;color:#fff}
.pb-hd .k{font:900 10.5px Lato,sans-serif;letter-spacing:.8px;text-transform:uppercase;color:#111}.pb-hd .v{font:700 15px Lato,sans-serif;color:#111}.pb-hd small{font:700 10.5px Lato,sans-serif;color:#111}
.pb-hd input[type=date]{font:700 14px Lato,sans-serif;border:1.5px solid #c9c0b0;padding:2px 4px;color:#111;background:#fff}
.pb-late{color:#8a5a00!important}
.pb-tabs{display:flex;border-bottom:1.5px solid #111;margin:0 0 14px;flex-wrap:wrap}.pb-tabs button{background:none;border:1.5px solid transparent;border-bottom:0;font:700 13.5px Lato,sans-serif;color:#111;padding:8px 16px;cursor:pointer;margin-bottom:-1.5px}
.pb-tabs button.on{border-color:#111;background:#fff;color:#bd5103}
.pb-sum{display:flex;gap:14px;flex-wrap:wrap;font:700 13px Lato,sans-serif;color:#111;margin:-4px 0 12px}
.pb-card{border:1.5px dashed #1f3c88;padding:10px 12px;display:grid;grid-template-columns:60px minmax(0,1fr) auto;gap:6px 12px;align-items:center;margin:0 16px 8px;background:#fff}
.pb-card .sc{font:900 14px Lato,sans-serif;color:#111}.pb-card .f{font-size:12.5px;color:#1f3c88;font-weight:700}.pb-card .w{font-size:12px;color:#b3261e;font-weight:700}
.pb-card .a{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}.pb-card select{font:700 12px Lato,sans-serif;border:1.5px solid #111;padding:4px;max-width:260px}
.pb-st{display:inline-flex;flex-wrap:wrap}.pb-st button{border:1px solid #111;background:#fff;color:#111;font:900 10.5px Lato,sans-serif;padding:3px 7px;cursor:pointer;margin:0 -1px -1px 0;white-space:nowrap}
.pb-st button.done{background:#f3e3d3}.pb-st button.on{background:#111;color:#fff}.pb-st button.ok{background:#2e5d39;color:#fff}.pb-st button.fx{color:#b3261e}.pb-st button.fx.on{background:#b3261e;color:#fff}.pb-st button:disabled{cursor:default}
.pb-row{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,.7fr) auto minmax(0,1fr);gap:8px 14px;align-items:center;padding:8px 16px;border-top:1px solid #e5dccd;font-size:13px;color:#111}
.pb-row .doc{font-weight:700}.pb-row .src{font-size:12px;font-weight:700;color:#2e5d39}.pb-row .src:before{content:'● ';font-size:9px}
.pb-row input[type=date]{max-width:100%;box-sizing:border-box;font:700 11.5px Lato,sans-serif;border:1.5px solid #c9c0b0;padding:1px 3px;color:#111;background:#fff}.pb-row .nt{grid-column:1/-1}
.pb-row .nt textarea{width:100%;box-sizing:border-box;font:13px Lato,sans-serif;border:1.5px solid #b3261e;padding:5px;color:#111}
.pb-trg{font:900 10px Lato,sans-serif;border:1.5px solid #111;padding:1px 5px;color:#111;white-space:nowrap}
.pb-grp{padding:10px 16px 2px;font:italic 600 17px 'EB Garamond',serif;color:#bd5103;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.pb-bar{width:120px;height:9px;border:1.5px solid #111;background:#fff;position:relative}.pb-bar i{position:absolute;left:0;top:0;bottom:0;background:#2e5d39}
.pb-mk{border:1.5px solid #111;background:#fff;padding:12px 16px;margin:0 0 14px}.pb-mk label{display:flex;gap:8px;align-items:center;font-size:13px;color:#111;padding:3px 0}
.pb-tbl{width:100%;border-collapse:collapse;font-size:13px;color:#111}.pb-tbl th{background:#111;color:#fff;font:900 10.5px Lato,sans-serif;letter-spacing:.7px;text-transform:uppercase;text-align:left;padding:8px}
.pb-tbl td{padding:8px;border-top:1px solid #e5dccd;vertical-align:top}.pb-tbl tr.lk td{background:#faf6ef}.pb-tbl input,.pb-tbl select{font:13px Lato,sans-serif;border:1.5px solid #c9c0b0;padding:3px 5px;color:#111;background:#fff;max-width:100%}
.pb-nt{font:900 10px Lato,sans-serif;border:1.5px dashed #111;padding:1px 5px;color:#111}
.pb-add{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;padding:4px 16px 16px;align-items:end}.pb-add label{display:flex;flex-direction:column;gap:3px;font:900 10.5px Lato,sans-serif;letter-spacing:.6px;text-transform:uppercase;color:#111}
.pb-add input,.pb-add select{font:400 13px Lato,sans-serif;text-transform:none;border:1.5px solid #c9c0b0;padding:5px;color:#111;background:#fff}
@media (max-width:700px){.pb-row{grid-template-columns:minmax(0,1fr)}.pb-card{grid-template-columns:minmax(0,1fr)}.pb-card .a{justify-content:flex-start}.pb-hd>div{flex:1 1 45%;border-bottom:1.5px solid #111}.pb-tbl{display:block;overflow-x:auto}}`;
  function ensure(){if(document.getElementById('sspCss'))return;const s=document.createElement('style');s.id='sspCss';s.textContent=ensure.css;document.head.appendChild(s)}
  const K=()=>GroveClear._k;

  function header(){const nyu=isNYU();if(!nyu)return '';const pl=prodLevel();const B=PB();const R=bookRows().filter(r=>r.on);
    const sent=R.filter(r=>{const s=rowSt(r,B).s;return s!=='fix'&&s>=2}).length,appr=R.filter(r=>{const s=rowSt(r,B).s;return s!=='fix'&&s===stepsOf(r).length-1}).length;
    const late=d=>d&&d<today()?'pb-late':'';const ed=canBook()&&H().isOwner&&H().isOwner();
    return `<div class="pb-hd"><div class="lvb ${pl===3?'l3':''}">Level ${pl}</div>
      <div><span class="k">Share with your PA</span><span class="v ${late(paDue())}">${paDue()?fmt(paDue()):'Set Day 1'}</span><small>15 business days before Day 1</small></div>
      ${pl===3?`<div><span class="k">Due to Risk Management</span><span class="v ${late(rmDue())}">${rmDue()?fmt(rmDue()):'Set checkout'}</span><small>10 business days before checkout</small></div>`:`<div><span class="k">Reviewed by</span><span class="v">${pl===2?'Production Advisor':'No special scenes'}</span></div>`}
      <div><span class="k">Equipment checkout</span>${ed?`<input type="date" aria-label="Equipment checkout" value="${e(checkout())}" onchange="GroveSpecial.keyDate('co',this.value)">`:`<span class="v">${checkout()?fmt(checkout()):'—'}</span>`}${checkout()?`<small>Initial book review ~${fmt(reviewDue())}</small>`:''}</div>
      <div><span class="k">Sent</span><span class="v">${sent} of ${R.length}</span></div><div><span class="k">Approved</span><span class="v">${appr}</span></div></div>`}

  function html(){ensure();const nyu=isNYU();if(!['ss','book','rf'].includes(tab))tab='ss';if(!nyu&&tab==='book')tab='ss';
    let h=`<div class="cl-top"><h1>${pageName()}</h1><div class="sp">${tab==='book'?`${canBook()?`<button class="cl-btn" onclick="GroveSpecial.mk()">Mark sent…</button>`:''}<label style="display:flex;gap:6px;align-items:center;font-weight:700"><input type="checkbox" class="cl-ck" ${PB().show?'checked':''} ${canBook()?'':'disabled'} onchange="GroveSpecial.show(this.checked)"> Show rows not needed</label><button class="cl-btn o" onclick="GroveSpecial.zip()">Download book</button>`:''}${tab==='rf'?rfTop():''}</div></div>`;
    h+=`<div class="pb-tabs" role="tablist">${[['ss',nyu?'Special scenes':'Safety'],...(nyu?[['book','Book']]:[]),['rf','Reviews & filings']].map(([k,l])=>`<button role="tab" class="${tab===k?'on':''}" onclick="GroveSpecial.tab('${k}')">${l}</button>`).join('')}</div>`;
    h+=header();
    if(tab==='ss')h+=ssHTML();else if(tab==='book')h+=bookHTML();else h+=rfHTML();
    return h}

  // ---- Special scenes / Safety tab: suggestions, tagged scenes, dismissed
  function ssHTML(){const nyu=isNYU();const ed=canTag();const P=waiting();const pl=prodLevel();let h='';
    const card=(p,d)=>{const C=nyu&&RISKM[p.cat];const sb=C&&p.sub&&C.subs[p.sub];const nl=sb?(sb.lvl===23?3:sb.lvl):0;
      const alt=C?typeOpts(p.cat).filter(([k])=>k!==p.sub):[];
      return `<div class="pb-card"><span class="sc">Sc ${e(p.sc)}</span><div><div>${propLab(p)}</div><div class="f">${e(p.src)} · ${e(p.fact)}</div>${!d&&nl===3&&pl<3?`<div class="w">Confirming makes the production Level 3 · due to Risk Management ${rmDue()?fmt(rmDue()):'10 business days before checkout'}</div>`:''}</div>
        <div class="a">${d?(ed?`<button class="ssp-b" onclick="GroveSpecial.restore(${q(p.sc)},'${p.key}')">Restore</button>`:''):ed?`<button class="ssp-b o" onclick="GroveSpecial.confirm(${q(p.sc)},'${p.key}')">${!nyu||sb?'Confirm':'Choose type'}</button>${sb&&alt.length?`<select aria-label="Pick another type" onchange="if(this.value)GroveSpecial.other(${q(p.sc)},'${p.key}',this.value)"><option value="">Pick another…</option>${alt.map(([k,v])=>`<option value="${k}">${e(v.short)} · ${v.lvl===23?'L2–3':'L'+v.lvl}</option>`).join('')}</select>`:''}<button class="ssp-b" onclick="GroveSpecial.dismiss(${q(p.sc)},'${p.key}')">Not this</button>`:''}</div></div>`};
    h+=K().grp('ss:prop','Suggested',P.length?`<span class="badge">${P.length}</span>`:'0',P.length?`<div style="padding:4px 0 8px">${P.map(p=>card(p)).join('')}</div>`:`<div style="padding:4px 16px 16px">Nothing waiting. Suggestions come from the Lighting Plan, Locations, Production &amp; Set Needs, Casting${linked()?'':' and the script'}.</div>`,'',true);
    const T=Object.keys(S).filter(k=>items(k).length).sort((a,b)=>parseFloat(a)-parseFloat(b)||String(a).localeCompare(b));
    h+=K().grp('ss:tag','Tagged scenes',String(T.length),T.length?K().tbl([60,0,0,170,70],['Sc','Scene','Tags','Specialist','Day'],T.map(sc=>{const L=items(sc);const X=(S[sc]||{}).hzx||{};const W=(S[sc]||{}).hzw||{};
        return `<tr><td><b><a onclick="GroveSpecial.goScene(${q(sc)})">${e(sc)}</a></b></td><td>${e(slug(sc))}</td><td>${L.map(x=>`<div>${nyu?lvChip(x.lv,1)+' ':''}${e(x.lab)}${x.note?' · '+e(x.note):''}</div>`).join('')}</td><td>${[...new Set(L.filter(x=>x.spec&&!X[x.k]).map(x=>x.spec+(W[x.k]?': '+W[x.k]:'')))].map(e).join('<br>')||'—'}</td><td>${dayOf(sc)?'Day '+dayOf(sc):'—'}</td></tr>`}).join('')):`<div style="padding:4px 16px 16px">No scenes tagged yet. Tag a scene from its panel on the Schedule${linked()?' or in Script Desk':''}.</div>`,'',true);
    const Dz=dismissed();h+=K().grp('ss:dis','Dismissed',String(Dz.length),Dz.length?`<div style="padding:4px 0 8px">${Dz.map(p=>card(p,1)).join('')}</div>`:'<div style="padding:4px 16px 16px">None.</div>');
    return h}

  // ---- Book tab
  function stepsHTML(r,st,ed){const S0=stepsOf(r);const fix=st.s==='fix';
    return `<div class="pb-st" role="group" aria-label="Status, ${e(r.doc)}">${S0.map((w,i)=>{const on=!fix&&st.s===i;const done=!fix&&st.s>i;const dt=/^Sent to (PA|RM)$/.test(w)?st.d[w==='Sent to PA'?'pa':'rm']:'';
      return `<button type="button" class="${on?(i===S0.length-1?'ok':'on'):done?'done':''}" ${ed?'':'disabled'} onclick="GroveSpecial.st(${q(r.key)},${i})">${w}${dt&&(on||done)?' '+e(fmt(dt).replace(/^\w+, /,'')):''}</button>`}).join('')}<button type="button" class="fx ${fix?'on':''}" ${ed?'':'disabled'} onclick="GroveSpecial.st(${q(r.key)},'fix')">Fix</button></div>`}
  const togH=r=>r.pubSw?` <label style="font-size:11.5px;font-weight:700"><input type="checkbox" ${r.ck?'checked':''} onchange="GroveSpecial.pubL(${q(r.loc)},this.checked)"> Public location</label>`:r.coi?` <label style="font-size:11.5px;font-weight:700"><input type="checkbox" ${r.ck?'checked':''} onchange="GroveSpecial.coi(${q(r.loc)},this.checked,'${r.coi}')"> COI needed</label>`:r.pap?` <label style="font-size:11.5px;font-weight:700"><input type="checkbox" ${r.ck?'checked':''} onchange="GroveSpecial.pap(${q(r.loc)},this.checked)"> Paperwork needed</label>`:'';
  function rowHTML(r,B){const ed=canBook();const st=rowSt(r,B);const up=upOf(r.key);const S0=stepsOf(r);
    const sentAt=!(st.s==='fix')&&st.s>=2?(st.s>=4&&r.rm?'rm':'pa'):'';
    const nf=window.GroveNYUF&&r.form?GroveNYUF.count(r.form):null;
    let act='';if(r.online)act=`<label style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12px;font-weight:700">Submitted on <input type="date" aria-label="Submitted on" ${ed?'':'disabled'} value="${e(B.irm||'')}" onchange="GroveSpecial.irm(this.value)"></label>`;
    else if(r.form&&window.GroveNYUF&&GroveNYUF.isFill&&GroveNYUF.isFill(r.form))act=GroveNYUF.rowAct(r.form)+(r.src?`<span class="src">${e(r.src)}</span>`:'');
    else if(r.form&&window.GroveNYUF)act=`<button class="ssp-b" onclick="GroveNYUF.open(${q(r.form)})">Fill</button>`;
    else if(r.src)act=`<span class="src">${e(r.src)}</span>`;
    if(up)act+=`<span style="display:flex;gap:6px;align-items:center;font-size:12px"><a onclick="GroveSpecial.view(${q(r.key)})"><b>${e(up.n||'File')}</b></a>${ed?`<button class="cl-a" aria-label="Remove file" onclick="GroveSpecial.unup(${q(r.key)},this)">✕</button>`:''}</span>`;
    else if(!r.online&&!r.src&&ed)act+=`<button class="ssp-b" onclick="GroveSpecial.up(${q(r.key)})">Upload</button>`;
    return `<div class="pb-row" data-row="${e(r.key)}"><div><div class="doc">${e(r.doc.replace(/ · [^·]+$/,m=>r.grp&&r.f!=='F1'?'':m))}</div>${r.trg!=='Always'&&!r.coi&&!r.pap&&!r.pubSw?`<span class="pb-trg">${e(r.trg)}</span>`:''}${ed?togH(r):''}</div>
      <div>${nf?`<div style="font:700 11.5px Lato,sans-serif">${nf.a} of ${nf.n} answered</div><div class="pb-bar"><i style="width:${nf.n?Math.round(100*nf.a/nf.n):0}%"></i></div>`:''}</div>
      <div>${stepsHTML(r,st,ed)}${sentAt?`<div style="margin-top:4px;font:700 11px Lato,sans-serif">${sentAt==='rm'?'RM':'PA'} <input type="date" aria-label="Sent date" ${ed?'':'disabled'} value="${e(st.d[sentAt]||'')}" onchange="GroveSpecial.sentD(${q(r.key)},'${sentAt}',this.value)"></div>`:''}</div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${act}</div>
      ${r.form&&window.GroveNYUF&&GroveNYUF.isFill&&GroveNYUF.isFill(r.form)?GroveNYUF.factsH(r.form):''}${st.s==='fix'?`<div class="nt"><textarea aria-label="Note from the review" rows="2" ${ed?'':'disabled'} data-keep="pbn:${e(r.key)}" placeholder="What the review asked for" onchange="GroveSpecial.note(${q(r.key)},this.value)">${e(st.note)}</textarea></div>`:''}</div>`}
  function bookHTML(){const B=PB();const R=bookRows();const show=B.show;let h='';
    if(btab==='review')return h+subTabs()+reviewHTML(R,B);
    h+=subTabs();
    if(mkOpen){const C=R.filter(r=>r.on&&rowSt(r,B).s===1);h+=`<div class="pb-mk"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:6px"><b>Mark sent to your PA</b><input type="date" aria-label="Date sent" value="${e(mkDate||today())}" onchange="GroveSpecial.mkD(this.value)"><button class="ssp-b o" ${mkSel.size?'':'disabled'} onclick="GroveSpecial.mkGo()">Mark ${mkSel.size} sent</button><button class="ssp-b" onclick="GroveSpecial.mk()">Close</button></div>
      ${C.length?C.map(r=>`<label><input type="checkbox" ${mkSel.has(r.key)?'checked':''} onchange="GroveSpecial.mkT(${q(r.key)},this.checked)"> ${e(r.doc)}</label>`).join(''):'<div>No rows are Complete yet.</div>'}</div>`}
    for(const [f,name] of FOLD){const L=R.filter(r=>r.f===f&&(show||r.on||r.coi||r.pap||r.pubSw));const on=R.filter(r=>r.f===f&&r.on);const sent=on.filter(r=>{const s=rowSt(r,B).s;return s!=='fix'&&s>=2}).length;
      let body='';let lastG=null;for(const r of L){if(r.grp&&r.grp!==lastG){lastG=r.grp;body+=`<div class="pb-grp">${e(r.grp)}${r.glv?' '+lvChip(r.glv,1):''}${r.gsc?`<small style="font:700 11px Lato,sans-serif;color:#111">Sc ${e(r.gsc.join(', '))}</small>`:''}</div>`}
        body+=r.on?rowHTML(r,B):`<div class="pb-row" data-row="${e(r.key)}"><div><div class="doc">${e(r.doc)}</div>${r.coi||r.pap||r.pubSw?'':`<span class="pb-trg">${e(r.trg)}</span>`}${canBook()?togH(r):''}</div><div></div><div><i>Not needed</i></div><div></div></div>`}
      h+=K().grp('pb:'+f,`${f} · ${name}`,`${sent} of ${on.length} sent`,body||'<div style="padding:4px 16px 16px">Nothing needed here yet.</div>','',f!=='F1'&&f!=='F5')}
    return h}
  const subTabs=()=>`<div class="pb-tabs" role="tablist" style="margin-top:-4px">${[['book','Book'],['review','Review']].map(([k,l])=>`<button role="tab" class="${btab===k?'on':''}" onclick="GroveSpecial.btab('${k}')">${l}</button>`).join('')}</div>`;
  function reviewHTML(R,B){R=R.filter(r=>r.on);let h=`<div class="pb-sum"><span>Needed ${R.filter(r=>rowSt(r,B).s===0).length}</span><span>Complete ${R.filter(r=>rowSt(r,B).s===1).length}</span><span>Fix ${R.filter(r=>rowSt(r,B).s==='fix').length}</span></div>`;
    h+=K().tbl([0,200,120],['Folder','Readiness',''],FOLD.map(([f,n])=>{const L=R.filter(r=>r.f===f);const ok=L.filter(r=>{const s=rowSt(r,B).s;return s!=='fix'&&s>=1}).length;return `<tr><td><b>${f} · ${n}</b></td><td><div class="pb-bar" style="width:180px"><i style="width:${L.length?Math.round(100*ok/L.length):0}%"></i></div></td><td>${ok} of ${L.length} ready</td></tr>`}).join(''));
    const need=R.filter(r=>{const s=rowSt(r,B).s;return s===0||s==='fix'});
    h+=K().grp('pb:need','Still needed',String(need.length),need.length?need.map(r=>rowHTML(r,B)).join(''):'<div style="padding:4px 16px 16px">Everything is in.</div>','',true);
    h+=K().grp('pb:gen','Notes from the review','',`<div style="padding:4px 16px 16px"><textarea style="width:100%;box-sizing:border-box;font:13px Lato,sans-serif;border:1.5px solid #c9c0b0;padding:6px;color:#111" rows="4" aria-label="Notes from the review" ${canBook()?'':'disabled'} data-keep="pbgen" onchange="GroveSpecial.gen(this.value)">${e(B.gen||'')}</textarea><div style="font-size:12px;margin-top:6px">A row your Production Advisor sends back: click its Fix and write what they asked for.</div></div>`,'',true);
    return h}

  // ---- Reviews & filings (every production)
  const ANCH={d1:'first shoot day',co:'equipment checkout',sc:'tagged scene’s shoot day'};
  const NYU_RF=()=>isNYU()?[{id:'n1',lk:1,w:'Share the Production Book',r:'Production Advisor',n:15,a:'d1',t:'ALWAYS'},{id:'n2',lk:1,w:'Special scenes submission',r:'NYU Insurance & Risk Management',n:10,a:'co',t:'L3'}]:[];
  function trigList(){const nyu=isNYU();return [['ALWAYS','Always'],...(nyu?[['L3','Level 3']]:[]),['PUB','Public location'],...(nyu?CODES.map(c=>[c,catS(c)+' tag']):SAFE.map(([k,n])=>[k,n+' flag']))]}
  const trigLab=k=>(trigList().find(x=>x[0]===k)||[k,k])[1];
  const pubLoc=()=>locked().some(n=>{try{return GroveClear.permitsFor(n).length>0}catch(x){return false}});
  function fired(x){if(x.t==='ALWAYS')return [null];if(x.t==='PUB')return pubLoc()?[null]:[];if(x.t==='L3')return prodLevel()===3?[null]:[];return Object.keys(S).filter(sc=>items(sc).some(i=>i.cat===x.t))}
  function rfDates(x){const f=fired(x);if(!f.length)return [];if(x.a==='sc')return f.filter(Boolean).map(sc=>{const d=dayOf(sc);const iso=d&&DAYS[d]&&DAYS[d].iso;return {sc,d:iso?bback(iso,+x.n||0):''}});const base=x.a==='co'?checkout():day1();return [{sc:null,d:base?bback(base,+x.n||0):''}]}
  const allRF=()=>NYU_RF().concat(PB().rf||[]);
  let rfAdd={w:'',r:'',n:5,a:'d1',t:'ALWAYS',row:true},shName='';let sheets=null,shLoading=false;
  const acct=()=>window.CFAccount&&CFAccount.collection&&CFAccount.collection('grove');
  function loadSheets(){if(sheets||shLoading)return;const c=acct();if(!c){sheets=[];return}shLoading=true;c.doc('rf_sheets').get().then(d=>{sheets=(d.exists&&d.data().L)||[];shLoading=false;rr()}).catch(()=>{sheets=[];shLoading=false})}
  function rfTop(){loadSheets();if(!canBook())return '';return `<select aria-label="Switch on a saved sheet" onchange="if(this.value)GroveSpecial.sheetOn(this.value)"><option value="">${sheets&&sheets.length?'Switch on a saved sheet…':'No saved sheets yet'}</option>${(sheets||[]).map(s=>`<option value="${e(s.id)}">${e(s.name)}</option>`).join('')}</select><input aria-label="Sheet name" placeholder="Name it to save as my sheet" style="font:13px Lato,sans-serif;border:1.5px solid #c9c0b0;padding:5px" ${(PB().rf||[]).length?'':'disabled'} oninput="GroveSpecial.shN(this.value)" value="${e(shName)}"><button class="cl-btn" ${(PB().rf||[]).length&&shName.trim()?'':'disabled'} onclick="GroveSpecial.sheetSave()">Save as my sheet</button>`}
  function rfHTML(){const ed=canBook();const B=PB();const L=allRF();
    const rows=L.map(x=>{const D=rfDates(x);const sent=B.sent[x.id]||'';const late=D.some(d=>d.d&&d.d<today())&&!sent;
      const date=D.length?D.map(d=>`${d.sc?'Sc '+e(d.sc)+' · ':''}<b class="${late?'pb-late':''}">${d.d?e(fmt(d.d)):'Set the date it counts from'}</b>`).join('<br>'):`<span class="pb-nt">Not triggered</span>`;
      const due=x.lk?`${x.n} business days before ${ANCH[x.a]}`:`<input type="number" min="0" style="width:56px" aria-label="Business days" value="${e(x.n)}" ${ed?'':'disabled'} onchange="GroveSpecial.rfSet('${x.id}','n',this.value)"> before <select aria-label="Counted from" ${ed?'':'disabled'} onchange="GroveSpecial.rfSet('${x.id}','a',this.value)">${Object.entries(ANCH).map(([k,v])=>`<option value="${k}" ${x.a===k?'selected':''}>${v}</option>`).join('')}</select>`;
      const trg=x.lk?`<span class="pb-trg">${e(trigLab(x.t))}</span>`:`<select aria-label="Trigger" ${ed?'':'disabled'} onchange="GroveSpecial.rfSet('${x.id}','t',this.value)">${trigList().map(([k,v])=>`<option value="${k}" ${x.t===k?'selected':''}>${e(v)}</option>`).join('')}</select>`;
      const st=D.length?`<label style="display:flex;gap:5px;align-items:center;font-weight:700;font-size:12px;white-space:nowrap"><input type="checkbox" ${sent?'checked':''} ${ed?'':'disabled'} onchange="GroveSpecial.rfSent('${x.id}',this.checked)"> Sent</label>${sent?`<input type="date" aria-label="Sent on" ${ed?'':'disabled'} value="${e(sent)}" onchange="GroveSpecial.rfSentD('${x.id}',this.value)">`:''}`:'';
      return `<tr class="${x.lk?'lk':''}"><td>${x.lk?'🔒':''}</td><td><b>${x.lk?e(x.w):`<input aria-label="What" value="${e(x.w)}" ${ed?'':'disabled'} onchange="GroveSpecial.rfSet('${x.id}','w',this.value)">`}</b>${x.row&&!x.lk?`<div style="font-size:11.5px;margin-top:3px">+ a row to collect</div>`:''}</td><td>${x.lk?e(x.r):`<input aria-label="Who receives it" value="${e(x.r)}" ${ed?'':'disabled'} onchange="GroveSpecial.rfSet('${x.id}','r',this.value)">`}</td><td>${due}</td><td>${trg}</td><td>${date}</td><td>${st}</td><td>${!x.lk&&ed?`<button class="cl-a" aria-label="Remove ${e(x.w)}" onclick="GroveSpecial.rfDel('${x.id}',this)">✕</button>`:''}</td></tr>`}).join('');
    let h=`<div class="cl-g" style="margin-bottom:14px;overflow-x:auto"><table class="pb-tbl"><colgroup><col style="width:28px"><col><col style="width:18%"><col style="width:20%"><col style="width:14%"><col style="width:13%"><col style="width:110px"><col style="width:34px"></colgroup><thead><tr><th></th><th>What</th><th>Who receives it</th><th>Due</th><th>Trigger</th><th>Date</th><th>Sent</th><th></th></tr></thead><tbody>${rows||`<tr><td colspan="8">Nothing yet. Add an item below: a notice for your insurer, a rental house’s paperwork, a film office permit.</td></tr>`}</tbody></table></div>`;
    if(ed)h+=K().grp('rf:add','Add an item','',`<div class="pb-add"><label>What<input aria-label="New item: what" value="${e(rfAdd.w)}" oninput="GroveSpecial.ra('w',this.value)" placeholder="Special hazards notice"></label><label>Who receives it<input aria-label="New item: who receives it" value="${e(rfAdd.r)}" oninput="GroveSpecial.ra('r',this.value)" placeholder="Insurance carrier"></label>
      <label>Business days<input type="number" min="0" aria-label="New item: business days" value="${e(rfAdd.n)}" oninput="GroveSpecial.ra('n',this.value)"></label><label>Before<select aria-label="New item: before" onchange="GroveSpecial.ra('a',this.value)">${Object.entries(ANCH).map(([k,v])=>`<option value="${k}" ${rfAdd.a===k?'selected':''}>${v}</option>`).join('')}</select></label>
      <label>Trigger<select aria-label="New item: trigger" onchange="GroveSpecial.ra('t',this.value)">${trigList().map(([k,v])=>`<option value="${k}" ${rfAdd.t===k?'selected':''}>${e(v)}</option>`).join('')}</select></label>
      <label style="flex-direction:row;align-items:center;gap:6px;text-transform:none;font-size:13px;letter-spacing:0"><input type="checkbox" ${rfAdd.row?'checked':''} onchange="GroveSpecial.ra('row',this.checked)"> Add a row to collect</label><div><button class="ssp-b o" ${rfAdd.w.trim()?'':'disabled'} onclick="GroveSpecial.rfNew()">Add</button></div></div>`,'',true);
    // rows to collect (outside productions: here; NYU: in the Book's Folder 2)
    if(!isNYU()){const C=(B.rf||[]).filter(x=>x.row&&rfDates(x).length);if(C.length)h+=K().grp('rf:col','To collect',String(C.length),C.map(x=>rowHTML({key:'rf|'+x.id,doc:`${x.w}${x.r?' · '+x.r:''}`,trg:'Always',on:true,f:'X'},B)).join(''),'',true)}
    return h}
  // her filings that add a row: NYU → Folder 2 of the Book
  {const _br=bookRows;bookRows=function(){const out=_br();if(!isNYU())return out;for(const x of PB().rf||[])if(x.row&&rfDates(x).length)out.push({f:'F2',doc:`${x.w}${x.r?' · '+x.r:''}`,key:'rf|'+x.id,trg:'Reviews & filings',on:true,grp:'Reviews & filings',rm:false});return out}}

  // ---- Production Timeline
  function tlItems(h){if(!h.canSee('clear'))return [];const out=[];const go=`GroveShell.tool('clear',${q(pageName())})`;
    for(const x of allRF())for(const d of rfDates(x))if(d.d)out.push({name:`${x.w}${d.sc?' · Sc '+d.sc:''} · ${x.r}`,d:d.d,stage:'pre',imp:'desk',src:pageName(),go});
    if(isNYU()&&reviewDue())out.push({name:'Initial Production Book review (about 3 weeks before checkout)',d:reviewDue(),stage:'pre',imp:'meet',src:'Production Book',go});
    return out}
  const tlReg=n=>{if(!window.GroveTL){if((n||0)<50)setTimeout(()=>tlReg((n||0)+1),100);return}GroveTL.provide(tlItems)};setTimeout(tlReg,0);

  // ---- ZIP of the book (NYU folder names), uploaded files + forms The Grove fills
  async function zipBook(){const R=bookRows().filter(r=>r.on);const files=[];const FN=Object.fromEntries(FOLD.map(([f,n],i)=>[f,`Folder ${i+1} – ${n}`]));
    const b64=u=>{const s=atob(u.split(',')[1]||'');const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a};
    const safe=s=>String(s).replace(/[\\/:*?"<>|]+/g,' ').trim();
    for(const r of R){const up=upOf(r.key);const dir=FN[r.f]+(r.grp?'/'+safe(r.grp):'');
      if(up)files.push({name:`${dir}/${safe(up.n||r.doc)}`,data:b64(up.u)});
      if(r.form&&window.GroveNYUF&&GroveNYUF.bytes){try{const o=await GroveNYUF.bytes(r.form);if(o)files.push({name:`${dir}/${safe(o.name)}`,data:o.data})}catch(x){}}}
    if(!files.length){tst('Nothing to put in the book yet: upload files or fill the forms first.');return}
    const z=GroveNYUF&&GroveNYUF.zip?GroveNYUF.zip(files):null;if(!z)return;const a=document.createElement('a');a.href=URL.createObjectURL(z);a.download=`${safe((H().doc.title||'Production').toUpperCase())}_Production Book_${today()}.zip`;document.body.appendChild(a);a.click();a.remove()}

  // ---------- Rules & Requirements › Schools (account level)
  let chLv='a',chQ='',chOpen=new Set(),chVf=null,chVfOk=false,vfSt=null,vfP=null;
  // the Verified tick, for other tools (The Squeeze): {at} when ticked, false when not, null while it isn't known yet
  function nyuVerified(){if(chVfOk&&chVf)return chVf.nyu||false;if(vfSt)return vfSt.nyu||false;if(!vfP){const c=acct();if(!c)return null;vfP=c.doc('vf_school').get().then(d=>{vfSt=(d.exists&&d.data().v)||{};if(window.GroveHat&&GroveHat.vfIn)GroveHat.vfIn()}).catch(()=>{vfP=null})}return null}
  function schools(el){ensure();if(!el)return;if(chVf===null){chVf={};const c=acct();if(c)c.doc('vf_school').get().then(d=>{chVf=(d.exists&&d.data().v)||{};chVfOk=true;schools(el)}).catch(()=>{})}
    const v=chVf.nyu;const due=v&&v.at&&(Date.now()-D0(v.at).getTime())>365*864e5;const ql=chQ.trim().toLowerCase();
    let h=`<div class="gh-head" style="margin:18px 0"><h1>Schools</h1><input type="search" placeholder="Search" aria-label="Search school rules" value="${e(chQ)}" oninput="GroveSpecial.chQ(this.value)" style="width:240px"></div>`;
    const cats=RISK.map(([c,n,note,subs])=>{const T=subs.filter(([k,l,sh,full])=>(chLv==='a'||(chLv==='2'?l===2||l===23:l===3||l===23))&&(!ql||(n+' '+sh+' '+full+' '+catS(c)).toLowerCase().includes(ql)));if(!T.length)return '';
      const cnt=[2,3,23].map(l=>{const k=subs.filter(s=>s[1]===l).length;return k?`<span class="ssl ${l===3?'l3':''}">${k} × L${l===23?'2–3':l}</span>`:''}).join(' ');
      const op=chOpen.has(c)||!!ql;
      return `<details class="cl-g" style="margin:0 0 10px" ${op?'open':''} ontoggle="GroveSpecial.chT('${c}',this.open)"><summary style="display:flex;align-items:center;gap:10px;padding:10px 14px;cursor:pointer;font:600 19px 'EB Garamond',serif;color:#111"><span style="flex:1">${e(catS(c))}</span>${cnt}</summary>
        <div style="padding:0 14px 6px;font-size:12.5px;color:#111"><b>${e(n)}</b>${note?' · '+e(note):''}</div><div style="overflow-x:auto"><table class="pb-tbl"><thead><tr><th>Type</th><th style="width:110px">Level</th><th style="width:170px">Reviewed by</th><th style="width:170px">Book folder</th></tr></thead><tbody>
        ${T.map(([k,l,sh,full])=>`<tr><td><b>${e(sh)}</b><details style="margin-top:3px"><summary style="font:700 11.5px Lato,sans-serif;cursor:pointer">NYU wording</summary><div style="font-size:12.5px;margin-top:4px">${e(full)}</div></details></td><td>${l===23?'<span class="ssl">Level 2 or 3</span>':lvChip(l)}</td><td>${l===3?'Risk Management':l===23?'Set per tag':'Production Advisor'}</td><td>F2 › ${e((XT[c+'.'+k]||[''])[0])}</td></tr>`).join('')}</tbody></table></div></details>`}).join('');
    h+=`<details class="cl-g" open style="margin:0 0 14px"><summary style="display:flex;align-items:center;gap:10px;padding:12px 16px;cursor:pointer;flex-wrap:wrap"><b style="font:600 21px 'EB Garamond',serif;color:#111;flex:1">NYU · Special Scenes &amp; Hazardous Activities</b><span class="pb-trg">Rev. ${REV}</span>
        <label style="display:flex;gap:6px;align-items:center;font-weight:700" onclick="event.stopPropagation()"><input type="checkbox" ${v?'checked':''} onchange="GroveSpecial.chVf(this.checked)"> Verified${v?' '+e(fmt(v.at)):''}</label><span style="font-weight:700">🔒 Locked</span>${due?'<span class="pb-trg" style="border-color:#8a5a00;color:#8a5a00">Due for an update</span>':''}</summary>
      <div style="padding:0 16px 16px"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px"><span style="font-weight:700">Applies to</span><span>Productions marked NYU in Settings</span><div class="ssp-seg" style="margin-left:auto">${[['a','All'],['2','Level 2'],['3','Level 3']].map(([k,l])=>`<button type="button" class="${chLv===k?'on':''}" onclick="GroveSpecial.chLv('${k}')">${l}</button>`).join('')}</div></div>
      <table class="pb-tbl" style="margin-bottom:10px"><thead><tr><th>Deadline</th><th>Counted from</th><th>Applies when</th></tr></thead><tbody>
        <tr><td><b>Share the Production Book with your Production Advisor</b></td><td>15 business days before the first shoot day</td><td>Always</td></tr>
        <tr><td><b>Submit to Insurance &amp; Risk Management</b></td><td>10 business days before equipment checkout</td><td><span class="ssl l3">Level 3</span></td></tr>
        <tr><td><b>Initial Production Book review</b></td><td>About 3 weeks before equipment checkout</td><td>Always</td></tr></tbody></table>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:12.5px;margin-bottom:10px"><span class="ssl" style="border-style:dashed">Level 1</span> no special scenes <span class="ssl">Level 2</span> all simple, Production Advisor <span class="ssl l3">Level 3</span> any complex, Risk Management</div>
      ${cats||'<div>No types match.</div>'}</div></details>`;
    if(GroveSpecial.schoolsExtra)try{h+=GroveSpecial.schoolsExtra()}catch(x){console.error(x)}
    el.innerHTML=h}

  // ---------- API
  const _grp=(k,t,c,b,op)=>K().grp(k,t,c,b,'',op);const _steps=r=>stepsHTML(r,rowSt(r),canBook());
  const findP=(sc,key)=>facts().find(p=>p.sc===sc&&p.key===key);
  // only real permits count (not an insurance certificate kept on the Permits page); "Public location" is her switch, on by itself when a permit is linked
  const permitsOf=n=>{try{return GroveClear.permitsFor(n).filter(p=>!/insurance|certificate|coi/i.test((p.kind||'')+' '+(p.n||'')))}catch(x){return []}};
  const pubOf=n=>{const pb0=((PB()||{}).pub||{})[n];return pb0!=null?!!pb0:permitsOf(n).length>0};
  window.GroveSpecial={nyuVerified,pubOf,_grp,_steps,RISK,RISKM,RISK_SHORT,SAFE,SAFEM,XT,catS,items,tagsOf,norm,prodLevel,scLevel,sceneHTML,dayMark,facts,waiting,dismissed,bookRows,rowSt,stepsOf,html,schools,
    paDue,rmDue,reviewDue,day1,checkout,retDate,pageName,isNYU,bback,fmt,upOf,
    level(k,sc){const x=items(sc).find(i=>i.k===k);return x&&x.lv?'L'+x.lv:null},
    // scene panel
    add(sc){PK={sc,cat:CODES[0],sub:'',lvl:3,note:''};rr()},
    edit(sc,id){if(!canTag())return;const t=tagsOf(sc).find(x=>x.id===id);if(!t)return;PK={sc,id,cat:t.cat,sub:t.sub,lvl:t.lvl||3,note:t.note||''};rr()},
    pk(k,v,quiet){if(!PK)return;if(k==='cat'){PK.cat=v;PK.sub=''}else if(k==='lvl')PK.lvl=+v;else PK[k]=v;if(!quiet)rr()},
    pkClose(){PK=null;rr()},
    pkSave(){const p=PK;if(!p||!p.sub)return;const sb=RISKM[p.cat].subs[p.sub];const o={lvl:sb.lvl===23?(+p.lvl===2?2:3):sb.lvl,cat:p.cat,sub:p.sub,note:String(p.note||'').trim()};PK=null;
      if(p.id){const s=S[p.sc];const t=(s.risk||[]).find(x=>x.id===p.id);if(t){Object.assign(t,o,{ed:Date.now()});if(t.src==='sd')t.src='g';sv();rr()}}else addTag(p.sc,o)},
    pkDel(btn){if(!PK||!PK.id)return;if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Remove? Click again';return}const p=PK;PK=null;delTag(p.sc,p.id)},
    del(sc,id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Remove?';return}delTag(sc,id)},
    lvSw(sc,id){if(!canTag())return;const t=((S[sc]||{}).risk||[]).find(x=>x.id===id);if(!t)return;t.lvl=+t.lvl===2?3:2;t.ed=Date.now();if(t.src==='sd')t.src='g';sv();rr()},
    safeT(sc,k){if(!canTag()||!SAFEM[k])return;norm(sc);const t=((S[sc]||{}).safe||[]).find(x=>x.cat===k);if(t)delTag(sc,t.id);else addTag(sc,{cat:k})},
    noSpec(sc,title){const s=S[sc];if(!s||!canTag())return;const X=Object.assign({},s.hzx||{});for(const x of items(sc))if(x.spec===title){X[x.k]=1;if(s.hzw)delete s.hzw[x.k]}s.hzx=X;if(s.hzw&&!Object.keys(s.hzw).length)delete s.hzw;sv();rr()},
    // suggestions
    confirm(sc,key){const p=findP(sc,key);if(!p||!canTag())return;if(!isNYU()){addTag(sc,{cat:p.cat});return}
      if(!p.sub){PK={sc,cat:p.cat,sub:'',lvl:3,note:''};try{if(GroveBoard.tool()==='clear'){GroveShell.tool('sched','Schedule');setTimeout(()=>{try{schTab='Board';pick(sc)}catch(x){}rr()},400);return}}catch(x){}rr();return}
      const sb=RISKM[p.cat].subs[p.sub];addTag(sc,{lvl:sb.lvl===23?3:sb.lvl,cat:p.cat,sub:p.sub,note:''})},
    other(sc,key,sub){const p=findP(sc,key);if(!p||!canTag()||!RISKM[p.cat].subs[sub])return;const sb=RISKM[p.cat].subs[sub];addTag(sc,{lvl:sb.lvl===23?3:sb.lvl,cat:p.cat,sub,note:''})},
    dismiss(sc,key){const p=findP(sc,key);const s=S[sc];if(!p||!s||!canTag())return;s.ssd=Object.assign({},s.ssd||{},{[key]:p.fp});sv();rr()},
    restore(sc,key){const s=S[sc];if(!s||!s.ssd||!canTag())return;delete s.ssd[key];if(!Object.keys(s.ssd).length)delete s.ssd;sv();rr()},
    goScene(sc){try{GroveShell.tool('sched','Schedule');setTimeout(()=>{try{schTab='Board';pick(sc)}catch(x){}},400)}catch(x){}},
    // page
    tab(k){tab=k;rr()},btab(k){btab=k;rr()},show(v){mut(o=>{o.show=!!v})},
    st(key,i){if(!canBook())return;mut(o=>{const x=Object.assign({d:{}},o.rows[key]||{});const r=bookRows().find(y=>y.key===key);const S0=r?stepsOf(r):STEPS_PA;
      if(i==='fix'){x.s=x.s==='fix'?1:'fix'}else{x.s=i;const w=S0[i];if(w==='Sent to PA'&&!x.d.pa)x.d.pa=today();if(w==='Sent to RM'&&!x.d.rm)x.d.rm=today();if(w==='Approved'&&!x.d.ok)x.d.ok=today()}o.rows[key]=x})},
    sentD(key,k,v){mut(o=>{const x=Object.assign({d:{}},o.rows[key]||{});x.d=Object.assign({},x.d,{[k]:v||today()});o.rows[key]=x})},
    note(key,v){mut(o=>{const x=Object.assign({d:{}},o.rows[key]||{});x.note=String(v||'');o.rows[key]=x})},
    gen(v){mut(o=>{o.gen=String(v||'')})},irm(v){mut(o=>{o.irm=v||''})},
    coi(n,on,k){mut(o=>{if(k==='v')o.vcoi=Object.assign({},o.vcoi,{[n]:on?1:0});else o.coi=Object.assign({},o.coi,{[n]:on?1:0})})},
    pubL(n,on){mut(o=>{o.pub=Object.assign({},o.pub,{[n]:on?1:0})})},
    pap(n,on){mut(o=>{o.vpap=Object.assign({},o.vpap,{[n]:on?1:0})})},
    keyDate(k,v){try{GroveTeam.keyDate(k,v);setTimeout(rr,300)}catch(x){}},
    mk(){mkOpen=!mkOpen;mkSel=new Set();rr()},mkD(v){mkDate=v},mkT(k,on){if(on)mkSel.add(k);else mkSel.delete(k);rr()},
    mkGo(){const d=mkDate||today();const ks=[...mkSel];mkOpen=false;mkSel=new Set();mut(o=>{for(const k of ks){const x=Object.assign({d:{}},o.rows[k]||{});x.s=2;x.d=Object.assign({},x.d,{pa:d});o.rows[k]=x}})},
    up(key){if(!canBook())return;const i=document.createElement('input');i.type='file';i.accept='application/pdf,image/*';i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;let u='';const n=String(f.name||'').slice(0,120);
      try{if(/pdf$/i.test(f.type)||/\.pdf$/i.test(n)){if(f.size>600000){tst('This PDF is over 600 KB. Keep it in your Drive and upload it to NYU from there.');return}u='data:application/pdf;base64,'+GroveForms.toB64(new Uint8Array(await f.arrayBuffer()))}
        else{const o=await GroveImg.shrink(f,'photo');if(!o){tst('This image can’t be kept here.');return}u=o.u}}catch(x){tst('This file can’t be opened here. Save it as a PDF, JPG or PNG and try again.');return}
      H().put(upKey(key),{t:'pbx',ar:'clear',w:['clear'],d:{u,n,at:Date.now()}});const B=PB();const r=bookRows().find(y=>y.key===key);if(r&&rowSt(r,B).s===0)GroveSpecial.st(key,1);else rr()};i.click()},
    unup(key,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Remove?';return}if(!canBook())return;H().remove(upKey(key));rr()},
    view(key){const u=upOf(key);if(!u)return;const m=(u.u.match(/^data:([^;]+)/)||[])[1]||'application/pdf';GroveForms.show(GroveForms.fromB64(u.u),m)},
    zip:zipBook,
    // reviews & filings
    ra(k,v){rfAdd[k]=k==='n'?Math.max(0,parseInt(v,10)||0):v;if(k!=='w'&&k!=='r'&&k!=='n')rr();else{const b=document.querySelector('.pb-add .ssp-b.o');if(b)b.disabled=!rfAdd.w.trim()}},
    rfNew(){if(!rfAdd.w.trim())return;const x=Object.assign({id:'h'+nid()},rfAdd,{w:rfAdd.w.trim(),r:String(rfAdd.r||'').trim()});rfAdd={w:'',r:'',n:5,a:'d1',t:'ALWAYS',row:true};mut(o=>{o.rf=(o.rf||[]).concat([x])})},
    rfSet(id,k,v){mut(o=>{const x=(o.rf||[]).find(y=>y.id===id);if(x)x[k]=k==='n'?Math.max(0,parseInt(v,10)||0):String(v||'').trim()||x[k]})},
    rfDel(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Remove?';return}mut(o=>{o.rf=(o.rf||[]).filter(y=>y.id!==id);delete o.sent[id]})},
    rfSent(id,on){mut(o=>{if(on)o.sent[id]=today();else delete o.sent[id]})},rfSentD(id,v){mut(o=>{o.sent[id]=v||today()})},
    shN(v){shName=v;const b=[...document.querySelectorAll('.cl-top .cl-btn')].find(x=>/Save as my sheet/.test(x.textContent));if(b)b.disabled=!(String(v).trim()&&(PB().rf||[]).length)},
    sheetSave(){const L=PB().rf||[];const n=shName.trim();if(!L.length||!n)return;const c=acct();if(!c)return;const S2=(sheets||[]).concat([{id:'s'+nid(),name:n.slice(0,60),items:L.map(x=>({w:x.w,r:x.r,n:x.n,a:x.a,t:x.t,row:!!x.row}))}]);
      c.doc('rf_sheets').set({kind:'rfs',L:S2}).then(()=>{sheets=S2;shName='';tst('Saved to your Rules & Requirements');rr()}).catch(()=>tst('Couldn’t save to your account. Check your connection.'))},
    sheetOn(id){const s=(sheets||[]).find(x=>x.id===id);if(!s)return;mut(o=>{const have=new Set((o.rf||[]).map(x=>x.w+'|'+x.r));o.rf=(o.rf||[]).concat(s.items.filter(x=>!have.has(x.w+'|'+x.r)).map(x=>Object.assign({id:'h'+nid()},x)))})},
    // schools
    chQ(v){chQ=v;const el=document.getElementById('ghFest');schools(el);const i=el&&el.querySelector('input[type=search]');if(i){i.focus();i.setSelectionRange(v.length,v.length)}},
    chLv(k){chLv=k;schools(document.getElementById('ghFest'))},chT(c,on){if(on)chOpen.add(c);else chOpen.delete(c)},
    chVf(on){chVf=Object.assign({},chVf||{});if(on)chVf.nyu={at:today()};else delete chVf.nyu;chVfOk=true;vfSt=chVf;if(window.GroveHat&&GroveHat.vfIn)GroveHat.vfIn();const c=acct();if(c)c.doc('vf_school').set({kind:'vf',v:chVf}).catch(()=>tst('Couldn’t save to your account. Check your connection.'));schools(document.getElementById('ghFest'))},
    _reset(){PK=null;tab='ss';btab='book';mkOpen=false}};

  // ---------- nav badge (suggestions waiting) — after every redraw of the Clearances tool
  {const _r=render;render=function(){_r.apply(this,arguments);try{if(typeof PROD==='undefined'||!PROD||GroveBoard.tool()!=='clear')return;const b=document.querySelector(`.nav[data-p="${pageName()}"]`);if(!b||b.querySelector('.badge'))return;const n=waiting().length;if(n)b.insertAdjacentHTML('beforeend',`<span class="badge">${n}</span>`)}catch(x){}}}
})();
