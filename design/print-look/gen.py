# ext.json = every live print of the sample, read in the cloud harness (design/harness/prn.mjs + prn2.mjs + ext.mjs); this turns it into the mock's pages
import json,re,sys
R=json.load(open(sys.argv[1]));P=[]
SM=lambda w:w if w.lower() in('to',) else w
def T(s):return re.sub(r"(^|[\s/(·-])([a-z])",lambda m:m[1]+m[2].upper(),s)
D='Mon, Dec 21, 2026'
def tb(cols,w,rows,**k):return dict(k,t=1,c=cols,w=w,r=rows)
def H(s):return {'h':s}
def bad(s):return '!'+s if re.search(r'^Not |^Sent|^Planned|^To Do|^Release Not|Not Signed',T(s)) else s
def add(g,id,n,line,blocks,date=D,info='',ori='p',**k):P.append(dict(k,g=g,id=id,n=n,line=line,date=date,info=info,o=ori,b=blocks))
def secs(x,start=1):
    out=[];h=None
    for b in x[start:]:
        if isinstance(b,str):h=b
        else:out.append((h,b['t']));h=None
    return out
N='Production & Set Needs'
b=[]
for h,t in secs(R['needs']):
    if h.startswith('Goes'):b+=[H('Goes Back After Today'),tb(['Item','Return By','Who'],[50,22,28],[[f'*{r[0]}',{'Dec 24':'Thu, Dec 24','Dec 23':'Wed, Dec 23'}.get(r[1].replace('Return by ',''),''),r[2]] for r in t])];continue
    b.append(('G',h,t))
rows=[]
for x in [x for x in b if isinstance(x,tuple)]:
    rows.append({'g':x[1]});rows+=[['[]','*'+r[1],r[2],r[3].replace('Sc ',''),r[4]] for r in x[2]]
add(N,'set-needs','Set Needs','Set Needs · Day 4 of 5',[tb(['','Item','Qty','Scenes','Who'],[5,45,8,14,28],rows,rt=[2])]+[x for x in b if not isinstance(x,tuple)],info='Farmhouse · Scenes 6, 14')
t=R['todo'][2]['t'][1:]
def when(s):return 'Mon, Dec 21' if s=='Today' else {'Dec 19':'Sat, Dec 19','Dec 22':'Tue, Dec 22','Dec 23':'Wed, Dec 23','Dec 24':'Thu, Dec 24','Dec 25':'Fri, Dec 25','Dec 26':'Sat, Dec 26'}[s]
rows=[];who={}
for r in t:who.setdefault(r[3] or 'No Owner',[]).append(r)
for k in sorted(who,key=lambda k:(k!='No Owner',-len(who[k]))):
    rows.append({'g':k});rows+=[['[]',('!' if r[0]=='Dec 19' else '')+when(r[0]),'*'+r[1].replace('school','School'),r[2]] for r in who[k]]
add(N,'to-do','To Do','To Do · By Person',[tb(['','When','Do','Where'],[5,17,46,32],rows)],info='!1 Overdue| · 3 Today · 12 Still To Come')
rows=[]
for h,t in secs(R['returns'],2):
    rows.append({'g':re.sub(r'[▸\d]','',h).replace('and','And')});
    for r in t[1:]:rows.append(['[]','*'+re.sub(r'(COI|KEEPING 1)$','',r[0])+(' · Keeping 1' if 'KEEPING' in r[0] else ''),r[1],when(r[2]),r[3],r[5]])
add(N,'returns','Returns','Returns · Still Out',[tb(['','Item','From','Return By','Who Returns','Refund'],[5,30,25,14,15,11],rows,rt=[5])],info='11 Still Out · $150.39 Refunds To Come')
rows=[]
for r in R['contact'][1]['t'][1:]:
    if len(r)==1:rows.append({'g':T(r[0].lower()).replace('And ','And ')})
    else:
        nm=r[1].split();rows.append(['*'+re.sub(r'(\d · )(\w+)',lambda m:m[1]+m[2].title(),r[0]),r[1],r[2],(nm[0]+'@example.com').lower()])
