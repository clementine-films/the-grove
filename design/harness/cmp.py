import json,re
a=json.load(open('cold/pages.json'));b=json.load(open('cnew/pages.json'));bad=0
n=lambda s:re.sub(r'\d+:\d\d(:\d\d)? [AP]M','T',s)
for k in sorted(set(a)|set(b)):
    x,y=a.get(k),b.get(k)
    if x is None or y is None or len(x)!=len(y):print('COUNT',k,x and len(x),y and len(y));bad+=1;continue
    d=[i+1 for i,(p,q) in enumerate(zip(x,y)) if n(p)!=n(q)]
    if d:print('TEXT',k,'pages',d[:6]);bad+=1
print(len(a),'prints compared,',bad,'differ')
