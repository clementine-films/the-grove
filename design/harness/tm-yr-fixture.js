// YR Day 1 fixture on the sample: six sets, addresses, coordinates (approximate, for the sandbox where geocoding is blocked)
window.__yr=async function(){const h=GroveBoard.handle();const ks=Object.keys(S).slice(0,6);
  const sets=[['Brownstone','INT. BROWNSTONE - DAY','688 St Marks Ave, Brooklyn',40.67452,-73.94740],['St Marks street','EXT. ST MARKS AVE - DAY','688 St Marks Ave, Brooklyn',40.67452,-73.94740],
   ["Mama Dee's","INT. MAMA DEE'S - DAY","Mama Dee's, Nostrand Ave, Brooklyn",40.67395,-73.95040],['Empty lot','EXT. EMPTY LOT - DAY','Empty lot across from 1391 Bedford Ave, Brooklyn',40.67290,-73.95330],
   ['Castle House corner','EXT. CASTLE HOUSE CORNER - DAY','New York Ave & Bergen St, Brooklyn',40.67640,-73.94700],['Trinity Baptist Church','INT. TRINITY BAPTIST CHURCH - DAY','Trinity Baptist Church, Brooklyn',40.67740,-73.95120]];
  const rows=ks.map((k,i)=>{S[k].loc=sets[i][0]==='St Marks street'?'Brownstone':sets[i][0];S[k].set=sets[i][1];return {t:'STRIP',sc:k}});
  for(const x of sets){if(x[0]==='St Marks street')continue;LOCS[x[0]]=Object.assign({},LOCS[x[0]]||{},{address:x[2]})}
  LOCS['Brownstone'].hosp='Interfaith Medical Center ER · 1545 Atlantic Ave, Brooklyn';
  window._tmRows={1:rows};
  const norm=a=>String(a||'').toLowerCase().replace(/[.,#]/g,' ').replace(/\b(avenue)\b/g,'ave').replace(/\b(street)\b/g,'st').replace(/\b(place)\b/g,'pl').replace(/\s+/g,' ').trim();
  const gk=a=>norm(a).replace(/[^a-z0-9 &]/g,'').slice(0,120);
  const m={};for(const x of sets)m[gk(x[2])]={la:x[3],lo:x[4]};
  m[gk('1545 Atlantic Ave, Brooklyn')]={la:40.67826,lo:-73.93625};m[gk('99 Rogers Ave, Brooklyn')]={la:40.67465,lo:-73.95325};m[gk('Cafe Cotton Bean, Brooklyn')]={la:40.67530,lo:-73.95010};m[gk('St Marks Ave lot, Brooklyn')]={la:40.67480,lo:-73.94890};
  h.put('geo',{t:'geo',ar:'call',w:['call'],d:{m}});
  if(!h.get('tmap~1'))h.put('tmap~1',{t:'tmap',ar:'call',w:['call'],d:{base:'street',size:'auto',view:null,nm:{},addr:{},ll:{},roles:{meet:'loc:Brownstone',lunch:"loc:Mama Dee's"},pick:'pcb',mv:{},mm:{},lines:[],notes:[],seed:1,
    places:[{id:'pbr',ty:['bath'],name:'99 Rogers Ave',addr:'99 Rogers Ave, Brooklyn'},{id:'pcb',ty:['bath'],name:'Cafe Cotton Bean',addr:'Cafe Cotton Bean, Brooklyn'},{id:'ppk',ty:['park'],name:'Lot off St Marks Ave',addr:'St Marks Ave lot, Brooklyn'},{id:'phs',ty:['hosp'],name:'Interfaith Medical Center ER',addr:'1545 Atlantic Ave, Brooklyn'}]}});
  await new Promise(r=>setTimeout(r,500));return 'ok'};