add('People','contact-list','Contact List','Contact List',[tb(['Role','Name','Cell','Email'],[29,25,20,26],rows)])
rows=[]
for h,t in secs(R['clearlog']):
    rows.append({'g':h});rows+=[['*'+r[0],r[1],T(r[2]).replace(' Of ',' Of '),bad(T(r[3])),T(re.sub(r'\[PUBLISHER\] · ','',r[4]))] for r in t[1:]]
C='Clearances & Rights'
add(C,'clearances','Clearances','Clearances',[tb(['Item','Where','Plan','Status','Rights Holder · Covers'],[31,20,15,11,23],rows)],info='8 Cleared · !3 Open|')
x=R['chain'];s=secs(x,2)
add(C,'chain-of-title','Chain Of Title','Chain Of Title',[tb(['Link','Paper','Status'],[24,28,48],[['*'+T(r[0]),T(r[1]),('!' if re.search('sent|planned|to do',r[2]) else '')+T(r[2])] for r in s[0][1][1:]]),H('Open'),tb(['Link','Paper','What Is Missing'],[16,38,46],[['*'+T(r[0]),r[1],'!'+T(re.sub(r'Sent \w+, (\w+ \d+), 2026',r'Sent \1',r[2]))] for r in s[1][1]])],info='Owner: Max Reyes · Cleared For: All Media · !10 Open|')
rows=[];last=''
for r in R['idx'][1]['t'][1:]:
    if r[0]!=last:last=r[0];rows.append({'g':T(last)})
    rows.append(['*'+r[1],T(re.sub(r'^\[.*\]$','',r[2])),bad(T(r[3])),r[4]])
add(C,'document-index','Document Index','Document Index',[tb(['Paper','Who · What','Status','Where It Lives'],[34,36,13,17],rows)])
sc=[('1','Orchard · Rows',5,'Opens the film: what June left','The unpicked rows','Farm hands reshot without cast'),('3','Farmhouse · Kitchen',5,'The buyer calls; June won’t sign','The envelope on the table',''),('5','Farm Stand',3,'Marisol runs it like her own','The prices, learned','Cut to two setups'),('7','Orchard · Barn',5,'Father and daughter say it','The last light on the barn','Second evening, Day 5'),('10','Farmhouse · Kitchen',4,'She tells him she isn’t signing','Two mugs',''),('13','Orchard · Hilltop',4,'She has decided','Sunrise over the trees','A blue-hour version'),('14','Farmhouse · Porch',5,'The ledger changes hands','Walt’s hands on the ledger','')]
add('Producer Hat','producers-brief','Producer’s Brief','Producer’s Brief · Scenes',[tb(['Scene','Weight','Why It Matters','Must Land','Plan B'],[24,9,27,22,18],[['*'+a+' · '+b_,str(w),y,m,p] for a,b_,w,y,m,p in sc],rt=[1])])
t=R['post-cal'][1]['t'][1:];rows=[];last=''
for r in t:
    if r[1]!=last:last=r[1];rows.append({'g':last})
    rows.append(['*'+T(r[0]).replace("Director'S","Director’s"),r[2],r[3],r[4],r[5]])
