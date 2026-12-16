/* The Grove · Call Sheets · the forecast (agreed with Arsh Dhillon Dec 15, 12:10 – 12:24 PM).
   Fills her Weather & Light boxes the way sunrise / sunset fill: cream = filled by The Grove; typing makes a box hers;
   clearing it returns the forecast. Source: Open-Meteo (api.open-meteo.com/v1/forecast, free, no key, hourly up to 16 days,
   data CC BY 4.0, credited "Weather · Open-Meteo" beside the boxes). Refreshes when Call Sheets opens and right before
   Send. Beyond 16 days, with no place, or when the lookup fails: an AccuWeather link per day, to type it from there.
   After Send it stays quiet: a forecast change never flags a sheet for re-send (she watches it herself).
   The WEATHER box is her day summary, written from the hourly forecast over the day's call → wrap:
   morning / afternoon / evening by their main condition (matching parts merged, "all day"); wind added at gusts of
   25 mph or more (my assumption, editable in code: GUST); rain in the National Weather Service's words (weather.gov
   forecast terms): 20% "slight chance", 30–50% "chance", 60–70% "likely", 80–100% plain "rain", under 20% nothing,
   then the percent: "Sunny, chance of rain after 4 PM · 40%". HIGH · LOW · FEELS LIKE (°F) from the day's high, low and
   its highest apparent ("feels like") temperature. */
