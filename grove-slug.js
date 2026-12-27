/* The Grove · one reader for scene headings (Dec 16, agreed with Arsh 07:04–07:13). Script Desk carries an identical copy
   (search "SLUG READER" there) — change both together.
   A heading is read from its end backwards, so writers' own formats all land the same way:
     INT. KITCHEN - NIGHT (FLASHBACK) · EXT. PARK - FLASHBACK - DAY · INT. HOUSE (1985) - DAY · INT. CAR - CONTINUOUS
     INT. SARAH'S APARTMENT - KITCHEN - LATER THAT NIGHT · EXT. STREET - DAY/MONTAGE · INTERCUT - PHONE CONVERSATION
   Returns {ie, set, tod, rel, mods} (and other: {ie, set, tod} when the heading names an intercut's other set; and day, the script
   day a heading prints, "(DAY 1)" -> "1", "(NIGHT 2)" -> "Night 2"):
     tod  the time of day only (a palette row: MORNING, DAY, AFTERNOON, LATE AFTERNOON, SUNSET, EVENING, NIGHT, SUNRISE,
          DAWN, DUSK, MAGIC HOUR), '' when the heading has none
     rel  CONTINUOUS / LATER / SAME / MOMENTS LATER … (the scene takes the time of day of the scene before)
     mods tags on top of the time of day: FLASHBACK, INTERCUT, MONTAGE, DREAM, SERIES OF SHOTS, a year, PRESENT DAY …
   Nothing a writer typed is thrown away: a trailing part the reader doesn't know stays in the set. */
