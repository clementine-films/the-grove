# FILM=<another film file> OUT=<folder> builds the same mock with another film; without them this writes the repo's copy, which is Orchard Hours.
# The prints are the live site's own drawing (grove-house.js), so what the mock prints is what the approved prints look like.
import json,re,base64,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ic=json.load(open('../approved-look/icons.json'));ic={k:re.sub(r'style="overflow:hidden;[^"]*"','style="overflow:hidden"',v) for k,v in ic.items() if k in('call','live','dpr','onset','wrap','sched','seq','people','loc','clear','needs')}
film=open(os.environ.get('FILM','film-orchard.js')).read()
js=(film+''.join(open(f).read() for f in ['core.js','pages.js','panel.js','events.js'])).replace('%%ICONS%%',json.dumps(ic).replace('</','<\\/'))
house=open('stubs.js').read()+open('../../grove-house.js').read()
h=open('shell.html').read().replace('%%HEAD%%',json.loads('"'+re.search(r'"head":"([^"]+)"',film).group(1)+'"')).replace('%%BASE%%',open('base.css').read()).replace('%%CSS%%',open('nd.css').read()).replace('%%HOUSE%%',house.replace('</script','<\\/script')).replace('%%JS%%','{\n'+js+'\n}').replace('%%MARK%%','data:image/png;base64,'+base64.b64encode(open('../../grove-mark.png','rb').read()).decode())
open(os.path.join(os.environ.get('OUT','.'),'index.html'),'w').write(h);print(len(h))
