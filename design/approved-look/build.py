# python3 build.py icons.json  -> index.html (icons.json = GroveIcons.svg output, see design/harness)
import json,sys,base64,re,os
h=open('src.html').read();ic=json.load(open(sys.argv[1]))
ic={k:re.sub(r'style="overflow:hidden;[^"]*"','style="overflow:hidden"',v) for k,v in ic.items() if k in('call','live','dpr','onset','wrap','sched','seq','people','loc','clear','needs')}
h=h.replace('%%ICONS%%',json.dumps(ic).replace('</','<\\/')).replace('%%MARK%%','data:image/png;base64,'+base64.b64encode(open('../../grove-mark.png','rb').read()).decode())
open('index.html','w').write(h);print(len(h))
