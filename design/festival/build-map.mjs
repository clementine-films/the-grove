// Festival Plan map data: node design/festival/build-map.mjs  (run where us-atlas, world-atlas, d3-geo, topojson-client are installed)
// -> data/festival-map.json : U.S. outlines (us-atlas states-albers-10m, same space as geoAlbersUsa scale 1300, 975×610),
//    world land as lon/lat rings (world-atlas land-110m, thinned) for the "Abroad" inset, and each starter festival's city.
import fs from 'fs';import {createRequire} from 'module';import path from 'path';
const req=createRequire(path.resolve('package.json'));
const topo=req('topojson-client');const d3=await import('d3-geo');
const us=JSON.parse(fs.readFileSync('node_modules/us-atlas/states-albers-10m.json'));
const land=JSON.parse(fs.readFileSync('node_modules/world-atlas/land-110m.json'));
const P=d3.geoPath();
const thin=d=>d.replace(/(\d+\.\d+)/g,m=>String(Math.round(+m))).replace(/L(-?\d+),(-?\d+)(?:L\1,\2)+/g,'L$1,$2');
const nation=thin(P(topo.mesh(us,us.objects.nation)));const states=thin(P(topo.mesh(us,us.objects.states,(a,b)=>a!==b)));
const L=topo.feature(land,land.objects.land);const rings=[];
for(const f of L.features){const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
  for(const poly of polys){const r=poly[0];const out=[];let last=null;for(const [x,y] of r){const p=[Math.round(x*10)/10,Math.round(y*10)/10];if(last&&Math.abs(p[0]-last[0])<.35&&Math.abs(p[1]-last[1])<.35)continue;out.push(p);last=p}if(out.length>3)rings.push(out)}}
// city of each starter festival (lon, lat)
const C={'Boulder, CO':[-105.27,40.01],'Cannes':[7.02,43.55],'Berlin':[13.4,52.52],'Venice':[12.34,45.44],'Locarno':[8.8,46.17],'Rotterdam':[4.48,51.92],'Toronto':[-79.38,43.65],'Austin, TX':[-97.74,30.27],
 'London':[-0.13,51.51],'Palm Springs, CA':[-116.55,33.83],'Clermont-Ferrand':[3.09,45.78],'Aspen, CO':[-106.82,39.19],'Telluride, CO':[-107.81,37.94],'Tampere':[23.76,61.5],'Bristol':[-2.59,51.45],'Los Angeles, CA':[-118.24,34.05],'Oberhausen':[6.86,51.47],
 'Cleveland, OH':[-81.69,41.5],'Orlando, FL':[-81.38,28.54],'Atlanta, GA':[-84.39,33.75],'Nashville, TN':[-86.78,36.16],'Seattle, WA':[-122.33,47.61],'Chicago, IL':[-87.63,41.88],'Indianapolis, IN':[-86.16,39.77],
 'Providence, RI':[-71.41,41.82],'Ann Arbor, MI':[-83.74,42.28],'Philadelphia, PA':[-75.17,39.95],'New York, NY':[-74.0,40.71],'Savannah, GA':[-81.1,32.08],'Potsdam':[13.06,52.39],'Toruń':[18.6,53.01],
 'Brooklyn, NY':[-73.95,40.65],'East Hampton, NY':[-72.18,40.96],'Woodstock, NY':[-74.12,42.04],'Montclair, NJ':[-74.21,40.82],'San Sebastián':[-1.98,43.32],'Busan':[129.08,35.18],'Melbourne':[144.96,-37.81],
 'Edinburgh':[-3.19,55.95],'Cork':[-8.47,51.9],'Glasgow':[-4.25,55.86],'Hamburg':[9.99,53.55],'Vienna':[16.37,48.21],'Uppsala':[17.64,59.86],'Saguenay':[-71.07,48.43],'Sarajevo':[18.41,43.86],
 'New Orleans, LA':[-90.07,29.95],'Santa Barbara, CA':[-119.7,34.42],'Mill Valley, CA':[-122.55,37.91],'Denver, CO':[-104.99,39.74],'Sarasota, FL':[-82.53,27.34],'Sitges':[1.81,41.24],'Montreal':[-73.57,45.5],
 'Neuchâtel':[6.93,46.99],'Miami, FL':[-80.19,25.76]};
const F=JSON.parse(fs.readFileSync('../the-grove/data/festival-rules-2027.json')).festivals;
const pr=d3.geoAlbersUsa().scale(1300).translate([487.5,305]);
const pts={},ll={},miss=[];for(const f of F){const c=C[f.city];if(!c){miss.push(f.city);continue}ll[f.id]=c;const p=f.country==='USA'?pr(c):null;if(p)pts[f.id]=[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10]}
const out={about:'U.S.: us-atlas states-albers-10m (975×610, geoAlbersUsa scale 1300). World: world-atlas land-110m lon/lat rings, thinned. pts = U.S. festivals in the U.S. space; ll = every festival city [lon, lat].',
  w:975,h:610,nation,states,world:rings,pts,ll,cities:C};
fs.writeFileSync('../the-grove/data/festival-map.json',JSON.stringify(out));
console.log('missing',miss,'bytes',JSON.stringify(out).length,'rings',rings.length);
