# usage: python3 merge.py batchfile.py  -- batch defines D = {id: {...}}; rows as (kind, section, value, src)
import json,sys,runpy
P=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../../data/festival-rules-2027.json')
R='2026-12-13'
doc=json.load(open(P)); by={f['id']:f for f in doc['festivals']}
D=runpy.run_path(sys.argv[1])['D']
for i,u in D.items():
  f=by[i]
  rows=u.pop('rows',[])
  f['rows']=[{'kind':k,'section':s,'value':v,'src':src,'read':R} for k,s,v,src in rows]
  for k,v in u.items(): f[k]=v
  f['researched']=True
json.dump(doc,open(P,'w'),indent=1,ensure_ascii=False)
print('done',sum(f['researched'] for f in doc['festivals']),'/',len(doc['festivals']))
