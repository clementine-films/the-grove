import json,re,base64,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ic=json.load(open('../approved-look/icons.json'));ic={k:re.sub(r'style="overflow:hidden;[^"]*"','style="overflow:hidden"',v) for k,v in ic.items() if k in('call','live','dpr','onset','wrap','sched','seq','people','loc','clear','needs')}
src=open('../../grove-hat.js').read();fan=re.search(r"const SQFAN='(.*?)';",src,re.S).group(1)
import subprocess
# the sample's script, from the Schedule mock's film file (Sc 10 is split in two there)
scr=json.dumps((lambda s:{**{k:v for k,v in s.items() if k!='102'},'10':s['10']+chr(10)*2+s['102']})(json.loads(subprocess.run(['node','-e',"process.stdout.write(JSON.stringify(require('../schedule-look/film-orchard.js').scripts))"],capture_output=True,text=True,check=True).stdout)),ensure_ascii=False).replace('</','<\\/')
h=open('shell.html').read().replace('%%JS%%','{\n'+open('data.js').read()+open('app.js').read().replace('%%BRIEF%%',open('brief.js').read().replace('%%SCRIPTS%%',scr))+'\n}').replace('%%ICONS%%',json.dumps(ic).replace('</','<\\/')).replace('%%FAN%%',json.dumps(fan).replace('</','<\\/')).replace('%%MARK%%','data:image/png;base64,'+base64.b64encode(open('../../grove-mark.png','rb').read()).decode())
open('index.html','w').write(h);print(len(h))
