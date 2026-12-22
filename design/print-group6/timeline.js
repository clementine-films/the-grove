/* Production Timeline, drawn from the list in TIMELINE-LIST.md. The work is named down the page in the order a
   film is made; its window is a wash of color beside it, and a date is written next to its own dot. One order on every film; dates only place and size a window.
   A step: [name, start, end, notes]; a note: [text, date, end|'', L locked | E expected | D done]. Every date here is made up,
   apart from the Spring Narrative's own milestones. Nothing is dated in the tool until someone dates it. */
const STG=[['Development','dv'],['Pre-Production','pp'],['Physical Production','sh'],['Post-Production','po'],['Distribution','di']];
const FILMS={
spring:{film:'Spring Narrative',now:'2026-12-22',shoot:['2027-03-12','2027-03-14'],a:'2026-12-21',mid:'2027-03-12',z:'2027-10-31',s:[
 [['Story','2026-12-22','2027-01-03'],
  ['Script','2026-12-28','2027-02-17',[['Script Due','2027-02-10','','L'],['Script Lock','2027-02-17','','L']]],
  ['Script Breakdown','2027-01-14','2027-01-20'],
  ['Preliminary Schedule','2027-01-18','2027-01-26'],
  ['Preliminary Budget','2027-01-25','2027-02-02']],
 [['Crew','2027-01-04','2027-01-31',[['All Crew Confirmed','2027-01-31','','E','January']]],
  ['Insurance','2027-01-25','2027-03-05',[['Certificates in Hand','2027-03-05','','L']]],
  ['Casting','2027-01-18','2027-02-19',[['Cast Offers Out','2027-02-19','','L']]],
  ['Locations','2027-01-11','2027-02-19',[['Locations Locked','2027-02-19','','E']]],
  ['Shooting Schedule','2027-02-04','2027-03-10',[['Schedule Lock','2027-03-10','','L']]],
  ['Final Budget','2027-02-15','2027-03-05',[['Budget Lock','2027-03-05','','E']]],
  ['Permits','2027-02-19','2027-03-05',[['Permits in Hand','2027-03-05','','L']]],
  ['Set Design, Props and Wardrobe','2027-01-25','2027-03-10'],
  ['Storyboards and Shot List','2027-02-08','2027-03-02',[['Shot List Lock','2027-03-02','','L']]],
  ['Equipment','2027-02-22','2027-03-11',[['NYU Checkout','2027-03-10','2027-03-11','L']]],
  ['Rehearsals','2027-02-26','2027-03-07'],
  ['Tech Scout','2027-03-02','2027-03-04'],
  ['Final Production Meeting','2027-03-08','2027-03-10',[['First Call Sheet','2027-03-10','','L']]]],
 [['The Shoot','2027-03-12','2027-03-14'],['Wrap','2027-03-15','2027-03-24',[['Equipment Returned','2027-03-16','','L']]]],
 [['Assembly','2027-03-15','2027-03-28'],
  ['Rough Cut','2027-03-29','2027-04-18',[['Feedback Screening','2027-04-16','','E']]],
  ['Fine Cut','2027-04-19','2027-05-07',[['Picture Lock','2027-05-07','','E']]],
  ['Titles and Credits','2027-05-08','2027-05-20'],
  ['Score and Music Licenses','2027-04-19','2027-05-24'],
  ['Sound','2027-05-08','2027-06-04',[['Final Mix','2027-06-04','','E']]],
  ['Color','2027-05-14','2027-06-02'],
  ['Finished Master','2027-06-05','2027-06-14',[['Master Approved','2027-06-14','','E']]]],
 [['Festival Plan and Submissions','2027-05-10','2027-09-15',[['First Entry Due','2027-06-30','','E']]],
  ['Press Kit, Poster and Trailer','2027-05-20','2027-07-10'],
  ['Screening Copies and Delivery','2027-06-15','2027-07-05'],
  ['Premiere and Festival Run','2027-09-20','2027-10-31']]]},
second:{film:'2nd Year Film',now:'2027-08-20',shoot:['2027-11-08','2027-11-13'],a:'2027-05-31',mid:'2027-11-08',z:'2028-10-31',s:[
 [['Story and Rights','2027-05-31','2027-06-20'],
  ['Script','2027-06-14','2027-08-27',[['Table Read','2027-07-30','','D'],['Script Lock','2027-08-27','','L']]],
  ['Script Breakdown','2027-07-19','2027-07-28'],
  ['Preliminary Schedule','2027-07-26','2027-08-08'],
  ['Preliminary Budget','2027-08-05','2027-08-16'],
  ['Financing','2027-08-12','2027-09-24',[['Funds in Place','2027-09-24','','E']]]],
 [['Key Crew','2027-08-23','2027-09-20',[['1st AD','2027-08-30','','L'],['Director of Photography','2027-09-06','','L'],['Production Designer','2027-09-13','','E'],['Casting Director','2027-09-20','','E']],1],
  ['Insurance and Union Agreements','2027-09-06','2027-10-01',[['Insurance Bound','2027-10-01','','E']]],
  ['Casting','2027-09-06','2027-10-15',[['Cast Confirmed','2027-10-15','','E']]],
  ['Locations','2027-09-06','2027-10-08',[['Locations Locked','2027-10-08','','E']]],
  ['Shooting Schedule','2027-09-13','2027-10-22',[['Schedule Lock','2027-10-22','','E']]],
  ['Final Budget','2027-10-04','2027-10-25',[['Budget Approved','2027-10-25','','L']]],
  ['Full Crew','2027-09-27','2027-10-22',[['All Crew Confirmed','2027-10-22','','E']]],
  ['Permits and Location Agreements','2027-10-08','2027-10-29',[['Permits in Hand','2027-10-29','','L']]],
  ['Set Design, Props and Wardrobe','2027-09-13','2027-11-05'],
  ['Storyboards and Shot List','2027-09-27','2027-10-25',[['Shot List Lock','2027-10-25','','E']]],
  ['Equipment','2027-10-11','2027-11-06',[['Rental Pickup','2027-11-06','','L']]],
  ['Rehearsals','2027-10-18','2027-11-04'],
  ['Tech Scout','2027-10-26','2027-10-29'],
  ['Final Production Meeting','2027-11-03','2027-11-06',[['First Call Sheet','2027-11-06','','L']]]],
 [['The Shoot','2027-11-08','2027-11-13'],['Wrap','2027-11-14','2027-11-28',[['Rentals Returned','2027-11-15','','L']]]],
 [['Assembly','2027-11-15','2027-12-12'],
  ['Rough Cut','2027-12-13','2028-02-06',[['Feedback Screening','2028-02-04','','E']]],
  ['Pickups','2028-02-12','2028-02-14'],
  ['Fine Cut','2028-02-15','2028-03-17',[['Picture Lock','2028-03-17','','L']]],
  ['Visual Effects, Titles and Credits','2028-03-06','2028-04-21'],
  ['Score and Music Licenses','2028-02-14','2028-04-14'],
  ['Sound','2028-03-20','2028-05-05',[['Final Mix','2028-05-05','','E']]],
  ['Color','2028-04-10','2028-05-03'],
  ['Finished Master','2028-05-06','2028-05-19',[['Master Approved','2028-05-19','','L']]]],
 [['Festival Plan and Submissions','2028-02-21','2028-08-31',[['First Entry Due','2028-04-28','','L']]],
  ['Press Kit, Poster and Trailer','2028-04-10','2028-06-16'],
  ['Screening Copies and Delivery','2028-05-22','2028-06-23'],
  ['Premiere and Festival Run','2028-09-05','2028-10-31'],
  ['Sales and Release','2028-08-01','2028-10-31']]]},
feature:{film:'Feature, 6-Week Shoot',now:'2027-01-12',shoot:['2027-03-08','2027-04-16'],a:'2026-08-31',mid:'2027-03-08',z:'2028-09-30',s:[
 [['Story and Rights','2026-08-31','2026-09-27',[['Option Signed','2026-09-25','','D']]],
  ['Script','2026-09-14','2027-01-08',[['Script Lock','2027-01-08','','D']]],
  ['Script Breakdown','2026-10-26','2026-11-08'],
  ['Preliminary Schedule','2026-11-02','2026-11-18'],
  ['Preliminary Budget','2026-11-16','2026-12-06'],
  ['Financing','2026-11-23','2027-01-15',[['Financing Closed','2027-01-15','','L']]]],
 [['Key Crew','2027-01-04','2027-02-08',[['Casting Director','2027-01-04','','D'],['Location Manager','2027-01-11','','D'],['Production Designer','2027-01-18','','L'],['1st AD','2027-01-25','','L'],['Costume Designer','2027-01-25','','L'],['Director of Photography','2027-02-08','','E']],1],
  ['Insurance and Union Agreements','2027-01-11','2027-02-26',[['SAG-AFTRA Bond Posted','2027-02-26','','E']]],
  ['Casting','2027-01-04','2027-02-26',[['Cast Confirmed','2027-02-26','','E']]],
  ['Locations','2027-01-11','2027-02-19',[['Locations Locked','2027-02-19','','E']]],
  ['Shooting Schedule','2027-01-25','2027-02-26',[['Schedule Lock','2027-02-26','','E']]],
  ['Final Budget','2027-02-05','2027-02-26',[['Budget Signed','2027-02-26','','L']]],
  ['Full Crew','2027-02-01','2027-03-01',[['All Crew Confirmed','2027-03-01','','E']]],
  ['Permits and Location Agreements','2027-02-12','2027-03-05',[['Permits in Hand','2027-03-05','','L']]],
  ['Set Design, Props and Wardrobe','2027-01-18','2027-03-05'],
  ['Storyboards and Shot List','2027-02-08','2027-03-03',[['Shot List Lock','2027-03-03','','E']]],
  ['Equipment','2027-02-15','2027-03-05',[['Camera Prep','2027-03-04','2027-03-05','L']]],
  ['Rehearsals','2027-02-22','2027-03-05'],
  ['Tech Scout','2027-02-22','2027-02-26'],
  ['Final Production Meeting','2027-03-02','2027-03-05',[['First Call Sheet','2027-03-05','','L']]]],
 [['The Shoot','2027-03-08','2027-04-16'],['Wrap','2027-04-17','2027-05-14',[['Rentals Returned','2027-04-20','','L']]]],
 [['Assembly','2027-03-15','2027-05-09'],
  ['Rough Cut','2027-05-10','2027-07-25',[['Test Screening','2027-07-22','','E']]],
  ['Pickups','2027-08-09','2027-08-13'],
  ['Fine Cut','2027-08-16','2027-09-24',[['Picture Lock','2027-09-24','','L']]],
  ['Visual Effects, Titles and Credits','2027-07-12','2027-11-19'],
  ['Score and Music Licenses','2027-08-02','2027-11-12'],
  ['Sound','2027-09-27','2027-12-10',[['Final Mix','2027-12-10','','E']]],
  ['Color','2027-11-01','2027-12-08'],
  ['Finished Master','2027-12-11','2028-01-14',[['Master Approved','2028-01-14','','L']]]],
 [['Festival Plan and Submissions','2027-07-26','2028-03-31',[['First Entry Due','2027-09-10','','L']]],
  ['Press Kit, Poster and Trailer','2027-11-15','2028-01-28'],
  ['Screening Copies and Delivery','2028-01-17','2028-02-25'],
  ['Premiere and Festival Run','2028-03-06','2028-07-31'],
  ['Sales and Release','2028-01-24','2028-09-30']]]}};
{const DN=x=>Date.parse(x+'T00:00Z')/864e5,mdT=(a,z)=>!z||a===z?md(a):a.slice(0,7)===z.slice(0,7)?`${md(a)} to ${+z.slice(8)}`:`${md(a)} to ${md(z)}`;
 const cv=document.createElement('canvas').getContext('2d'),tw=(t,f)=>{cv.font=f;return cv.measureText(t).width},FR='400 12.5px Lato',FM='700 12.5px Lato';
 const dot=k=>`<svg class="tq-d ${k}" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.2"/>${k==='D'?'<path d="M4.200 7.200l2 2 3.600-4.200"/>':''}</svg>`;
 /* one page: the stages on it, from its first day to its last. The shoot runs down the page as a light band */
 function sheet(F,from,to,idx,wk,avail){const G=342,W=618,span=DN(to)-DN(from)+1,x=(d,o)=>(DN(d)-DN(from)+(o||0))/span*W,GF='600 17px "EB Garamond"';
  const M=[];{const d=new Date(from+'T12:00');d.setDate(1);while(iso(d)<=to){const s=iso(d),a=Math.max(0,x(s)),n=new Date(d);n.setMonth(n.getMonth()+1);const b=Math.min(W,x(iso(n)));if(b-a>13)M.push([s,a,b]);d.setMonth(d.getMonth()+1)}}
  const ticks=[];if(wk)for(let d=new Date(from+'T12:00');iso(d)<=to;d.setDate(d.getDate()+7))ticks.push([d.getDate(),x(iso(d))]);
  const lng=!wk&&M.length>9;let lastY='';
  const axis=`<div class="tq-ax${wk?'':' mo'}">${M.map(([s,a,b])=>{const long=fm(s,{month:'long'}),y=s.slice(0,4)!==lastY;lastY=s.slice(0,4);const yw=y?36:0,t=!lng&&b-a>tw(long,GF)+yw+7?long:mo(s);return `<b style="left:${a}px">${y&&(wk||!lng)&&b-a>tw(t,GF)+yw?`${t} <i>${s.slice(0,4)}</i>`:t}</b>${y&&lng?`<em style="left:${a}px">${s.slice(0,4)}</em>`:''}`}).join('')}${ticks.map(([n,a])=>`<span style="left:${a}px">${n}</span>`).join('')}</div>`;
  const sa=Math.max(0,x(F.shoot[0])),sz=Math.min(W,x(F.shoot[1],1)),one=idx[0]===0,RW=one?sa:W;
  const row=([n,a,z,N,tall])=>{N=N||[];const l=Math.max(0,x(a)),r=Math.min(W,x(z,1)),w=Math.max(6,r-l);
    const L=N.map(([t,d,e2,k,say])=>({t:`<b>${e(t)}</b> ${say||mdT(d,e2)}`,w:tw(t,FM)+tw(' '+(say||mdT(d,e2)),FR),c:Math.min(W-7,x(d,.5)-(d===z?5:0)),k}));
    const dots=tall?'':L.map(q=>`<i class="tq-m" style="left:${q.c-7}px">${dot(q.k)}</i>`).join('');
    let txt='';const put=(st,h,c)=>txt=`<div class="tq-t ${c||''}" style="${st}">${h}</div>`;
    if(tall){const rows=Math.ceil(L.length/2),cw=[0,1].map(i=>Math.max(0,...L.slice(i*rows,i*rows+rows).map(q=>q.w))+20),tot=cw[0]+cw[1]+16;const g=`<div class="tq-g" style="grid-template-rows:repeat(${rows},17px);grid-template-columns:${cw[0]}px ${cw[1]}px">${L.map(q=>`<span>${dot(q.k)}${q.t}</span>`).join('')}</div>`;
      put(r+12+tot<W?`left:${r+12}px`:`right:${W-l+10}px`,g)}
    else if(!L.length){const t=mdT(a,z),q=tw(t,FR);put(q+16<w?`left:${l+8}px`:r+8+q<RW?`left:${r+8}px`:`right:${W-l+8}px`,t,q+16<w?'':'o')}
    else{const f=L[0],last=L[L.length-1],all=L.map(q=>q.t).join('<s></s>'),tot=L.reduce((p,q)=>p+q.w+12,-12);
      if(f.c-12-tot>l+6)put(`right:${W-f.c+12}px`,all);else if(Math.max(r,last.c+7)+7+tot<RW)put(`left:${Math.max(r,last.c+7)+7}px`,all,'o');else put(`right:${W-l+8}px`,all,'o')}
    return `<div class="tq-r" style="${tall?`height:${Math.ceil(L.length/2)*17+8}px`:''}"><h3>${e(n)}</h3><div class="tq-c"><div class="tq-b" style="left:${l}px;width:${w}px"></div>${dots}${txt}</div></div>`};
  const nr=idx.reduce((s,i)=>s+F.s[i].length,0),tl=idx.reduce((s,i)=>s+F.s[i].reduce((p,q)=>p+(q[4]?Math.ceil(q[3].length/2)*17+8-24:0),0),0),rh=Math.max(21.4,Math.min(31,(avail-tl-idx.length*14)/nr));
  return `<div class="tq" style="--rh:${rh.toFixed(1)}px">${axis}<div class="tq-body">${M.slice(1).map(m=>`<i class="tq-ml" style="left:${G+m[1]}px"></i>`).join('')}${one?`<i class="tq-sb" style="left:${G+sa}px;width:${sz-sa}px"></i><b class="tq-sl">Shoot</b>`:''}${F.now>=from&&F.now<=to?`<i class="tq-now" style="left:${G+x(F.now,.5)}px"></i><b class="tq-nl" style="left:${G+x(F.now,.5)}px">Today</b>`:''}
   ${idx.map(i=>`<section class="${STG[i][1]}"><h2>${STG[i][0]}</h2><div>${F.s[i].map(row).join('')}</div></section>`).join('')}</div></div>`}
 const key=()=>`<div class="tq-k"><span>${dot('D')}Done</span><span>${dot('L')}Locked Date</span><span>${dot('E')}Expected Date</span></div>`;
 const addD=(d,n)=>{const q=new Date(d+'T12:00');q.setDate(q.getDate()+n);return iso(q)};
 D.time=o=>{const F=FILMS[o.lay]||FILMS.spring,end=addD(F.shoot[0],Math.max(2,Math.min(9,DN(F.shoot[1])-DN(F.shoot[0]))));const wk=DN(end)-DN(F.a)<130;
  return {run:'Production Timeline',film:F.film,land:1,b:[{h:hd('Production Timeline',F.film,`<b>Shooting ${rg(...F.shoot)}</b>From Script to Shoot`)},{h:sheet(F,F.a,end,[0,1],wk,508)},{k:'end',h:key()},
   {k:'page',run:'Production Timeline'},{h:`<div class="tq-h"><h2>From the Shoot to Release</h2></div>`},{h:sheet(F,F.shoot[0].slice(0,8)+(F===FILMS.feature?'01':'08'),F.z,[2,3,4],false,516)},{k:'end',h:key()}]}}}