(function(){
  'use strict';
  const GUST=25;
  const C={};// key → {at, ok, d (daily by iso), h (hourly by iso → [{t,code,p,g}])}
  let busy={};
  const keyOf=p=>p&&p.lat!=null?(+p.lat).toFixed(2)+','+(+p.lng).toFixed(2):'';
  const place=d=>{try{return window.GroveSun?GroveSun.placeDay(String(d)):null}catch(x){return null}};
  const isoOf=d=>((typeof DAYS!=='undefined'&&DAYS&&DAYS[d])||{}).iso||'';
  const p2=n=>String(n).padStart(2,'0');
  const today=()=>{const n=new Date();return `${n.getFullYear()}-${p2(n.getMonth()+1)}-${p2(n.getDate())}`};
  const daysAhead=iso=>{const a=new Date(iso+'T12:00:00'),b=new Date(today()+'T12:00:00');return Math.round((a-b)/864e5)};
  const tzName=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'auto'}catch(x){return 'auto'}};
  function load(p,force){const k=keyOf(p);if(!k)return;const c=C[k];if(!force&&c&&Date.now()-c.at<36e5)return;if(busy[k])return;busy[k]=1;
    const u=`https://api.open-meteo.com/v1/forecast?latitude=${(+p.lat).toFixed(4)}&longitude=${(+p.lng).toFixed(4)}&hourly=temperature_2m,precipitation_probability,weather_code,wind_gusts_10m&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_max&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=${encodeURIComponent(p.tz||tzName())}&forecast_days=16`;
    fetch(u).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.json()}).then(j=>{const d={},h={};const D=j.daily||{},Hh=j.hourly||{};
        (D.time||[]).forEach((iso,i)=>{d[iso]={hi:D.temperature_2m_max[i],lo:D.temperature_2m_min[i],feel:D.apparent_temperature_max[i]}});
        (Hh.time||[]).forEach((ts,i)=>{const iso=String(ts).slice(0,10);const hr=+String(ts).slice(11,13);(h[iso]=h[iso]||[]).push({hr,code:Hh.weather_code[i],p:Hh.precipitation_probability[i],g:Hh.wind_gusts_10m[i]})});
        if(!Object.keys(d).length)throw new Error('empty');C[k]={at:Date.now(),ok:true,d,h};done()})
      .catch(()=>{C[k]={at:Date.now(),ok:false};done()}).finally(()=>{delete busy[k]})}
  let dt=0;function done(){clearTimeout(dt);dt=setTimeout(()=>{try{if(window.GroveBoard&&GroveBoard.tool&&GroveBoard.tool()==='call'&&typeof render==='function')render()}catch(x){}},50)}
  // WMO weather codes → a plain condition
  const COND=c=>c==null?null:c<=1?'Sunny':c===2?'Partly cloudy':c===3?'Cloudy':c===45||c===48?'Fog':(c>=51&&c<=67)||(c>=80&&c<=82)?'Rain':(c>=71&&c<=77)||c===85||c===86?'Snow':c>=95?'Thunderstorms':'Cloudy';
  const PART=hr=>hr<12?'morning':hr<17?'afternoon':'evening';
  const ampm=hr=>{const h=hr%24;return `${h%12||12} ${h<12?'AM':'PM'}`};
  // the day summary over call → wrap (minutes after midnight)
  function summary(H,call,wrap){const h0=Math.max(0,Math.floor((call||420)/60)),h1=Math.min(23,Math.ceil((wrap||call+600)/60)-1);const L=(H||[]).filter(x=>x.hr>=h0&&x.hr<=Math.max(h0,h1));if(!L.length)return '';
    const parts=[];['morning','afternoon','evening'].forEach(pt=>{const X=L.filter(x=>PART(x.hr)===pt);if(!X.length)return;const n={};X.forEach(x=>{const c=COND(x.code);if(c)n[c]=(n[c]||0)+1});const top=Object.entries(n).sort((a,b)=>b[1]-a[1])[0];if(top)parts.push([pt,top[0]])});
    let s='';if(parts.length&&parts.every(p=>p[1]===parts[0][1]))s=`${parts[0][1]} all day`;else parts.forEach((p,i)=>{if(!i){s=p[1];return}if(p[1]===parts[i-1][1])return;s+=`${i===1?' with ':', '}${p[1].toLowerCase()} ${p[0]}`});
    const mx=Math.max(...L.map(x=>+x.p||0));const r=Math.round(mx/10)*10;
    if(r>=20){const w=r>=80?'rain':r>=60?'rain likely':r>=30?'chance of rain':'slight chance of rain';const fi=L.find(x=>(+x.p||0)>=20);const when=fi&&fi.hr>h0?` after ${ampm(fi.hr)}`:'';s+=`${s?', ':''}${w}${when} · ${r}%`}
    const g=Math.max(...L.map(x=>+x.g||0));if(g>=GUST)s+=`${s?', ':''}gusts to ${Math.round(g)} mph`;return s}
  // the forecast for a shoot day: {st:'ok'|'far'|'none'|'fail'|'wait', weather, hi, lo, feel}
  function forDay(d,call,wrap){const iso=isoOf(d);if(!iso)return {st:'none'};const ah=daysAhead(iso);if(ah<0)return {st:'past'};if(ah>15)return {st:'far'};const p=place(d);if(!p)return {st:'none'};
    const c=C[keyOf(p)];if(!c){load(p);return {st:'wait'}}if(Date.now()-c.at>36e5)load(p);if(!c.ok)return {st:'fail'};const dd=c.d[iso];if(!dd)return {st:'far'};
    const r=v=>v==null?'':String(Math.round(v));return {st:'ok',weather:summary(c.h[iso],call,wrap),hi:r(dd.hi),lo:r(dd.lo),feel:r(dd.feel)}}
  // what the boxes show: hers where she typed, else the forecast (cream)
  function eff(d,c,call,wrap){c=c||{};const f=forDay(d,call,wrap);const o={f};['weather','hi','lo','feel'].forEach(k=>{const typed=c[k]!=null&&String(c[k]).trim()!=='';o[k]=typed?String(c[k]):(f.st==='ok'?f[k]||'':'');o[k+'F']=!typed&&f.st==='ok'&&!!f[k]});return o}
  function refresh(d){const p=d!=null?place(d):null;if(p)load(p,true);else{try{for(const k of Object.keys(DAYS||{})){const q=place(k);if(q)load(q,true)}}catch(x){}}}
  const acc=d=>{const p=place(d);return 'https://www.accuweather.com/en/search-locations?query='+encodeURIComponent((p&&p.label)||'')};
  window.GroveWeather={forDay,eff,refresh,acc,summary,_C:C};
})();
