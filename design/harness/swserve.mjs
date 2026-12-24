// swserve.mjs port dirfile : serves the folder named in dirfile (swap versions while it runs), offline copy on over http; logs bytes
import http from 'http';import fs from 'fs';import path from 'path';
const [,,port,df]=process.argv;const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png'};let log=[];
http.createServer((q,s)=>{const u=new URL(q.url,'http://x');if(u.pathname==='/__log'){s.end(JSON.stringify(log));log=[];return}const dir=fs.readFileSync(df,'utf8').trim();let p=u.pathname;if(p.endsWith('/'))p+='index.html';const f=path.join(dir,p);if(!fs.existsSync(f)){s.writeHead(404);return s.end()}
 let b=fs.readFileSync(f);if(p.endsWith('sw.js')&&fs.existsSync(df+'.sw'))b=fs.readFileSync(df+'.sw');log.push([p+u.search,b.length]);s.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream','cache-control':'max-age=600'});s.end(b)}).listen(+port,'127.0.0.1');
