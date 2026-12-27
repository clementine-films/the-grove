# One film's data for the mock, from the harness dump (dataout.mjs). python3 film.py dump.json extra.json out.js
import json,sys,re
from datetime import date
d=json.load(open(sys.argv[1]));x=json.load(open(sys.argv[2]));r=d['rec']
S={s['k']:s['s'] for s in r['scenes'] if not s['s'].get('cut')}
SC=r['SC']['cell'];B=r['board']['BOARD'];cards=[c.split('|') for c in d['cards']]
def strip(k,pt):
    s=S[k];c=SC.get(f"{s['ie']}|{s['dn']}",{})
    return dict(k=k+(' pt %s'%pt if pt else ''),ie=s['ie'],set=s['set'],dn=s['dn'],e8=s['e8'],bg=c.get('bg','#fff'))
days=[];used=set()
for i,c in enumerate(cards):
    n=str(i+1);L=[]
    for q in B.get(n,[]):
        if q['t']=='STRIP' and str(q['sc']) in S:
            L.append(strip(str(q['sc']),None if ' pt ' in str(q['sc']) else q.get('pt')));used.add(str(q['sc']))
    g=lambda a:c[c.index(a)+1] if a in c else ''
    days.append(dict(n=i+1,dt=c[1],call=g('Crew Call'),wrap=g('Est. Wrap'),loc=g('Location'),st=L))
un=[strip(k,None) for k in S if k not in used]
cast=[(c['s'].get('ch'),c['s'].get('actor',''),len({re.sub(r' pt .*','',k) for k,s in S.items() if str(c['k']) in map(str,s.get('cast',[]))})) for c in r['cast']]
cast.sort(key=lambda c:-c[2])
from collections import Counter,defaultdict
lo=defaultdict(lambda:[0,0]);tags=defaultdict(set)
for s in S.values():
    if s.get('loc'): lo[s['loc']][0]+=1;lo[s['loc']][1]+=s['e8']
    for c,v in (s.get('d') or {}).items():
        for w in str(v).split(','):
            if w.strip(): tags[c].add(w.strip().lower())
grp=lambda z:'Dawn' if re.search('DAWN|SUNRISE',z) else 'Sunset' if re.search('SUNSET|MAGIC|DUSK',z) else 'Night' if re.search('NIGHT|EVENING',z) else 'Day'
lt=Counter(grp(s['dn']) for s in S.values());ie=Counter('INT' if s['ie']=='INT' else 'EXT' for s in S.values())
tl=[];seen=set()
for t in d['tl']:
    if not t.get('d'): continue
    k=(t['name'].lower(),t['d'])
    if k in seen: continue
    seen.add(k);tl.append({a:t.get(a) for a in('id','name','d','d2','stage','imp','firm','own','done','ro','src','win')})
out=dict(x,scenes=len({re.sub(r' pt .*','',k) for k in S}),pages=sum(s['e8'] for s in S.values()),days=days,un=un,cast=cast,locs=sorted([(k,*v) for k,v in lo.items()],key=lambda a:-a[1]),tags=sorted([(k,len(v),sorted(v)[:3]) for k,v in tags.items()],key=lambda a:-a[1]),light=lt,ie=ie,tl=tl)
open(sys.argv[3],'w').write('const FILM='+json.dumps(out,ensure_ascii=False)+';\n')
print(len(S),out['pages']/8,[t[:2] for t in out['tags']],out['locs'],out['light'],len(tl))
