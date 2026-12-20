import json,re,base64
ic=json.load(open('../approved-look/icons.json'));ic={k:re.sub(r'style="overflow:hidden;[^"]*"','style="overflow:hidden"',v) for k,v in ic.items() if k in('call','live','dpr','onset','wrap','sched','seq','people','loc','clear','needs')}
import subprocess
src=open('../../grove-special.js').read();i=src.index('const RISK=[');j=src.index('const RISKM=')
js=src[i:j]+";console.log(JSON.stringify({r:Object.fromEntries(RISK.map(([c,n,o,s])=>[c,{n:o,s}])),s:RISK_SHORT,x:XT}))"
K=json.loads(subprocess.run(['node','-e',js],capture_output=True,text=True,check=True).stdout)
tc=lambda s:s[0].upper()+s[1:]
K['s']={k:' '.join(w[0].upper()+w[1:] for w in v.split(' ')) for k,v in K['s'].items()}
h=open('shell.html').read().replace('%%JS%%',open('app.js').read()).replace('%%RISK%%',json.dumps(K['r'],ensure_ascii=False).replace('</','<\\/')).replace('%%RSHORT%%',json.dumps(K['s'])).replace('%%XT%%',json.dumps(K['x'])).replace('%%ICONS%%',json.dumps(ic).replace('</','<\\/')).replace('%%MARK%%','data:image/png;base64,'+base64.b64encode(open('../../grove-mark.png','rb').read()).decode())
open('index.html','w').write(h);print(len(h))
