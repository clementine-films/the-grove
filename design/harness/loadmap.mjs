// loadmap.mjs: works out what every tool file does the moment it loads (names it defines, functions it wraps, listeners it adds), by loading
// them all in the site's own order in a real browser. Writes the map into grove-load.js. Run it after adding a file, a window.Name, a wrap of a
// shared function or a page-wide listener to any file listed there:  node loadmap.mjs [repo]        CHECK=1 only compares.
import {chromium} from 'playwright-core';import fs from 'fs';import http from 'http';import path from 'path';
const repo=path.resolve(process.argv[2]||'/home/claude/the-grove');let html=fs.readFileSync(repo+'/index.html','utf8');
html=html.replace(/<script>GroveLoad\.at\('([^']+)'\)<\/script>/g,'<script src="$1"></script>').replace(/<script src="grove-load\.js"><\/script>/,'');
const main=html.indexOf('boot();\n</script>');const names=new Set(['render']);for(const f of fs.readdirSync(repo).filter(f=>/^grove-.*\.js$/.test(f)))for(const m of fs.readFileSync(repo+'/'+f,'utf8').matchAll(/(?:const|let|,|\{)\s*_?\w+\s*=\s*(?:window\.)?([a-zA-Z]\w+)\s*;/g))names.add(m[1]);
const pre=`<script>(()=>{const M=window.__M={};const N=${JSON.stringify([...names])};const get=n=>{try{return (0,eval)('typeof '+n+'==="function"?'+n+':undefined')}catch(e){}};let cur=null,ks,fn,st;const T=[[document,'d'],[window,'w']];T.forEach(([t,k])=>{const o=t.addEventListener;t.addEventListener=function(ty,f,op){if(cur&&this===t&&ty!=='test')M[cur].L.push(k+(op===true||op&&op.capture?'!':'')+':'+ty);return o.call(this,ty,f,op)}});
const oa=EventTarget.prototype.addEventListener;
window.__a=f=>{cur=f;M[f]={G:[],W:[],L:[]};ks=new Set(Object.getOwnPropertyNames(window));fn=N.map(get)};window.__z=()=>{const f=cur;if(!f)return;cur=null;M[f].G=Object.getOwnPropertyNames(window).filter(k=>!ks.has(k));N.forEach((n,i)=>{const v=get(n);if(fn[i]&&v!==fn[i])M[f].W.push(n)})}})()</script>`;
html=html.replace(/<script src="((?:grove-|data\/|vendor\/leaflet)[^"]+\.js)"><\/script>/g,(m,f)=>`<script>__a('${f}')</script>${m}<script>__z()</script>`).replace('</head>',pre+'</head>');
const T={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.json':'application/json'};
const srv=http.createServer((q,s)=>{const p=new URL(q.url,'http://x').pathname;if(p==='/'){s.writeHead(200,{'content-type':'text/html'});return s.end(html)}const f=path.join(repo,p);if(!fs.existsSync(f)){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});s.end(fs.readFileSync(f))}).listen(8099,'127.0.0.1');
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.route(/googleapis|gstatic/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
await p.goto('http://127.0.0.1:8099/',{waitUntil:'load'});const M=await p.evaluate(()=>__M);await b.close();srv.close();
if(errs.length)console.log('page errors',errs);
const L=fs.existsSync(repo+'/grove-load.js')?fs.readFileSync(repo+'/grove-load.js','utf8'):'';const used=[...fs.readFileSync(repo+'/index.html','utf8').matchAll(/GroveLoad\.at\('([^']+)'\)/g)].map(m=>m[1]);
if(!used.length||process.env.LIST){fs.writeFileSync('loadmap.json',JSON.stringify(M));for(const f in M)console.log(f,'G',M[f].G.length>14?M[f].G.length+' '+M[f].G.slice(0,6):M[f].G.join(),'| W',M[f].W.join(),'| L',M[f].L.join())}
else{const G=f=>f==='vendor/leaflet/leaflet.js'?['Leaf']:M[f].G.filter(g=>!['firebase'].includes(g));const out='  const MAP={\n'+used.map(f=>`    '${f}':[${JSON.stringify(G(f).join(' '))},${JSON.stringify(M[f].W.join(' '))},${JSON.stringify(M[f].L.join(' '))}]`).join(',\n')+'};';
 const A='  /* MAP: written by design/harness/loadmap.mjs, never by hand */\n',Z='\n  /* END MAP */';const i=L.indexOf(A)+A.length,j=L.indexOf(Z);if(L.slice(i,j)===out)console.log('the map is right,',used.length,'files');else if(process.env.CHECK){console.log('THE MAP IS OUT OF DATE: run node loadmap.mjs');process.exitCode=1}else{fs.writeFileSync(repo+'/grove-load.js',L.slice(0,i)+out+L.slice(j));console.log('map written,',used.length,'files')}}