(function(root){
  'use strict';
  const TOD=[[/^(EARLY |LATE )?MORNING$|^SUNUP$/,'MORNING'],[/^(DAY|DAYTIME|NOON|MIDDAY|MID-DAY|DAYLIGHT)$/,'DAY'],[/^(EARLY )?AFTERNOON$/,'AFTERNOON'],
    [/^LATE AFTERNOON$/,'LATE AFTERNOON'],[/^(SUNSET|SUNDOWN)$/,'SUNSET'],[/^(EARLY |LATE )?EVENING$/,'EVENING'],
    [/^(NIGHT|NIGHTTIME|LATE NIGHT|MIDNIGHT|EARLY NIGHT|DEAD OF NIGHT)$/,'NIGHT'],[/^SUNRISE$/,'SUNRISE'],[/^(DAWN|PRE-?DAWN|DAYBREAK|FIRST LIGHT)$/,'DAWN'],
    [/^(DUSK|TWILIGHT|BLUE HOUR|NIGHTFALL)$/,'DUSK'],[/^(MAGIC HOUR|GOLDEN HOUR)$/,'MAGIC HOUR']];
  const REL=/^(CONT(INUOUS|INUED|\.|'D)?|SAME( TIME)?|LATER|MOMENTS? LATER|A MOMENT LATER|SECONDS LATER|MINUTES LATER|HOURS LATER|SHORTLY AFTER|IMMEDIATELY AFTER|SIMULTANEOUS)$/;
  const MOD=[[/^(FLASH ?BACK|FLASHBACK SEQUENCE|IN FLASHBACK)$/,'FLASHBACK'],[/^(FLASH ?FORWARD)$/,'FLASH FORWARD'],[/^(END (OF )?FLASH ?BACK|BACK TO (THE )?PRESENT)$/,'END FLASHBACK'],
    [/^(DREAM|DREAM SEQUENCE|DREAMING)$/,'DREAM'],[/^NIGHTMARE$/,'NIGHTMARE'],[/^FANTASY( SEQUENCE)?$/,'FANTASY'],[/^(MEMORY|MEMORIES|VISION|HALLUCINATION|IMAGINATION|IMAGINED)$/,x=>x],
    [/^(MONTAGE|MONTAGE SEQUENCE|QUICK CUTS|MONTAGE BEGINS)$/,'MONTAGE'],[/^(END (OF )?MONTAGE)$/,'END MONTAGE'],[/^SERIES OF SHOTS$/,'SERIES OF SHOTS'],
    [/^(INTERCUT|INTERCUT WITH .*|INTERCUTTING|INTERCUT( PHONE)?( CALL| CONVERSATION)?|PHONE( CALL| CONVERSATION)?|PHONE INTERCUT)$/,x=>/PHONE/.test(x)?'INTERCUT · PHONE':'INTERCUT'],
    [/^(SPLIT ?SCREEN)$/,'SPLIT SCREEN'],[/^(PRESENT|PRESENT DAY|NOW|TODAY)$/,'PRESENT DAY'],[/^(THE )?PAST$/,'PAST'],[/^(THE )?FUTURE$/,'FUTURE'],
    [/^((\d+|ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN|TWENTY|SEVERAL|MANY|A FEW) (YEARS?|MONTHS?|WEEKS?|DAYS?|DECADES?) (EARLIER|LATER|AGO|BEFORE|AFTER))$/,x=>x],
    [/^((19|20)\d\d|(19|20)\d0S|'\d0S)$/,x=>x],[/^(SLOW MOTION|SLO-?MO)$/,'SLOW MOTION'],[/^(ARCHIVAL|ARCHIVE FOOTAGE|FOOTAGE|HOME VIDEO|VIDEO|SECURITY (CAM|CAMERA|FOOTAGE)|ON (TV|SCREEN)|TV)$/,x=>x],
    [/^(POV|.+'S POV)$/,x=>x],[/^(INSERT|ESTABLISHING|ESTABLISHING SHOT)$/,x=>x],[/^(IN THE RAIN|RAIN|RAINING|POURING RAIN|DOWNPOUR)$/,'RAIN'],[/^(SNOW|SNOWING|IN THE SNOW)$/,'SNOW'],[/^(MOVING|IN MOTION|TRAVELING|TRAVELLING)$/,'MOVING'],
    [/^(SILENT|MOS|UNDERWATER|STORM|DRIVING)$/,x=>x]];
  const clean=x=>String(x||'').replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim().toUpperCase().replace(/\.$/,'').trim();
  function todOf(t){t=clean(t).replace(/^(THAT |LATER THAT |EARLIER THAT |THE NEXT |NEXT |SAME |ONE |EARLY |LATE )(?=MORNING|DAY|AFTERNOON|EVENING|NIGHT)/,m=>/EARLY |LATE /.test(m)?m:'');
    for(const [re,v] of TOD)if(re.test(t))return v;return ''}
  function modOf(t){t=clean(t);for(const [re,v] of MOD)if(re.test(t))return typeof v==='function'?v(t):v;return ''}
  // one trailing piece → what it holds, or null when it's part of the set
  function classify(seg,par){const out={tod:'',rel:'',mods:[]};
    const parts=clean(seg).split(/\s*\/\s*|\s*\(\s*|\s*\)\s*|\s*,\s*|\s*\+\s*|\s+&\s+/).map(x=>x.trim()).filter(Boolean);if(!parts.length)return null;
    for(const p of parts){const t=todOf(p);if(t){if(!out.tod)out.tod=t;continue}if(REL.test(p)){if(!out.rel)out.rel=p.replace(/^CONT(\.|'D|INUED)?$/,'CONTINUOUS');continue}
      const m=modOf(p);if(m){if(!out.mods.includes(m))out.mods.push(m);continue}
      // the script day, printed after the time of day: "INT. DINER - DAY (DAY 1)", "(D1)", "NIGHT 2"
      const sd=p.match(/^(?:SCRIPT )?(DAY|NIGHT|D|N)[ #]*(\d{1,3})$/);if(sd&&(par||sd[1].length>1)){const nt=sd[1][0]==='N';if(!out.day){out.day=(nt?'Night ':'')+sd[2];out.dayT=nt?'NIGHT':'DAY'}continue}
      // "LATER THAT NIGHT", "NIGHT - LATER"
      const lt=p.match(/^(LATER|MOMENTS LATER|EARLIER|THE NEXT|NEXT)\b.*?\b(MORNING|DAY|AFTERNOON|EVENING|NIGHT)$/);if(lt){out.tod=out.tod||todOf(lt[2]);continue}
      return null}
    return out}
  // a heading that names the other set of an intercut / split screen: "INT. KITCHEN - NIGHT - INTERCUT - EXT. BOOTH - NIGHT",
  // "INT. KITCHEN / INTERCUT WITH INT. ROOM 9 - NIGHT". The scene is read from the part before; the other set comes back in .other
  const ICIN=/^(.+?)\s*(?:--+|[-–—\/])?\s*\b(INTERCUT(?:\s+WITH)?|SPLIT ?SCREEN(?:\s+WITH)?)\s*(?:--+|[:\-–—])?\s*((?:INT|EXT|I\/E)\b\.?.*)$/i;
  function parseHead(x){x=String(x||'').replace(/\s+/g,' ').trim();
    {const m=x.match(ICIN);if(m&&/^(INT|EXT|EST|I\/E)\b/i.test(x)){const r=parseHead(m[1]),o=parseHead(m[3]);const md=/^SPLIT/i.test(m[2])?'SPLIT SCREEN':'INTERCUT';
      if(!r.tod&&o.tod)r.tod=o.tod;if(!r.mods.includes(md)&&!r.mods.includes('INTERCUT · PHONE'))r.mods.push(md);r.other={ie:o.ie,set:o.set,tod:o.tod};return r;}}
    const m=x.match(/^(INT\.?\s*\/\s*EXT\.?|EXT\.?\s*\/\s*INT\.?|I\s*\/\s*E\.?|INT\.?|EXT\.?|EST\.?)(?=[\s.\/:-]|$)\s*[-.:]?\s*(.*)$/i);
    let ie='',rest=x;
    if(m){ie=m[1].replace(/\s+/g,'').replace(/\.$/,'').toUpperCase();if(/^I\/E/.test(ie))ie='INT/EXT';ie=ie.replace(/\./g,'');if(ie==='EXT/INT')ie='INT/EXT';rest=m[2].trim()}
    // split into pieces on dashes and trailing (…) groups, keeping each piece's own text
    const segs=[];let r=rest;
    for(let g=0;g<12&&r;g++){const pm=r.match(/^(.*?)\s*\(([^()]*)\)\s*$/);if(pm&&pm[1].trim()){segs.unshift({t:pm[2],par:1});r=pm[1].trim();continue}
      // a dash with a space on each side; a double or a long dash needs none ("ROOM--DAY", "ROOM—DAY"), and a hyphen inside a word is never one (IM3)
      let k=-1,n=0;for(const q of r.matchAll(/\s-\s|\s*(?:--+|—)\s*|\s+–\s*|\s*–\s+|–(?=\D)/g))if(q.index>0){k=q.index;n=q[0].length}
      if(k>0){segs.unshift({t:r.slice(k+n).trim()});r=r.slice(0,k).trim();continue}break}
    let set=r,dayT='';const res={ie,set:'',tod:'',rel:'',mods:[]};const keep=[];
    // walk from the end: known pieces are taken, the first unknown one and everything before it is the set
    let i=segs.length-1;for(;i>=0;i--){const c=classify(segs[i].t,segs[i].par);if(!c)break;if(c.tod&&!res.tod)res.tod=c.tod;if(c.rel&&!res.rel)res.rel=c.rel;if(c.day&&!res.day){res.day=c.day;dayT=c.dayT}for(const md of c.mods)if(!res.mods.includes(md))res.mods.unshift(md)}
    if(res.day&&!res.tod&&!res.rel)res.tod=dayT;
    for(let j=0;j<=i;j++)keep.push(segs[j].par?'('+segs[j].t+')':segs[j].t);
    // no INT/EXT and the first piece is itself a known one ("FLASHBACK", "MONTAGE - VARIOUS", "INTERCUT - PHONE")
    if(!ie){const c=classify(set);if(c){if(c.tod&&!res.tod)res.tod=c.tod;if(c.rel&&!res.rel)res.rel=c.rel;res.mods=c.mods.concat(res.mods.filter(z=>!c.mods.includes(z)));set=''}}
    set=[set].concat(keep).filter(Boolean).join(' - ').replace(/ - \(/g,' (').trim();
    if(res.mods.includes('INTERCUT · PHONE'))res.mods=res.mods.filter(z=>z!=='INTERCUT');
    res.set=set.replace(/\s+-\s*$/,'').trim();return res}
  /* a montage on a heading line of its own (Dec 21, LV1, O18): "9 MONTAGE - JUNE PREPARES 9", "SERIES OF SHOTS - THE CHASE".
     Read as its own scene when it carries a scene number or a title; a bare "MONTAGE:" inside a scene stays a line of that scene.
     Returns {x, num} (the heading without its numbers) or null. */
  function montageHead(line){const s=String(line||'').replace(/\s+/g,' ').trim();if(!s||s!==s.toUpperCase())return null;
    const m=s.match(/^(?:([A-Z]{0,2}\d+[A-Z]{0,2})\.?\s+)?((?:MONTAGE|SERIES OF SHOTS)(?:\s*(?:-|–|—|--|:)\s*(.*?))?)(?:\s+([A-Z]{0,2}\d+[A-Z]{0,2})\.?)?$/);if(!m)return null;
    if(m[1]&&m[4]&&m[1]!==m[4])return null;const num=m[1]||m[4]||'',title=String(m[3]||'').replace(/[:.]$/,'').trim();if(!num&&!title)return null;
    return {x:m[2].replace(/\s*:\s*$/,'').trim(),num};}
  // display: "Flashback", "Intercut · Phone", "Series of Shots"
  const SMALL=new Set(['a','an','the','of','by','to','and','or','in','on']);
  const modLabel=m=>String(m).toLowerCase().split(' ').map((w,i)=>w==='pov'?'POV':i&&SMALL.has(w)?w:w.replace(/^[a-z]/,c=>c.toUpperCase()).replace(/'S\b/,"'s")).join(' ');
  root.GroveSlug={parseHead,montageHead,modLabel,todOf,TODS:['MORNING','DAY','AFTERNOON','LATE AFTERNOON','SUNRISE','DAWN','SUNSET','EVENING','DUSK','MAGIC HOUR','NIGHT'],
    MODS:['FLASHBACK','FLASH FORWARD','DREAM','NIGHTMARE','FANTASY','MEMORY','MONTAGE','SERIES OF SHOTS','INTERCUT','INTERCUT · PHONE','SPLIT SCREEN','PRESENT DAY','SLOW MOTION','UNDERWATER','MOVING','DRIVING','RAIN','SNOW','POV','INSERT']};
})(typeof window!=='undefined'?window:globalThis);
