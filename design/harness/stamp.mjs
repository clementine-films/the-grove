// A new version of the site: CACHE gets a new name and STAMP the sum of every file in SHELL (sw.js). Run last, before the commit.
//   node design/harness/stamp.mjs          CHECK=1 only says whether STAMP matches the files
import fs from 'fs';import path from 'path';import crypto from 'crypto';import {fileURLToPath} from 'url';
const R=process.env.ROOT||path.join(path.dirname(fileURLToPath(import.meta.url)),'../..');const F=path.join(R,'sw.js');let s=fs.readFileSync(F,'utf8');
const shell=Function('return '+/^const SHELL=(\[.*?\]);/m.exec(s)[1])();const f={};
for(const u of shell){if(u==='./')continue;f[u]=crypto.createHash('sha256').update(fs.readFileSync(path.join(R,u))).digest('hex').slice(0,16)}
const used=[...new Set([...fs.readFileSync(path.join(R,'index.html'),'utf8').matchAll(/<script src="([^":]+)"|GroveLoad\.at\('([^']+)'\)/g)].map(m=>m[1]||m[2]))].filter(u=>!shell.includes(u));
if(used.length){console.log('not in SHELL, so not kept offline:',used.join(' '));process.exitCode=1}
const cur=/^const CACHE='([^']+)'/m.exec(s)[1],st=Function('return '+/^const STAMP=(\{.*\});$/m.exec(s)[1])();
if(process.env.CHECK){const bad=st.v!==cur?['CACHE and STAMP differ']:Object.keys(f).filter(u=>st.f[u]!==f[u]);console.log(bad.length?'out of date: '+bad.join(' '):'the stamp is right, '+Object.keys(f).length+' files');if(bad.length)process.exitCode=1}
else{const v='board-v'+Math.floor(Date.now()/1000);s=s.replace(/^const CACHE='[^']+'/m,"const CACHE='"+v+"'").replace(/^const STAMP=.*$/m,()=>'const STAMP='+JSON.stringify({v,f})+';');fs.writeFileSync(F,s);console.log(v,Object.keys(f).length+' files')}
