# python3 build.py [film.js] [out.html] : Orchard Hours by default; a private film's data and page stay outside the repo
import sys,os,base64
a=[os.path.abspath(p) for p in sys.argv[1:]];os.chdir(os.path.dirname(os.path.abspath(__file__)))
r=lambda f:open(f).read()
h=r('shell.html').replace('%%BASE%%',r('base.css')).replace('%%CSS%%',r('hub.css')).replace('%%JS%%',r(a[0] if a else 'film-orchard.js')+''.join(r(f) for f in('core.js','pages.js','timeline.js','panels.js','events.js'))).replace('%%ICONS%%',r('../../grove-icons.js').replace('</script','<\\/script')).replace('%%MARK%%','data:image/png;base64,'+base64.b64encode(open('../../grove-mark.png','rb').read()).decode())
open(a[1] if len(a)>1 else 'index.html','w').write(h);print(len(h))
