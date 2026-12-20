/* The Grove · saving only what changed.
   A record is kept as its last whole copy plus the changes made since, one entry per field:
     f['days/3/rows/#iab12/tk|k3f'] = '<when>:<value>'      (path | device)   an empty value = removed
   Two people in the same record write different entries, so neither can replace the other's work, and a phone that comes
   back online only adds its own taps. Reading a record plays its entries over the whole copy in the order they were made:
   for the same field, the latest edit stands, whenever it arrives.
   Lists whose items can be told apart (an id, a strip's scene, a banner's label) are kept item by item, plus their order ('#'). */
(function(g){
  'use strict';
  const isObj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const eq=(a,b)=>{if(a===b)return true;if(a===null||b===null||typeof a!=='object'||typeof b!=='object')return false;
    if(Array.isArray(a)){if(!Array.isArray(b)||a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(!eq(a[i],b[i]))return false;return true}
    if(Array.isArray(b))return false;let n=0;for(const k in a){if(a[k]===undefined)continue;n++;if(b[k]===undefined||!eq(a[k],b[k]))return false}
    for(const k in b)if(b[k]!==undefined)n--;return n===0};
  // lists of plain words kept word by word (an order of scenes or rows, a cast list); any other list of words is one value
  const WORDS=new Set(['BONE','cast','rows','rm','tags']);
  const keyOf=v=>{if(!isObj(v))return null;if(v.id!=null)return 'i'+v.id;if(v.k!=null)return 'k'+v.k;
    if(typeof v.t==='string')return 't'+v.t+':'+(v.sc!=null?v.sc:v.scn!=null?v.scn:v.label!=null?v.label:'')+(v.pt?'~'+v.pt:'');return null};
  // the items' keys, or null when the list can't be kept item by item (no keys, or two alike)
  function keys(a,name){const out=[],seen=new Set();for(const v of a){const k=typeof v==='string'&&WORDS.has(name)?'s'+v:keyOf(v);if(k==null||seen.has(k))return null;seen.add(k);out.push(k)}return out}
  const esc=s=>String(s).replace(/[%\/#|]/g,c=>'%'+c.charCodeAt(0).toString(16))||'%e';
  const un=s=>s==='%e'?'':s.replace(/%(25|2f|23|7c)/g,(m,h)=>String.fromCharCode(parseInt(h,16)));
  const J=v=>JSON.stringify(v===undefined?null:v);
  // what turns a into b: {path: json | '' (removed)}. null when the whole record has to be written
  function diff(a,b){const out={};let whole=false;
    const go=(x,y,p,name)=>{if(x===y)return;
      if(isObj(x)&&isObj(y)){for(const k in y){if(y[k]===undefined)continue;const q=p?p+'/'+esc(k):esc(k);if(x[k]===undefined)out[q]=J(y[k]);else go(x[k],y[k],q,k)}
        for(const k in x)if(x[k]!==undefined&&y[k]===undefined)out[p?p+'/'+esc(k):esc(k)]='';return}
      if(Array.isArray(x)&&Array.isArray(y)&&(x.length||y.length)){const X=keys(x,name),Y=keys(y,name);
        if(X&&Y){const at=new Map(X.map((k,i)=>[k,i]));const has=new Set(Y);
          Y.forEach((k,i)=>{const q=p+'/#'+esc(k);if(!at.has(k))out[q]=J(y[i]);else go(x[at.get(k)],y[i],q,'')});
          X.forEach(k=>{if(!has.has(k))out[p+'/#'+esc(k)]=''});
          if(X.length!==Y.length||X.some((k,i)=>k!==Y[i]))out[p+'/#']=J(Y);return}}
      if(eq(x,y))return;if(!p)whole=true;else out[p]=J(y)};
    if(!isObj(a)||!isObj(b))return null;go(a,b,'','');return whole?null:out}
  // a new record, field by field: two people starting the same one both keep what they put in. '?' = only if nothing is there
  function fresh(b){const out={};const go=(y,p,n)=>{for(const k in y){const v=y[k];if(v===undefined)continue;const q=p?p+'/'+esc(k):esc(k);
        if(v===null||v===''||v===false||v===0||typeof v==='object'&&!Object.keys(v).length)out[q]='?'+J(v);else if(isObj(v)&&n<3)go(v,q,n+1);else out[q]=J(v)}};
    go(b,'',0);return out}
  const stamp=(ops,t,dev)=>{const f={};for(const p in ops)f[p+'|'+dev]=t.toString(36)+':'+ops[p];return f};
  const when=v=>parseInt(v,36)||0;   // reads up to the ':'
  function list(f){const L=[];for(const k in f){const v=f[k];if(typeof v!=='string')continue;const c=v.indexOf(':');if(c<0)continue;const b=k.lastIndexOf('|');const p=k.slice(0,b);
      L.push({k,p,s:p.split('/'),t:parseInt(v.slice(0,c),36)||0,v:v.slice(c+1),o:p.endsWith('/#')?1:0})}
    return L.sort((x,y)=>x.t-y.t||x.o-y.o||x.s.length-y.s.length||(x.k<y.k?-1:1))}
  // the record with its entries played over it. Changes `d` (pass a copy)
  function play(d,f){const L=list(f);if(!L.length)return d;if(!isObj(d))d={};const gone=new Set();
    for(const e of L){let cur=d,name='',ok=true;
      if(gone.size){let q='';for(let i=0;i<e.s.length-1;i++){q+=(i?'/':'')+e.s[i];if(gone.has(q)){ok=false;break}}if(!ok)continue}
      const last=e.s.length-1;
      for(let i=0;i<last;i++){const s=e.s[i];const nextList=e.s[i+1][0]==='#';
        if(s[0]==='#'){if(!Array.isArray(cur)){ok=false;break}const K=keys(cur,name);const j=K?K.indexOf(un(s.slice(1))):-1;if(j<0){ok=false;break}cur=cur[j];name=''}
        else{const k=un(s);if(!isObj(cur)){ok=false;break}if(cur[k]===undefined||cur[k]===null||typeof cur[k]!=='object')cur[k]=nextList?[]:{};cur=cur[k];name=k}}
      if(!ok)continue;
      const s=e.s[last];let v;const only=e.v[0]==='?';if(e.v!=='')try{v=JSON.parse(only?e.v.slice(1):e.v)}catch(x){continue}
      if(e.o){if(!Array.isArray(cur)||!Array.isArray(v))continue;const K=keys(cur,name);if(!K)continue;const at=new Map(K.map((k,i)=>[k,cur[i]]));const out=v.filter(k=>at.has(k));const inn=new Set(out);
        // an item this order didn't know about stays after the one it followed
        K.forEach((k,i)=>{if(inn.has(k))return;let j=i-1;while(j>=0&&!inn.has(K[j]))j--;out.splice(j<0?0:out.indexOf(K[j])+1,0,k);inn.add(k)});
        const items=out.map(k=>at.get(k));cur.length=0;cur.push(...items);continue}
      if(s[0]==='#'){if(!Array.isArray(cur))continue;const key=un(s.slice(1));const K=keys(cur,name);if(!K)continue;const j=K.indexOf(key);
        if(v===undefined){if(j>=0)cur.splice(j,1);gone.add(e.p)}else{gone.delete(e.p);if(j>=0)cur[j]=v;else cur.push(v)}continue}
      if(!isObj(cur))continue;const k=un(s);
      if(v===undefined){delete cur[k];gone.add(e.p)}else if(only){if(cur[k]===undefined&&!gone.has(e.p))cur[k]=v}else{cur[k]=v;gone.delete(e.p)}}
    return d}
  // three-way merge: what I changed from the base goes on top of what's there now; what I didn't touch keeps theirs
  const same=eq;
  function merge3(base,mine,theirs,name){if(same(mine,base))return theirs;if(same(theirs,base)||same(theirs,mine))return mine;
    if(isObj(mine)&&isObj(theirs)){const b=isObj(base)?base:{};const out={};const ks=new Set([...Object.keys(theirs),...Object.keys(mine)]);
      for(const k of ks){const inM=mine[k]!==undefined,inT=theirs[k]!==undefined,inB=b[k]!==undefined;
        if(inM&&inT)out[k]=merge3(b[k],mine[k],theirs[k],k);
        else if(inM){if(!inB||!same(b[k],mine[k]))out[k]=mine[k]}   // they removed it: gone unless I changed it
        else if(inT){if(!inB||!same(b[k],theirs[k]))out[k]=theirs[k]}}
      return out}
    if(Array.isArray(mine)&&Array.isArray(theirs)){const KM=keys(mine,name),KT=keys(theirs,name);const ba=Array.isArray(base)?base:[];const KB=keys(ba,name);
      if(KM&&KT){const B=new Map((KB||[]).map((k,i)=>[k,ba[i]])),T=new Map(KT.map((k,i)=>[k,theirs[i]])),M=new Set(KM);const out=[];
        mine.forEach((x,i)=>{const k=KM[i];if(T.has(k))out.push(merge3(B.get(k),x,T.get(k),''));else if(!B.has(k)||!same(B.get(k),x))out.push(x)});
        // their order stands when I didn't change it
        if(KB&&KB.length&&KM.every((k,i)=>k===KB.filter(z=>M.has(z))[i])){const pos=new Map(KT.map((k,i)=>[k,i]));const ks=keys(out,name)||[];if(ks.length&&ks.every(k=>pos.has(k))){const o=new Map(ks.map((k,i)=>[k,out[i]]));out.length=0;KT.forEach(k=>{if(o.has(k))out.push(o.get(k))})}}
        theirs.forEach((x,i)=>{const k=KT[i];if(M.has(k)||(B.has(k)&&same(B.get(k),x)))return;out.splice(Math.min(out.length,i),0,x)});return out}}
    return mine}
  g.GroveOps={eq,diff,fresh,stamp,play,merge3,keys,list};
})(typeof window!=='undefined'?window:globalThis);