Q='Post Schedule'
add(Q,'post-calendar','Post Calendar','Post Calendar',[tb(['Step','Who','Working Days','Starts','Ends'],[34,20,14,16,16],rows,rt=[2])],info='Wrap Tue, Dec 22 · Final Screening Thu, May 20 · 24 Working Days To Spare',ori='l')
s=secs(R['post-turn']);ck=lambda v:'[x]' if '☑' in v else '[]'
add(Q,'turnover-sheet','Turnover Sheet','Turnover Sheet',[H('Project Specs'),tb(['Spec','Value'],[45,55],[['*'+T(r[0]),r[1]] for r in s[0][1][1:]]),H('The Editor Receives'),tb(['','What','From','Sent'],[5,37,40,18],[[ck(r[0]),'*'+T(' · '.join(r[1].split(' · ')[:-2]) if r[1].endswith('every day') else ' · '.join(r[1].split(' · ')[:-1])),(r[1].split(' · ')[-2] if r[1].endswith('every day') else r[1].split(' · ')[-1]),'Thu, Dec 24' if '☑' in r[0] else ''] for r in s[1][1][1:]]),H('Drives'),tb(['Drive','Who Has It','Where','Last Checked'],[31,23,26,20],[['*'+r[0],r[1],T(r[2]),r[3]] for r in s[2][1][1:]]),H('Cards'),tb(['Card','Day','Drive A · Master','Drive B · Backup'],[31,23,26,20],[['*'+r[0],r[1],ck(r[2]),ck(r[3])] for r in s[3][1][1:]])],info='2 Copies Of The Footage')
add(Q,'adr-list','ADR List','ADR List',[tb(['Actor','Lines','Availability','Who Records','Session'],[18,30,18,16,18],[['*Tess Albright','Sc 5 · two lines under the wind','Weekdays After 5 PM','Omar Haddad','Wed, Mar 10 · 6:00 PM']])])
add(Q,'vfx-shots','VFX Shots','VFX Shots',[tb(['Shot','What','Who','Status','Due'],[10,42,18,12,18],[['*6A','Remove the parked car at frame left','','!To Do','Tue, Mar 9']])])
W='Wrap';G={'Deadline':'Deadlines','Signature':'Signatures','Return':'Returns','Money':'Money','Bought item':'Bought Items','DPR':'DPRs','On-set paperwork':'On-Set Paperwork','Loss & damage':'Loss & Damage','Incident':'Incidents'}
rows=[];last=''
for r in R['wrap-close'][1]['t'][1:]:
    if r[0]!=last:last=r[0];rows.append({'g':G[last]})
    d=r[2];m=re.match(r'^([A-Z ]{3,}) · (.*)',d);d=(m[1].title()+' · '+m[2]) if m else T(d).replace('MARISOL','Marisol').replace('CUSTOMERS','Customers')
    rows.append(['[]','*'+(T(r[1]) if r[0] in('Deadline','Signature') else r[1].replace('School','School')),d])
add(W,'close-out','Close-Out','Close-Out',[tb(['','Item','What Is Left'],[5,53,42],rows)],info='Close By Tue, Jan 5, 2027')
add(W,'wrap-cast-list','Cast List','Cast List',[tb(['Name','Role','Union','Days Worked','First Day','Last Day'],[19,13,23,17,14,14],[['*'+r[0],r[1].title(),r[2],r[3] if r[3]!='0' else 'None',{'Dec 18':'Fri, Dec 18','Dec 19':'Sat, Dec 19'}.get(r[4],''),{'Dec 20':'Sun, Dec 20','Dec 19':'Sat, Dec 19'}.get(r[5],'')] for r in R['wrap-cast'][1]['t'][1:]])],info='SAG-AFTRA Student Film Agreement')
b=[]
for h,t in secs(R['wrap-time']):b+=[H(h),tb(['Name','Role','HMU','Report','On Set','Meal In','Meal Out','Wrap','Leave'],[18,10,10,10,10,11,11,10,10],[['*'+r[0],r[1].title()]+['_'+v if v else '' for v in r[2:]] for r in t[1:]],sm=1)]
add(W,'time-record','Time Record','Time Record',b,info='From The DPRs · Italic Times Are Planned, Not Recorded')
S='Schedule'
rows=[]
for h,t in secs(R['sch-els'],2):
    rows.append({'g':T(h)});rows+=[[r[0],'*'+r[1].replace("'s","’s"),r[2],r[3],r[4]] for r in t[1:]]
