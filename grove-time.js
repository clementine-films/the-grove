/* The Grove · one way to read and show a clock time, for every tool.
   read(text, call): minutes from the shoot day's midnight. A time typed without AM or PM is read as the one that falls
   inside that shoot day, counting from its crew call (from an hour before the call, so a 5:30 crew meet stays AM): on a 6:00 AM call "4:30" is
   4:30 PM; after a 6:00 PM call "1:15" is 1:15 AM the next morning (1515), so a night shoot's wrap after midnight stays
   on the same shoot day. Accepts "2:15", "2 PM", "2pm", "2p", "4:30a", "1430", "14:30". Returns null for empty text and
   undefined for text that isn't a time.
   With AM or PM typed, up to four hours before the call is still that morning (a 4:40 AM pickup for a 7:00 AM call); earlier
   than that is the next morning (a 1:15 AM wrap). near(text, t) = the reading closest to t, for a call time itself.
   callOf(day) = that day's on-set call, which every tool counts from.
   clock(minutes): "1:15 AM" (12-hour, always with AM or PM). */
/* Dates and amounts are written thousands of times in a redraw, and the browser sets up a new formatter for each one.
   The same formatter is kept for the same options; what it writes is exactly the same. */
(function(){
  const D={},N={};let tz=new Date().getTimezoneOffset(),at=0;
  const fresh=()=>{const t=Date.now();if(Math.abs(t-at)>60000){at=t;const z=new Date().getTimezoneOffset();if(z!==tz){tz=z;for(const k in D)delete D[k]}}};
  const has=(o,L)=>o&&L.some(k=>o[k]!==undefined);
  const DATE=['weekday','year','month','day','dateStyle'],TIME=['hour','minute','second','dayPeriod','fractionalSecondDigits','timeStyle'];
  const wrap=(name,need,not)=>{const own=Date.prototype[name];Date.prototype[name]=function(l,o){if(l!=='en-US'||!has(o,need)||not&&has(o,not)||isNaN(this))return own.apply(this,arguments);
    fresh();const k=name+JSON.stringify(o);return (D[k]||(D[k]=new Intl.DateTimeFormat(l,o))).format(this)}};
  wrap('toLocaleDateString',DATE,['timeStyle']);wrap('toLocaleTimeString',TIME,['dateStyle']);
  const own=Number.prototype.toLocaleString;Number.prototype.toLocaleString=function(l,o){if(l!=='en-US')return own.apply(this,arguments);const k=o?JSON.stringify(o):'';return (N[k]||(N[k]=new Intl.NumberFormat(l,o))).format(this)};
})();
(function(){
  'use strict';
  let anchor=420;// the crew call of the day being worked on (minutes); 7:00 AM when none is known
  function read(v,call,near){const s=String(v==null?'':v).trim().toLowerCase().replace(/\./g,'');if(!s)return null;
    const m=s.match(/^(\d{1,2})(?:[:h]?(\d{2}))?\s*(am|pm|a|p|noon|midnight)?$/);if(!m)return undefined;
    let h=+m[1],mi=+(m[2]||0);if(mi>59||h>24)return undefined;const ap=m[3]||'';
    const c=call!=null&&isFinite(call)?+call:anchor;const dayStart=c-60,nr=x=>{while(x-c>720)x-=1440;while(c-x>720)x+=1440;return x};
    if(ap==='noon')return 720;if(ap==='midnight')return 1440;
    let t;
    if(ap){if(h>12)return undefined;h=h%12;if(ap[0]==='p')h+=12;t=h*60+mi}
    else if(h>12||h===0||/^0\d/.test(m[1])&&m[2]){t=(h%24)*60+mi}// typed as 24-hour (14:30, 06:15)
    else{// no AM or PM: the first of AM / PM that falls inside the shoot day
      const am=(h%12)*60+mi,pm=am+720;if(near)return [nr(am),nr(pm)].sort((a,b)=>Math.abs(a-c)-Math.abs(b-c))[0];const fit=x=>{let y=x;while(y<dayStart)y+=1440;return y};return Math.min(fit(am),fit(pm))}
    // with AM or PM given: a time before the day's start belongs to the next morning (a night shoot's wrap)
    if(near)return nr(t);const d0=c-240;while(t<d0)t+=1440;if(t>=d0+1440)t-=1440;return t}
  const near=(v,t)=>read(v,t,true);
  const callOf=d=>{const D=typeof DAYS!=='undefined'&&DAYS?DAYS[d]:null;return D&&D.call!=null&&isFinite(D.call)?+D.call:undefined};
  function clock(n){if(n==null||!isFinite(n))return '';n=Math.round(n);const d=((n%1440)+1440)%1440;let h=Math.floor(d/60);const mi=d%60;const ap=h<12?'AM':'PM';h=h%12||12;return `${h}:${String(mi).padStart(2,'0')} ${ap}`}
  // a length of time with its unit: "1 hr 15 min", "45 min"
  function dur(n){if(n==null||!isFinite(n))return '';n=Math.round(n);const neg=n<0;n=Math.abs(n);const h=Math.floor(n/60),m=n%60;return (neg?'−':'')+(h?`${h} hr${m?` ${m} min`:''}`:`${m} min`)}
  // "1h", "1 hr 15", "45 min", "1:15", "90" (minutes) → minutes
  function readDur(v){const s=String(v==null?'':v).trim().toLowerCase();if(!s)return null;let m;
    if((m=s.match(/^(\d+):(\d{2})$/)))return +m[1]*60+ +m[2];
    if((m=s.match(/^(?:(\d+(?:\.\d+)?)\s*h(?:ou)?r?s?)?\s*(?:(\d+)\s*(?:m(?:in(?:ute)?s?)?)?)?$/))&&(m[1]||m[2])&&/h|m/.test(s))return Math.round((+m[1]||0)*60+(+m[2]||0));
    if((m=s.match(/^(\d+(?:\.\d+)?)$/)))return Math.round(+m[1]);return undefined}
  // a date as YYYY-MM-DD on this device's calendar (never world time: after 7 PM in New York that is already tomorrow)
  const isoDay=d=>{d=d?new Date(d):new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
  window.GroveTime={isoDay,read,near,callOf,clock,dur,readDur,setCall(c){if(c!=null&&isFinite(c))anchor=+c},call:()=>anchor};
})();
