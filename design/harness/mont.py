import sys,subprocess,glob,os
from PIL import Image
d=sys.argv[1];names=sys.argv[3:];ims=[]
for n in names:
    for f in glob.glob(f'{d}/_{n}-*.png'):os.remove(f)
    subprocess.run(['pdftoppm','-r','62','-l',os.environ.get('L','2'),'-png',f'{d}/{n}.pdf',f'{d}/_{n}'])
    ims+=[Image.open(f).convert('RGB') for f in sorted(glob.glob(f'{d}/_{n}-*.png'))]
rows=[];r=[];w=0
for i in ims:
    if r and w+i.width>1700:rows.append(r);r=[];w=0
    r.append(i);w+=i.width+8
rows.append(r);H=sum(max(i.height for i in r)+8 for r in rows);im=Image.new('RGB',(1708,H),(110,110,110));y=4
for r in rows:
    x=4
    for i in r:im.paste(i,(x,y));x+=i.width+8
    y+=max(i.height for i in r)+8
im.save(sys.argv[2])