add(S,'elements-list','Elements List','Elements List',[tb(['ID','Element','Qty','Scenes','Shoot Days'],[8,48,8,18,18],rows,rt=[2])])
add(S,'cast-list','Cast List','Cast List',[tb(['ID','Character','Actor','Shoot Days','Work','Hold'],[8,24,28,20,10,10],[[r[0],'*'+r[1].title()]+r[2:] for r in R['sch-cast'][2]['t'][1:]],rt=[4,5])])
Z='Shot List Sequencer'
rows=[]
for r in R['seq'][2]['t'][1:]:
    if len(r)==3:rows.append({'k':T(r[0].lower()),'x':[r[1],r[2]]});continue
    a=r[9].split(' / ');rows.append([r[0],'~'+r[1]+' · '+r[2],'*'+r[3],r[4],r[5],r[6],'#'+r[7],r[8],'|'.join([a[0]]+[re.sub(r'(\d-)(\w+)',lambda m:m[1]+m[2].title(),a[1])]+a[2:]),r[10],r[11]])
add(Z,'shotlist-sequence','Shotlist Sequence','Shotlist Sequence · Day 4 of 5 · Shooting Order',[tb(['#','Slugline','Shot','Type','Lens','Rig','Light','Mvmt.','Action On Screen','Start','Dur. (hh:mm)'],[3,15,6,9,7,8.5,6,8.5,23,8.5,7.5],rows,sq=1)],info='Crew Call 7:00 AM · 8 Shots · Day Ends 3:58 PM · 1 Turnaround · 1 Rig Change')
t=R['seq-tot'][1]['t']
add(Z,'scene-totals','Scene Totals','Scene Totals',[tb(['Scene','Slugline','Shots','Light IDs','First Lighting','Tweaks','Turnarounds','Frames','Inserts','Rig Changes','Sequenced','Estimate','Difference','Shot On'],[6,19,6,6,7.5,6.5,8.5,6.5,6,7,8.5,7,8,6],[(['*'+r[0]]+r[1:14]) if r[0]!='Total' else ['*Total','']+['*'+v for v in r[1:12]]+[''] for r in t[1:]],rt=list(range(2,13)),sm=1)],info='Times In Hours And Minutes (hh:mm)',ori='l')
K='Casting & Scouting'
add(K,'self-tapes','Self-Tapes List','Self-Tapes · Due Sat, Nov 21',[tb(['Actor','Role','Sides','Tape In','Notes'],[28,16,14,12,30],[['*Camila Rojas','Marisol','Sc 5','Yes',''],['*Nora Whitfield','June','Sc 3, 10','Yes',''],['*Frank Doyle','Walt','Sc 3','Yes','']])],date='Sat, Nov 21, 2026',th=1)
add(K,'sign-in','Sign-In Sheet','Audition Sign-In · Callbacks',[tb(['Name','Role','Time In','Time Out','Union · Agent','Email','Mobile'],[20,12,10,10,16,18,14],[['']*7 for _ in range(22)],bl=1)],date='Tue, Dec 1, 2026',th=1)
F=[('Dog next door barks at dusk','Farmhouse','Sound','',''),('Sink windows face the road: headlights at night','Farmhouse','Light & Weather','',''),('Porch circuit shares with the well pump','Farmhouse','Power','',''),('Route 94 is audible from the lower rows','Orchard','Sound','',''),('Barn has one 20 A circuit','Orchard','Power','',''),('Stand’s own sign is in every wide','Farm Stand','Look & Story','',''),('Customers park across the road: cones and a PA on Day 5','Farm Stand','Production','Ivy Chen','Tue, Dec 22')]
add(K,'fix-list','Fix List','Fix List',[tb(['','To Do','Location','From','Owner','By'],[5,40,14,17,12,12],[['[]','*'+a,b_,c,d,e] for a,b_,c,d,e in F])],th=1)
# keep the menu's groups together, tools in stage order
order=[S,Z,'Producer Hat','People',K,C,N,W,Q];P.sort(key=lambda p:order.index(p['g']))
open('data.js','w').write('const PR='+json.dumps(P,ensure_ascii=False,separators=(',',':'))+';\n');print(len(P),[p['id'] for p in P])
