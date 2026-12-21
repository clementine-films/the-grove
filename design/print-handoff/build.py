import base64,json,re
R=lambda f:open(f).read();b=lambda f:'data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode()
FN=[('Lato','lato-latin-400-normal',400,'normal'),('Lato','lato-latin-700-normal',700,'normal'),('Lato','lato-latin-900-normal',900,'normal'),('EB Garamond','eb-garamond-latin-600-normal',600,'normal'),('EB Garamond','eb-garamond-latin-600-italic',600,'italic')]
ff=''.join("@font-face{font-family:'%s';font-weight:%d;font-style:%s;src:url(data:font/woff2;base64,%s) format('woff2')}"%(n,w,st,base64.b64encode(open('fonts/'+f+'.woff2','rb').read()).decode()) for n,f,w,st in FN)
h=R('shell.html');esc=lambda s:s.replace('</script','<\\/script')
for k,v in {'/*FONTS*/':ff,'/*PAGES*/':R('pages.css'),'/*ENGINE*/':esc(R('engine.js')),'/*PAGESJS*/':esc(R('pages.js')),'/*SPECS*/':R('specs.js'),'/*KEPT*/':json.dumps({'k1':b('k_packet.png'),'k2':b('k_master.png'),'k3':b('k_budget.png')})}.items():
    assert h.count(k)==1,k;h=h.replace(k,v)
open('index.html','w').write('<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+h.replace('</style>\n<header','</style></head><body>\n<header',1)+'</body></html>')
print(len(ff),len(open('index.html').read()))
