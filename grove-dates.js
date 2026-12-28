/* The Grove · one reading of a production's dates (fix-1 1.9, agreed with Arsh Dhillon Dec 15).
   Homes: shoot dates, days off, holidays, company travel and the deadlines counted from a shoot day live in the
   Schedule's Calendar (record `sched`, P.cal; a day's own fixed date in `day~K`.s.fix). The delivery date lives in
   Settings › Days & dates › Key dates (settings.keyDates.deliv). Lock dates live on the Production Timeline (GroveTL.locks).
   Everything else reads them through here, so no two tools can work a shoot date out differently.
   GroveDates.shootDays(h)  [{k, iso, s}] in day order, dated the way the Schedule dates them
   GroveDates.first(h) / last(h)  the first / last shoot date ('' when the Calendar has none yet; an old copy fills the gap)
   GroveDates.today(h)  {k, n} when today is a shoot day, else null ("Day 3 of 5" counts shoot days, never calendar days)
   GroveDates.status(iso, h)  'h' holiday · 'o' off day · 't' company travel · 'n' not in the working week · 'w' working
   GroveDates.deadline(x, h)  a Calendar deadline's date (fixed, or counted back from its shoot day)
   GroveDates.delivery(h)  the production's delivery date
   GroveDates.nyuBack(iso, n)  n NYU business days before a date (weekends and NYU's closed days skipped)
   GroveDates.cal(iso, sel)  a GroveGo destination: the Schedule's Calendar with that day picked */
(function(){
  'use strict';
  const H0=()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle();
  const D0=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)};
  const I=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const add=(s,n)=>{const d=D0(s);d.setDate(d.getDate()+n);return I(d)};
  const ISO=/^\d{4}-\d\d-\d\d$/;
  function calOf(h){h=h||H0();const r=h&&h.all?h.all('sched')[0]:null;const c=(r&&r.d&&r.d.P&&r.d.P.cal)||{};
    return Object.assign({start:'',week:[false,true,true,true,true,true,true],off:[],holidays:[],travel:[],events:[],deadlines:[]},c)}
  function status(iso,h,c){c=c||calOf(h);if((c.holidays||[]).includes(iso))return 'h';if((c.off||[]).includes(iso))return 'o';if((c.travel||[]).includes(iso))return 't';if(!c.week[D0(iso).getDay()])return 'n';return 'w'}
  // read many times in a redraw: worked out again only when a saved record changes
  const SDC=new WeakMap();
  function shootDays(h){h=h||H0();if(!h||!h.all)return [];const G=window.GroveCache;let c=SDC.get(h);if(!c||!G||c.rev!==G.rev)SDC.set(h,c={rev:G?G.rev:0,v:shootDays0(h)});return c.v.map(d=>Object.assign({},d))}
  function shootDays0(h){const recs=h.all('day').map(r=>r.d).filter(d=>d&&d.k!=null).sort((x,y)=>+x.k-+y.k);if(!recs.length)return [];
    const c=calOf(h);const blocked=x=>status(x,h,c)!=='w';
    let cur=c.start||'';return recs.map(r=>{const s=r.s||{};if(!cur)return {k:r.k,iso:s.fix||'',s};let g=0;if(s.fix&&s.fix>=cur)cur=s.fix;else while(blocked(cur)&&g++<400)cur=add(cur,1);const o={k:r.k,iso:cur,s};cur=add(cur,1);return o})}
  const isos=h=>shootDays(h).map(d=>d.iso).filter(Boolean).sort();
  function first(h){h=h||H0();const L=isos(h);if(L.length)return L[0];const st=(h&&h.doc&&h.doc.settings)||{};return ISO.test(st.first||'')?st.first:''}
  function last(h){const L=isos(h);return L.length?L[L.length-1]:''}
  function today(h){h=h||H0();const SD=shootDays(h);if(!SD.length)return null;const t=window.GroveTime&&GroveTime.isoDay?GroveTime.isoDay():I(new Date());
    const i=SD.findIndex(d=>d.iso===t);return i<0?null:{k:SD[i].k,i:i+1,n:SD.length}}
  function deadline(x,h){if(!x)return '';if(x.fixed)return x.fixed;const d=shootDays(h).find(y=>String(y.k)===String(x.day));if(!d||!d.iso||!x.days)return '';
    let cur=d.iso,n=+x.days;while(n>0){cur=add(cur,-1);if(!x.biz||D0(cur).getDay()%6!==0)n--}return cur}
  function delivery(h){h=h||H0();const kd=((h&&h.doc&&h.doc.settings)||{}).keyDates||{};return ISO.test(kd.deliv||'')?kd.deliv:''}
  // a date counted back from the delivery date (n days; business days when biz)
  function back(n,biz,h){const d=delivery(h);if(!d)return '';let cur=d,k=Math.max(0,+n||0);while(k>0){cur=add(cur,-1);if(!biz||D0(cur).getDay()%6!==0)k--}return cur}
  /* NYU's business days (Stage B 13, CR39): Monday to Friday, less the days NYU's administrative offices are closed (NYU Human Resources,
     Managing Time Off, read Dec 27, 2026). Every NYU deadline counts with nyuBack. The list ends July 4, 2028: add the next years when NYU posts
     them. After it, only weekends are skipped */
  const NYU_OFF=new Set(['2026-09-07','2026-11-26','2026-11-27','2026-12-23','2026-12-24','2026-12-25','2026-12-28','2026-12-29','2026-12-30','2026-12-31',
    '2027-01-01','2027-01-18','2027-02-15','2027-05-31','2027-06-18','2027-07-05','2027-09-06','2027-11-25','2027-11-26','2027-12-24','2027-12-27','2027-12-28','2027-12-29','2027-12-30','2027-12-31',
    '2028-01-03','2028-01-17','2028-02-21','2028-05-29','2028-06-19','2028-07-04']);
  const nyuOpen=iso=>D0(iso).getDay()%6!==0&&!NYU_OFF.has(iso);
  function nyuBack(iso,n){if(!ISO.test(iso||''))return '';let cur=iso,k=0;while(k<n){cur=add(cur,-1);if(nyuOpen(cur))k++}return cur}
  const cal=(iso,sel)=>({t:'sched',p:'Schedule',f:sel||(iso?'.calsel .seg button.on':'.calset input[type=date]'),o:{schTab:'Calendar',calSel:iso||null},title:'Schedule · Calendar'});
  const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // a key date that only shows: a click opens Settings › Days & dates at that box
  const keyFact=(txt,k)=>`<button type="button" class="ggo" title="Settings · Key dates" onclick='event.preventDefault();GroveDetails.go("days",${esc(JSON.stringify(`input[data-kd="${k}"]`))})'>${esc(txt)}</button>`;
  window.GroveDates={calOf,shootDays,first,last,today,status,deadline,delivery,back,nyuOpen,nyuBack,cal,keyFact,add,D0,I};
})();
