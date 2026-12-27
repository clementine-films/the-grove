# python3 build.py [film.js data.js] [out.html] : Orchard Hours by default; a private film's data and page stay outside the repo
import sys,os,base64
a=[os.path.abspath(p) for p in sys.argv[1:]];os.chdir(os.path.dirname(os.path.abspath(__file__)))
r=lambda f:open(f,encoding='utf8').read();H='../hub-look/'
film,data=(a[0],a[1]) if len(a)>1 else (H+'film-orchard.js','data-orchard.js')
core=r(H+'core.js');x=core.replace("T0='2026-12-15',NAME","NAME");assert x!=core
x=x.replace('const FRESH=','let FRESH=')
ev=r(H+'events.js');y=ev[:ev.rindex('draw({top:1,today:1});')]
js=r(film)+r(data)+'let T0=POST.today;\n'+x+''.join(r(H+f) for f in('pages.js','timeline.js','panels.js'))+y+'\n{'+''.join(r(f) for f in('pcore.js','road.js','pages.js','spine.js','music.js','fest.js','pevents.js'))+'}\n'
h=r(H+'shell.html').replace('Hub, Stage Pages and Timeline Mock','Post Schedule, The Road to Screen and The Spine Mock')
import re
h=re.sub(r'<meta name="claude:search"[^>]*>','<meta name="claude:search" content="An interactive mock of a film post-production tool: a post calendar with festival deadlines, steps, footage hand-off, cuts with notes on the runtime, a spine view of the cut, pickups, ADR, VFX shots and a music cue sheet.">',h)
h=h.replace('%%BASE%%',r(H+'base.css')).replace('%%CSS%%',r(H+'hub.css')+r('post.css')).replace('%%JS%%',js).replace('%%ICONS%%',r('../../grove-icons.js').replace('</script','<\\/script')).replace('%%MARK%%','data:image/png;base64,'+base64.b64encode(open('../../grove-mark.png','rb').read()).decode())
open(a[2] if len(a)>2 else 'index.html','w',encoding='utf8').write(h);print(len(h))
