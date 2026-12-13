# b10 (Dec 13): structural fixes after the 77/77 report. python3 design/festival-rules/fix-b10.py
# - status per festival: active | dormant | no-shorts (with `goTo`)
# - rows read from a past cycle get snapshot:'reference'
# - sections derived from rows when a sheet listed none
# - gaps[]: every headline field with no row, and every fee not shown, with a state the site can show
# - oscar.recheck: every mark waits on the Academy's 100th list
import json,os,re
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../data/festival-rules-2027.json')
doc=json.load(open(P)); F=doc['festivals']
STATUS={'bamcinemafest':('dormant','No 2025 or 2026 edition found'),
        'outfest-los-angeles':('dormant','Paused for 2026; OutfestNEXT ran instead')}
GOTO={'palm-springs-international-film-festival':'palm-springs-shortfest'}
HEAD=['deadline','runtime','premiere','online','completion','student','prior festivals','screener format','exhibition format','qualifies for']
REF=re.compile(r'\breference\b|2026 rules|\(2026 cycle\)|2026 cycle:|^reference',re.I)
MONEY=re.compile(r'[$€£]|CHF|\bfree\b|no (submission |entry )?fees?|fees? waived',re.I)
for f in F:
    i=f['id']
    if i in STATUS: f['status'],f['statusNote']=STATUS[i]
    elif i in GOTO: f['status'],f['goTo']='no-shorts',GOTO[i]
    else: f['status']='active'
    for r in f.get('rows') or []:
        if REF.search(str(r['value'])): r['snapshot']='reference'
        else: r.pop('snapshot',None)
    if not f.get('sections'):
        names=[]
        for r in f.get('rows') or []:
            s=r.get('section')
            if s and s not in ('All','Shorts') and s not in names: names.append(s)
        if names: f['sections']=[{'name':n,'notes':''} for n in names]
    have={r['kind'] for r in f.get('rows') or []}
    gaps=[]
    if f['status']=='active':
        for k in HEAD:
            if k=='student' and f.get('category')!='student' and k not in have: continue  # student rows only expected where students are the point
            if k not in have: gaps.append({'kind':k,'state':'not-read'})
        dl=[r for r in f.get('rows') or [] if r['kind']=='deadline']
        if dl and not any(MONEY.search(str(r['value'])) for r in dl):
            gaps.append({'kind':'fee','state':'hidden-while-closed'})
        elif any('partial' in str(r['value']).lower() for r in dl):
            gaps.append({'kind':'fee','state':'partial'})
    f['gaps']=gaps
    o=f.get('oscar') or {}
    o['recheck']='100th list'; f['oscar']=o
doc['about']=(doc.get('about','').split(' STATES:')[0]+
 ' STATES: a row is a rule read on the festival\'s own pages (src + read date), unverified until the user ticks it;'
 ' snapshot:"reference" = read from the last cycle because the next isn\'t posted; gaps[] = headline fields with no row'
 ' (not-read: not on the festival\'s pages when read; hidden-while-closed / partial: fees); third-party claims live in notes'
 ' as "Unconfirmed" and never drive warnings or fit; status dormant / no-shorts keeps a sheet out of suggestions.')
json.dump(doc,open(P,'w'),indent=1,ensure_ascii=False)
from collections import Counter
print(Counter(f['status'] for f in F), sum(len(f['gaps']) for f in F),'gaps',
      sum(1 for f in F for r in f['rows'] if r.get('snapshot')),'reference rows',
      [f['id'] for f in F if any(g['kind']=='fee' for g in f['gaps'])])
