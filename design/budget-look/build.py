import json,re,base64,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ic=json.load(open('../approved-look/icons.json'));ic={k:re.sub(r'style="overflow:hidden;[^"]*"','style="overflow:hidden"',v) for k,v in ic.items() if k in('call','live','dpr','onset','wrap','sched','seq','people','loc','clear','needs','budget')}
h=open('shell.html').read().replace('%%BASE%%',open('base.css').read()).replace('%%CSS%%',open('bud.css').read()).replace('%%JS%%','{\n'+''.join(open(f).read() for f in ['data.js','data2.js','core.js','budget.js','books.js','events.js'])+'\n}').replace('%%ICONS%%',json.dumps(ic).replace('</','<\\/')).replace('%%MARK%%','data:image/png;base64,'+base64.b64encode(open('../../grove-mark.png','rb').read()).decode())
open('index.html','w').write(h);print(len(h))
