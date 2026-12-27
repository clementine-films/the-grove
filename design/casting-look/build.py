import json,re,base64,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ic=json.load(open('../approved-look/icons.json'));ic={k:re.sub(r'style="overflow:hidden;[^"]*"','style="overflow:hidden"',v) for k,v in ic.items() if k in('call','live','dpr','onset','wrap','sched','seq','people','loc','clear','needs')}
fj=os.environ.get('FILM','film-orchard.js');h=open('shell.html').read().replace('Sample · Orchard Hours',re.search(r"FILM=\{head:'([^']+)'",open(fj).read()).group(1)).replace('%%BASE%%',open('base.css').read()).replace('%%JS%%','{\n'+open(os.environ.get('FILM','film-orchard.js')).read()+open('data.js').read()+open('app.js').read()+'\n}').replace('%%ICONS%%',json.dumps(ic).replace('</','<\\/')).replace('%%MARK%%','data:image/png;base64,'+base64.b64encode(open('../../grove-mark.png','rb').read()).decode())
open(os.path.join(os.environ.get('OUT','.'),'index.html'),'w').write(h);print(len(h))
