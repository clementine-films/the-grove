import base64,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
h=open('shell.html').read().replace('%%CSS%%',open('print.css').read()).replace('%%JS%%','{\n'+open('util.js').read()+open('data.js').read()+open('docs.js').read()+open('app.js').read()+'}').replace('%%MARK%%','data:image/png;base64,'+base64.b64encode(open('../../grove-mark.png','rb').read()).decode())
open('index.html','w').write(h);print(len(h))
