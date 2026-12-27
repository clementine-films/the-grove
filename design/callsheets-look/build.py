# FILM=<another film file> OUT=<folder> builds the same mock with another film; without them this writes the repo's copy, which is Orchard Hours.
import json,re,base64,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
fj=os.environ.get('FILM','film-orchard.js');film=open(fj).read()
ic=json.load(open('../approved-look/icons.json'));ic={k:re.sub(r'style="overflow:hidden;[^"]*"','style="overflow:hidden"',v) for k,v in ic.items() if k in('call','live','dpr','onset','wrap','sched','seq','people','loc','clear','needs','budget')}
T=os.environ.get('TFILM','../travel-look/film-orchard.js')
# the Travel plan: the same film data and the same plans.js that Travel's own mock uses, kept in its own scope
trv='const TRV=(()=>{'+open(T).read()+open('../travel-look/plans.js').read()+open('travel.js').read()+'})();\n'
h=open('shell.html').read().replace('%%HEAD%%',re.search(r"FILM=\{head:'([^']+)'",film).group(1)).replace('%%BASE%%',open('base.css').read()).replace('%%CSS%%',open('cs.css').read()+open('../travel-look/plans.css').read()).replace('%%JS%%','{\n'+film+trv+''.join(open(f).read() for f in ['app.js','events.js'])+'\n}').replace('%%ICONS%%',json.dumps(ic).replace('</','<\\/')).replace('%%MARK%%','data:image/png;base64,'+base64.b64encode(open('../../grove-mark.png','rb').read()).decode())
open(os.path.join(os.environ.get('OUT','.'),'index.html'),'w').write(h);print(len(h))
