/* Board offline copy.
   The page itself is fetched fresh whenever there's a connection (so updates arrive right away) and falls back to
   the saved copy offline. Everything else the app needs is kept on the device and refreshed in the background.
   Sign-in and account saving go straight to Firebase and are never touched here. */
const CACHE='board-v1796842500';
const SHELL=['./','index.html','cf-account.js','login.js','grove-data.js','grove-sign.js','grove-cut.js','home.js','grove-sdsync.js','grove-board.js','grove-icons.js','shell.js','grove-comments.js','grove-team.js','grove-change.js','grove-seqsync.js','grove-print.js','grove-light.js','grove-sun.js','grove-gear.js','grove-lined.js','grove-uploads.js','grove-seqprint.js','grove-people.js','grove-travel.js','vendor/leaflet/leaflet.js','vendor/leaflet/leaflet.css','grove-tmap.js','grove-call.js','grove-remind.js','grove-sheets.js','grove-csver.js','grove-onset.js','grove-sides.js','grove-live.js','grove-rev.js','grove-dpr.js','grove-bbinfo.js','grove-budget.js','grove-bbsetup.js','grove-bbexp.js','grove-bbcost.js','grove-bbcash.js','grove-bbcap.js','grove-bbprint.js','grove-bbanalysis.js','grove-needs.js','grove-forms.js','data/crew-deal-memo.js','grove-clear.js','grove-info.js','grove-cast.js','grove-scout.js','grove-timeline.js','grove-slate.js','grove-spdia.js','grove-split.js','data/nyu-picksheets.js','data/sample-orchard-hours.js','data/budget-items.json','data/budget-rates.json','grove-script.js','data/sag-aftra-rates-2026.json','login-art.png','vendor/firebase-app-compat.js','vendor/firebase-auth-compat.js','vendor/firebase-firestore-compat.js','favicon.png','apple-touch-icon.png','icon-192.png','icon-512.png','manifest.webmanifest','grove-mark.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const FONTS=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
function fresh(req){return caches.open(CACHE).then(c=>new Promise(res=>{let done=false;const fall=()=>c.match(req,{ignoreSearch:true}).then(m=>m&&!done&&(done=true,res(m)));
  const t=setTimeout(fall,4000);
  fetch(req).then(r=>{clearTimeout(t);if(r&&r.ok)c.put(req,r.clone());if(!done){done=true;res(r);}}).catch(()=>{clearTimeout(t);c.match(req,{ignoreSearch:true}).then(m=>{if(!done){done=true;res(m||Response.error());}});});}));}
function kept(req){return caches.open(CACHE).then(c=>c.match(req,{ignoreSearch:!FONTS.test(req.url)}).then(m=>{const net=fetch(req).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(req,r.clone());return r;}).catch(()=>m||Response.error());return m||net;}));}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.origin===location.origin){if(req.mode==='navigate'||/\.(html|png|webmanifest)$/.test(u.pathname)||u.pathname.endsWith('/'))e.respondWith(fresh(req));else e.respondWith(kept(req));}
  else if(FONTS.test(req.url))e.respondWith(kept(req));});
