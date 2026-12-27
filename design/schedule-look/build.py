# FILM=<another film file> OUT=<folder> builds the same mock with another film; without them this writes the repo's copy, which is Orchard Hours.
import json,re,base64,os
ic=json.load(open('../approved-look/icons.json'));ic={k:re.sub(r'style="overflow:hidden;[^"]*"','style="overflow:hidden"',v) for k,v in ic.items() if k in('call','live','dpr','onset','wrap','sched','seq','people','loc','clear','needs')}
import subprocess
src=open('../../grove-special.js').read();i=src.index('const RISK=[');j=src.index('const RISKM=')
js=src[i:j]+";console.log(JSON.stringify({r:Object.fromEntries(RISK.map(([c,n,o,s])=>[c,{n:o,s}])),s:RISK_SHORT,x:XT}))"
K=json.loads(subprocess.run(['node','-e',js],capture_output=True,text=True,check=True).stdout)
tc=lambda s:s[0].upper()+s[1:]
K['s']={k:' '.join(w[0].upper()+w[1:] for w in v.split(' ')) for k,v in K['s'].items()}
fj=os.path.abspath(os.environ.get('FILM','film-orchard.js'))
film=subprocess.run(['node','-e','process.stdout.write(JSON.stringify(require(process.argv[1])))',fj],capture_output=True,text=True,check=True).stdout.replace('</','<\\/')
h=open('shell.html').read().replace('%%JS%%',open('app.js').read().replace('%%PAGES%%',open('pages.js').read())).replace('%%FILM%%',film).replace('%%STD%%',open('std.json').read()).replace('%%RISK%%',json.dumps(K['r'],ensure_ascii=False).replace('</','<\\/')).replace('%%RSHORT%%',json.dumps(K['s'])).replace('%%XT%%',json.dumps(K['x'])).replace('%%ICONS%%',json.dumps(ic).replace('</','<\\/')).replace('%%MARK%%','data:image/png;base64,'+base64.b64encode(open('../../grove-mark.png','rb').read()).decode())
open(os.path.join(os.environ.get('OUT','.'),'index.html'),'w').write(h);print(len(h))
