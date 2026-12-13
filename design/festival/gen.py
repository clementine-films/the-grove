# Festival Plan mock (Dec 13): python3 design/festival/gen.py  ->  design/festival/mock.html
# Chrome + css from the Delivery mock. Sample film: Orchard Hours (12:48, picture lock Apr 9, 2027).
# Spec: HANDOFF Dec 8 (8:10 PM) + proposal doc PqxwG9v3dohfbXnmqaMAv2 (all approved Dec 12, 7:41–7:47 PM)
# + Dec 13 ask: a system for how thin / unposted fields are shown and updated on each account.
# Festival facts shown come from data/festival-rules-2027.json (starter sheets); sample dates are illustrative.
import json,re
d=open('design/delivery/mock.html').read()
css0=d[d.index('<style>')+7:d.index('</style>')]
FR=json.load(open('data/festival-rules-2027.json'))['festivals']
BY={f['id']:f for f in FR}
def e(t):return str(t).replace('&','&amp;').replace('<','&lt;')
def fold(t,cnt,body,open_=True,extra='',cls=''):
    return f'<details class="cl-g {cls}"{" open" if open_ else ""}><summary><span class="car">›</span><b>{t}</b><span class="cnt">{cnt}</span>{extra}</summary>{body}</details>'
TABS=['Plan','Festivals','Submissions','Screenings']
def APP(pg,stage='dist'):
    stg=('<span>Development ✓</span><span>Pre-Production ✓</span><span>Physical Production ✓</span><span class="on">● Post-Production</span><span class="on">● Distribution</span>')
    side=''.join(f'<a class="{"on" if t==pg else ""}">{t}</a>' for t in TABS)
    return f'''<div class="app"><div class="top"><span class="mk"><i></i>The Grove</span><span class="crumb">Sample · Orchard Hours<span>/</span>Festival Plan</span><span class="r"><button>Script Desk</button><button>Shot Plot</button><button>Settings</button></span></div>
<div class="stg">{stg}</div>
<div class="tools"><span>Post Schedule</span><span>Credits</span><span>Rights &amp; Chain of Title</span><span>Delivery Checklist</span><span class="on">Festival Plan</span><span>Budget &amp; Books</span><span>Production Timeline</span></div>
<div class="body"><div class="side"><h4>Festival Plan</h4>{side}<h4>Share</h4><a class="{"on" if pg=="Print" else ""}">Print</a></div><div class="main"><div class="cl">'''
def LIB():
    return '''<div class="app"><div class="top"><span class="mk"><i></i>The Grove</span><span class="crumb">Home<span>/</span>Rules &amp; Requirements</span><span class="r"><button>Settings</button></span></div>
<div class="tools"><span>Productions</span><span>Production Slate</span><span>People &amp; Vendors</span><span>Rate Library</span><span class="on">Rules &amp; Requirements</span></div>
<div class="body"><div class="side"><h4>Rules &amp; Requirements</h4><a>Unions</a><a>Permits</a><a>Schools</a><a class="on">Festivals</a><a>Awards</a></div><div class="main"><div class="cl">'''
END='</div></div></div></div>'
def top(h1,btns=''):return f'<div class="cl-top"><h1>{h1}</h1><div class="sp">{btns}</div></div>'
# field states (the thin-field system)
SS={'ok':'<span class="fs ok">✓ Checked</span>','read':'<span class="fs rdx">Read</span>','ref':'<span class="fs ref">Last year’s</span>',
    'np':'<span class="fs np">Not posted</span>','fee':'<span class="fs np">Fee hidden</span>','unc':'<span class="fs unc">Unconfirmed</span>'}
FIT={'strong':'<span class="fit s">Strong fit</span>','poss':'<span class="fit p">Possible</span>','str':'<span class="fit t">Stretch</span>','no':'<span class="fit n">Not eligible</span>'}
STATE={'open':'<span class="st o">Open</span>','risk':'<span class="st r">At risk</span>','closed':'<span class="st c">Closed</span>','cant':'<span class="st q">Can’t check</span>'}

# ---------- 1 Plan · timeline
MO=['May','Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar']  # May 2027 – Mar 2028
def x(m,dd=1):return (MO.index(m)+(dd-1)/30)/len(MO)*100
# target: name, section, round, category, deadline(m,d), notif, fest(start,end), state, why
T=[('Sundance','Short Film Program','A','Elite',('Aug',28),('Dec',4),(('Jan',20),('Jan',30)),'open','',True),
   ('Clermont-Ferrand','International','A','Shorts festival',('Oct',1),('Dec',10),(('Jan',28),('Feb',5)),'cant','Fee and premiere rule not posted',False),
   ('HollyShorts','Live Action','B','Shorts festival',('Jun',1),('Jul',13),(('Aug',12),('Aug',21)),'risk','Its acceptance spends the L.A. premiere AFI asks for',True),
   ('Urbanworld','Shorts','B','Special focus',('Jul',17),('Aug',20),(('Sep',22),('Sep',26)),'risk','Plays Manhattan before Hamptons, which wants a New York premiere',True),
   ('Hamptons','Narrative Short','B','Second tier',('May',14),('Aug',10),(('Oct',7),('Oct',11)),'open','',True),
   ('Savannah','Student Competition','B','Student',('Aug',1),('Sep',15),(('Oct',23),('Oct',30)),'open','',False),
   ('Student Academy Awards','Narrative','A','Student',('Apr',26),('Jul',15),(('Sep',14),('Sep',14)),'closed','Window ended Apr 26 · picture lock was Apr 9 but grading date is May 20',False)]
ROUND={'A':'ra','B':'rb','C':'rc'}
def lane(t,ghost=None):
    n,sec,rd,cat,dl,nt,fs,st,why,ref=t
    a,b=fs
    out=f'<div class="tl-r"><div class="tl-n"><span class="rd {ROUND[rd]}">{rd}</span><b>{n}</b><span class="tl-s">{sec}</span>{STATE[st]}</div><div class="tl-g">'
    if dl[0] in MO: out+=f'<span class="tl-dl{" ref" if ref else ""}" style="left:{x(*dl):.1f}%" title="Deadline"></span>'
    if nt[0] in MO: out+=f'<span class="tl-nt" style="left:{x(*nt):.1f}%" title="Notification"></span>'
    out+=f'<span class="tl-f{" ref" if ref else ""} {st}" style="left:{x(*a):.1f}%;width:{max(1.2,x(*b)-x(*a)):.1f}%"></span>'
    if ghost: out+=f'<span class="tl-f gh" style="left:{x(*ghost[0]):.1f}%;width:{max(1.2,x(*ghost[1])-x(*ghost[0])):.1f}%"></span>'
    out+='</div></div>'
    if why: out+=f'<div class="tl-why">{e(why)}</div>'
    return out
def axis(marks):
    m=''.join(f'<span style="left:{i/len(MO)*100:.2f}%">{mo}{" ’28" if mo=="Jan" else ""}</span>' for i,mo in enumerate(MO))
    k=''.join(f'<span class="tl-mk {c}" style="left:{x(*p):.1f}%"><b>{l}</b></span>' for l,p,c in marks)
    return f'<div class="tl-ax"><div class="tl-n"></div><div class="tl-g">{m}{k}</div></div>'
MARKS=[('Lock Apr 9',('May',1),'lk'),('Goes online Mar 1',('Mar',1),'on')]
GOAL='''<div class="fp-goal"><label><span>Goal</span><select class="rt-sel"><option>Awards</option><option>Calling card</option><option>Sales</option><option>Audience</option><option>CV</option></select></label>
<label><span>Plan</span><select class="rt-sel"><option>Plan 1 · Awards first</option><option>Plan 2 · New York first</option><option>+ New plan</option></select></label>
<div class="fp-kpi"><b>7</b><span>targets of 20</span></div><div class="fp-kpi"><b>$310</b><span>fees · 3 not posted</span><em>Cap $600 · Allow 7200-04</em></div><div class="fp-kpi"><b>Mar 1</b><span>goes online</span></div></div>'''
LEG='<div class="tl-leg"><span><i class="lg dl"></i>Deadline</span><span><i class="lg nt"></i>Notification</span><span><i class="lg f"></i>Festival</span><span><i class="lg rf"></i>Last year’s dates (this year’s not posted)</span><span><span class="rd ra">A</span><span class="rd rb">B</span><span class="rd rc">C</span> Rounds</span></div>'
WIF='<div class="fp-wif"><b>What if</b><select class="rt-sel"><option>Lock date</option><option>Runtime</option><option>A showing</option><option>Online date</option><option>Order</option><option>Add / drop a target</option></select><input type="date" value="2027-04-09"></div>'
TL='<div class="tl">'+axis(MARKS)+''.join(lane(t) for t in T)+'</div>'
S1=APP('Plan')+top('Plan','<span class="cl-seg"><button class="on">Timeline</button><button>Compare</button><button>Map</button></span>')+GOAL+WIF+LEG+TL+\
   fold('Awards routes','1 running','<table class="cl-t"><tbody><tr><td><b>Student Academy Awards</b><div class="rt-d">Closed for this film · grading date after the window</div></td><td>—</td></tr><tr><td><b>Academy Awards · Live Action Short</b><div class="rt-d">Opens with a qualifying win · Sundance, Clermont-Ferrand, HollyShorts, Urbanworld, Hamptons qualify (99th list)</div></td><td><span class="fs np">100th list not out</span></td></tr></tbody></table>',open_=False)+END

# ---------- 2 What-if: lock moves to Jun 15
T2=[list(t) for t in T]
S2b=''
chg={'Hamptons':('closed','Deadline May 14 is before the new lock · next year: Oct 2028'),'HollyShorts':('closed','Deadline Jun 1 is before the new lock'),'Urbanworld':('open','')}
lanes=''
for t in T:
    n=t[0]
    if n in chg:
        nt=list(t);nt[7],nt[8]=chg[n];lanes+=lane(tuple(nt),ghost=t[6] if n!='Urbanworld' else None).replace('class="tl-r"','class="tl-r chg"',1)
    else: lanes+=lane(t)
WIF2='<div class="fp-wif on"><b>What if</b><select class="rt-sel"><option>Lock date</option></select><input type="date" value="2027-06-15"><span class="fp-dlt">7 targets → 5 open · fees $310 → $215 · Post Schedule ready-by Jun 15 → Jul 1</span><button class="cl-btn o">Keep</button><button class="cl-btn">Discard</button></div>'
S2=APP('Plan')+top('Plan','<span class="cl-seg"><button class="on">Timeline</button><button>Compare</button><button>Map</button></span>')+GOAL+WIF2+LEG+'<div class="tl">'+axis([('Lock Jun 15',('Jun',15),'lk'),('Goes online Mar 1',('Mar',1),'on')])+lanes+'</div>'+END

# ---------- 3 Compare
CMPR=[('Targets','7','6'),('Fees','$310 + 3 not posted','$265 + 2 not posted'),('Months waiting (worst case)','9','6'),('Closed by the online date','None','None'),('Premieres spent','World at Sundance (if in)','New York at Urbanworld'),('Award routes','5 qualifying festivals','3 qualifying festivals'),('Best case','Sundance in Jan → Clermont-Ferrand','Urbanworld in Sep → Hamptons'),('Worst case','All A no in Dec → online Mar 1','All no by Sep → online Mar 1')]
S3=APP('Plan')+top('Plan','<span class="cl-seg"><button>Timeline</button><button class="on">Compare</button><button>Map</button></span>')+\
  '<table class="cl-t fp-cmp"><thead><tr><th></th><th>Plan 1 · Awards first</th><th>Plan 2 · New York first</th><th><a class="cl-a">+ Plan</a></th></tr></thead><tbody>'+\
  ''.join(f'<tr><td><b>{a}</b></td><td>{e(b)}</td><td>{e(c)}</td><td></td></tr>' for a,b,c in CMPR)+'</tbody></table>'+END

# ---------- 4 Map
PINS=[('Sundance','Boulder',30,38),('HollyShorts','Los Angeles',14,52),('Urbanworld','New York',80,33),('Hamptons','East Hampton',84,31),('Savannah','Savannah',74,58),('Clermont-Ferrand','Clermont-Ferrand',46,22)]
MAP='<div class="fp-map"><div class="fp-us">United States</div><div class="fp-eu">France</div>'+''.join(f'<span class="pin" style="left:{l}%;top:{t}%"><i></i><b>{n}</b><em>{c}</em></span>' for n,c,l,t in PINS)+'</div>'
S4=APP('Plan')+top('Plan','<span class="cl-seg"><button>Timeline</button><button>Compare</button><button class="on">Map</button></span>')+MAP+END

# ---------- 5 Festivals (this film's targets)
FT=[('Sundance','Short Film Program','Elite','poss','','open','Aug 28 · last year’s','$70','A'),
    ('Clermont-Ferrand','International','Shorts festival','poss','Premiere rule not posted','cant','Oct 1 · last year’s','Not posted','A'),
    ('HollyShorts','Live Action','Shorts festival','strong','','risk','Jun 1','Fee hidden','B'),
    ('Urbanworld','Shorts','Special focus','strong','','risk','Jul 17 · last year’s','Fee hidden','B'),
    ('Hamptons','Narrative Short','Second tier','strong','','open','May 14 · last year’s','Fee hidden','B'),
    ('Savannah','Student Competition','Student','strong','','open','Aug 1','$45','B'),
    ('BFI London','Shorts','Elite','no','Open call is for UK and Ireland films','closed','—','—','')]
def frow(n,s,c,fit,fw,st,dl,fee,rd):
    return f'<tr class="cr-r"><td class="cr-e{" bad" if st in ("risk","cant") else ""}"></td><td>{f"<span class=\"rd {ROUND[rd]}\">{rd}</span>" if rd else ""}<b>{n}</b><div class="rt-d">{s}</div></td><td>{c}</td><td>{FIT[fit]}{f"<div class=rt-d>{e(fw)}</div>" if fw else ""}</td><td>{STATE[st]}</td><td>{dl}</td><td>{fee}</td></tr>'
MIX='<div class="fp-mix">'+''.join(f'<span><b>{n}</b>{c}</span>' for c,n in [('Elite',2),('Shorts festivals',2),('Second tier',1),('Special focus',1),('Student',1),('Regional',0)])+'</div>'
S5=APP('Festivals')+top('Festivals','<button class="cl-btn o">+ Target</button>')+'<div class="rt-cf"><span class="rt-cfl">This film</span><b>12:48 · Live action · Student film · Completed May 20, 2027</b><span class="rt-op">No public screenings yet</span></div>'+MIX+\
  '<table class="cl-t"><colgroup><col style="width:8px"><col style="width:24%"><col style="width:13%"><col style="width:20%"><col style="width:110px"><col><col style="width:110px"></colgroup><thead><tr><th></th><th>Festival · section</th><th>Category</th><th>Suggested fit</th><th>State</th><th>Next deadline</th><th>Fee</th></tr></thead><tbody>'+\
  ''.join(frow(*r) for r in FT)+'</tbody></table>'+END

# ---------- 6 One festival sheet (Urbanworld), with field states
U=BY['urbanworld-film-festival']
HL=[('Festival dates','Sep 22–26, 2026','ref','urbanworld.org'),('Next deadline','Jul 17, 2026 (extended)','ref','filmfreeway.com/Urbanworld'),('Fee','—','fee',''),
    ('Runtime cap','40 minutes or less including credits','ok','filmfreeway.com/Urbanworld'),('Premiere','—','np',''),('Online','—','np',''),('Oscar','Qualifies · Live Action Short (99th list)','read','oscars.org')]
def hl(a,v,s,src):
    return f'<div class="fp-hl {s}"><span>{a}</span><b>{e(v)}</b>{SS[s]}{f"<a class=cl-a>{src}</a>" if src else "<em>When the 2027 call opens</em>"}</div>'
RR=[(r['kind'],r['value'],'ref' if r.get('snapshot') else ('ok' if r['kind']=='runtime' else 'read'),r['src'].split('//')[-1][:34]) for r in U['rows']]
def rrow(k,v,s,src):
    return f'<tr class="cr-r"><td class="cr-e"></td><td><span class="rt-k">{e(k)}</span></td><td>{e(v)}</td><td>{SS[s]}</td><td><a class="cl-a">{e(src)}</a><div class="rt-d">Read Dec 13, 2026</div></td><td><input type="checkbox" {"checked" if s=="ok" else ""}></td></tr>'
WHY='<div class="g2 rt-g">'+''.join(f'<label><span>{a}</span><input value="{e(b)}"></label>' for a,b in [('Prestige',''),('Buyers attending',''),('Press attending',''),('Prizes and type',''),('Perks',''),('Selection numbers','')])+'</div>'
S6=LIB()+top('Urbanworld Film Festival','<button class="cl-btn">Re-read source</button><button class="cl-btn o">Copy to 2027</button>')+\
  '<div class="fp-meta"><span class="rt-k">Special focus</span><span>New York · same city as NYFF, Tribeca, NewFest, AAIFF</span><span>Sections: Shorts · Young Creators</span><span class="fp-own">Starter sheet from The Grove · 2026 cycle</span></div>'+\
  '<div class="fp-hls">'+''.join(hl(*h) for h in HL)+'</div>'+\
  fold('Rules','6 · 1 checked','<table class="cl-t"><colgroup><col style="width:8px"><col style="width:130px"><col><col style="width:110px"><col style="width:200px"><col style="width:40px"></colgroup><thead><tr><th></th><th>Kind</th><th>Rule</th><th>State</th><th>Source</th><th>✓</th></tr></thead><tbody>'+''.join(rrow(*r) for r in RR)+
       '<tr class="cr-r np"><td class="cr-e"></td><td><span class="rt-k">premiere</span></td><td>—</td><td>'+SS['np']+'</td><td colspan="2"><em>When the 2027 call opens</em></td></tr>'+
       '<tr class="cr-r np"><td class="cr-e"></td><td><span class="rt-k">online</span></td><td>—</td><td>'+SS['np']+'</td><td colspan="2"><em>When the 2027 call opens</em></td></tr>'+
       '<tr><td></td><td colspan="5"><input class="cl-add" placeholder="+ Rule"></td></tr></tbody></table>')+\
  fold('Unconfirmed','1','<div class="dl-ck">'+''.join(f'<div>{e(n)}</div>' for n in U.get('notes',[]))+'<div class="rt-d">Never used for warnings or fit. Move to Rules once read on the festival’s own pages.</div></div>',open_=False)+\
  fold('Why go','',WHY,open_=False)+\
  fold('Your contacts','1','<div class="dl-ck">Dana Ruiz · Shorts Programmer · met at NYU panel, Feb 2027</div>',open_=False)+\
  fold('Your history','—','<div class="dl-ck">Nothing yet</div>',open_=False)+END

# ---------- 7 Library with "Needs" view
CATS=[('Elite',9),('Shorts festivals',9),('Second tier',22),('Special focus',13),('Student',7),('Regional',17)]
NEEDS=[('Update from The Grove','4','HollyShorts · Clermont-Ferrand · Sundance · Tribeca'),('Needs your check','52 rules','Read on the festival’s site, not yet ticked by you'),('Last year’s','26 rules','This year’s call not posted · flagged since Jan 1'),('Not posted','11 fees · 140 rules','Shown as “Not posted” wherever they’re used'),('Dormant','2','BAMcinemaFest · Outfest Los Angeles')]
LROWS=[('HollyShorts','Shorts festivals','Los Angeles','upd','Fees now posted'),('Urbanworld','Special focus','New York','ref','2 last year’s · 3 not posted'),('Hamptons','Second tier','East Hampton','ref','Fee hidden'),
       ('Tribeca','Second tier','New York','read','6 rules to check'),('Savannah','Student','Savannah','ok','All checked'),('Outfest Los Angeles','Special focus','Los Angeles','dorm','Paused for 2026'),('Palm Springs International','Second tier','Palm Springs','go','Shorts go to Palm Springs ShortFest')]
LS={'upd':'<span class="fs upd">Update</span>','ref':SS['ref'],'read':SS['read'],'ok':SS['ok'],'dorm':'<span class="fs dorm">Dormant</span>','go':'<span class="fs go">No shorts</span>'}
S7=LIB()+top('Festivals','<input class="cl-add fp-q" placeholder="Search festivals, cities, sections"><button class="cl-btn o">+ Festival</button>')+\
  '<div class="fp-need">'+''.join(f'<div class="fp-nc{" on" if i==0 else ""}"><b>{a}</b><span class="n">{b}</span><span>{c}</span></div>' for i,(a,b,c) in enumerate(NEEDS))+'</div>'+\
  '<table class="cl-t"><colgroup><col style="width:8px"><col style="width:26%"><col style="width:16%"><col style="width:14%"><col style="width:120px"><col></colgroup><thead><tr><th></th><th>Festival</th><th>Category</th><th>City</th><th>Sheet</th><th></th></tr></thead><tbody>'+\
  ''.join(f'<tr class="cr-r{" dorm" if s in ("dorm","go") else ""}"><td class="cr-e"></td><td><b>{n}</b></td><td>{c}</td><td>{ci}</td><td>{LS[s]}</td><td>{e(w)}</td></tr>' for n,c,ci,s,w in LROWS)+'</tbody></table>'+\
  '<div class="rt-d" style="margin-top:8px">'+' · '.join(f'{c} {n}' for c,n in CATS)+' · 77 starter sheets</div>'+END

# ---------- 8 Update from The Grove (Accept · Deny · Ignore · Review)
UPD=[('deadline','2027: early Jan 29 · regular Apr 2 · late May 7 · extended Jun 1 (fees not read)','2027: early Jan 29 $45 · regular Apr 2 $55 · late May 7 $65 · extended Jun 1 $75','new'),
     ('runtime','Under 40 minutes','Under 40 minutes','same'),('premiere','—','At least Los Angeles premiere','new')]
S8=LIB()+top('Festivals')+'<div class="fp-upd"><div class="fp-uh"><b>HollyShorts · update from The Grove</b><span>Read on hollyshorts.com and its FilmFreeway listing, Mar 3, 2027</span></div>'+\
  '<table class="cl-t"><colgroup><col style="width:130px"><col><col><col style="width:90px"></colgroup><thead><tr><th>Kind</th><th>On your sheet</th><th>The Grove now has</th><th></th></tr></thead><tbody>'+\
  ''.join(f'<tr><td><span class="rt-k">{k}</span></td><td>{e(a)}</td><td class="{"fp-new" if s=="new" else ""}">{e(b)}</td><td>{"<span class='fs rdx'>New</span>" if s=="new" else "Same"}</td></tr>' for k,a,b,s in UPD)+\
  '<tr><td><span class="rt-k">other</span></td><td>Your note: “Programmer Dana R. said rough cuts OK if marked” <span class="fs ok">✓ Checked</span></td><td>—</td><td>Kept</td></tr></tbody></table>'+\
  '<div class="fp-ua"><button class="cl-btn o">Accept</button><button class="cl-btn">Deny</button><button class="cl-btn">Ignore</button><button class="cl-btn">Review source</button></div></div>'+END

# ---------- 9 Submissions
SUB=[('Jul 2, 2027','Urbanworld · Shorts','Entry','Final v3','Fee hidden at entry → $40 typed','FilmFreeway','Submitted','—'),
     ('Jul 9, 2027','Savannah · Student','Entry','Final v3','$45 · student','Festival site','Submitted','—'),
     ('Aug 20, 2027','Sundance · Short Film Program','Entry','Final v3','$70','FilmFreeway','Planned','—'),
     ('Aug 22, 2027','Indy Shorts','Invitation','Final v3','Waived','Email','Accepted','Recommended by Dana Ruiz')]
S9=APP('Submissions')+top('Submissions','<button class="cl-btn">Copy screening history</button><button class="cl-btn o">+ Entry</button>')+\
  '<div class="rt-cf"><span class="rt-cfl">Point person</span><b>Arsh Sekhon</b><span class="rt-op">Screener: Vimeo · Final v3 · password with Arsh, Max</span></div>'+\
  '<table class="cl-t"><thead><tr><th>Date</th><th>Festival · section</th><th>Kind</th><th>Cut</th><th>Fee</th><th>Platform</th><th>Status</th><th>Notes</th></tr></thead><tbody>'+\
  ''.join('<tr class="cr-r">'+''.join(f'<td>{e(c)}</td>' for c in r)+'</tr>' for r in SUB)+'</tbody></table>'+END

# ---------- 10 Screenings
SCR=[('Apr 30, 2027','NYU Final Screening','School','Invite-only','—'),('Sep 24, 2027','Urbanworld','Festival','Public','New York Premiere'),('Nov 3, 2027','Indy Shorts','Festival','Public','Indiana Premiere'),('Mar 1, 2028','Vimeo','Online','Public','Planned')]
PS='<div class="fp-prem">'+''.join(f'<span class="{c}">{l}</span>' for l,c in [('World','free'),('International','free'),('North American','free'),('U.S.','free'),('New York','used'),('City','used')])+'</div>'
S10=APP('Screenings')+top('Screenings','<button class="cl-btn o">+ Screening</button>')+'<div class="rt-cf"><span class="rt-cfl">Premiere status</span>'+PS+'</div>'+\
  '<table class="cl-t"><thead><tr><th>Date</th><th>Where</th><th>Kind</th><th>Public / invite-only</th><th>Label</th></tr></thead><tbody>'+''.join('<tr class="cr-r">'+''.join(f'<td>{e(c)}</td>' for c in r)+'</tr>' for r in SCR)+'</tbody></table>'+\
  fold('Awards &amp; laurels','1','<div class="dl-ck">Urbanworld · Best Short (jury) · $500 → Budget &amp; Books · <label class="cr-ck"><input type="checkbox" checked> Use laurel</label></div>')+\
  fold('Press log','2','<table class="cl-t"><tbody><tr><td><b>Short of the Week</b></td><td>“A quiet, exacting debut”</td><td>Sep 30, 2027</td><td><label class="cr-ck"><input type="checkbox" checked> Cleared to use</label></td></tr><tr><td><b>Indy Star</b></td><td>Program note</td><td>Oct 28, 2027</td><td><label class="cr-ck"><input type="checkbox"> Cleared to use</label></td></tr></tbody></table>',open_=False)+\
  fold('Attending','Urbanworld','<div class="g2 rt-g">'+''.join(f'<label><span>{a}</span><input value="{e(b)}"></label>' for a,b in [('Who goes','Max, Arsh, Tess'),('Festival covers','2 passes'),('Slot','Fri, Sep 24 · 7:30 PM · AMC 34th St'),('Clashes','Opening party 8:00 PM'),('Invite list','4 from People › Industry'),('Marketing Allow','$150 · $62 logged')])+'</div>',open_=False)+END

# ---------- 11 Print
PRN=[('Plan on one page','Timeline, rounds, fees and the online date','PDF'),('Rule sheet beside the film','One festival’s sheet next to this film’s facts, with each field’s state','PDF'),('Submissions log','Entries with fees, cut and result','PDF'),('Compare','Plans side by side','PDF'),('Screening plan','Slot, invite list, talking points, Q&A prep','PDF'),('Stickers','Title, festival, premiere label, date, 12-hour time, venue','PDF')]
S11=APP('Print')+top('Print')+'<table class="cl-t rt-pr"><tbody>'+''.join(f'<tr><td><b>{a}</b><div class="rt-d">{b}</div></td><td class="rt-fb"><button class="cl-btn">{c}</button></td></tr>' for a,b,c in PRN)+'</tbody></table>'+\
  '''<div class="rt-paper"><div class="rp-h"><b>Urbanworld Film Festival · Shorts</b><span>Beside Orchard Hours · printed Jul 1, 2027</span></div><table class="rp-t"><thead><tr><th>Rule</th><th>Festival</th><th>Orchard Hours</th><th>State</th></tr></thead><tbody>'''+\
  ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td><td class="{"rp-bad" if "Not" in dd else ""}">{dd}</td></tr>' for a,b,c,dd in [('Runtime','40 min or less incl. credits','12:48','Checked'),('Completion','After Jan 1, 2025','May 20, 2027','Last year’s'),('Premiere','—','No public screenings','Not posted'),('Online','—','Online Mar 1, 2028','Not posted'),('Fee','—','—','Not posted')])+\
  '</tbody></table><div class="rp-f">ORCHARD_HOURS_Rule Sheet_Urbanworld_2027-07-01.pdf</div></div>'+END

# ---------- 12 Pre-Production light plan
S12=APP('Plan').replace('<span class="on">● Post-Production</span><span class="on">● Distribution</span>','<span>Post-Production</span><span>Distribution</span>').replace('Physical Production ✓','<b>● Pre-Production</b>').replace('<span>Pre-Production ✓</span>','')+top('Plan · early')+\
  '<div class="g2 rt-g"><label><span>Goal</span><select class="rt-sel"><option>Awards</option></select></label><label><span>Runtime target</span><input value="Under 15 minutes"></label><label><span>Student film</span><input value="Yes · NYU · grading May 2027"></label><label><span>Ready by</span><input value="Apr 9, 2027"></label></div>'+\
  fold('First targets','3','<table class="cl-t"><tbody>'+''.join(f'<tr class="cr-r"><td class="cr-e"></td><td><b>{a}</b></td><td>{b}</td><td>{FIT[c]}</td></tr>' for a,b,c in [('Student Academy Awards','Window ends Apr 26 · last year’s','strong'),('Sundance','Runtime under 50 · no premiere needed','poss'),('Urbanworld','40 min or less','strong')])+'</tbody></table>')+END

# ---------- 13 Phone
PH=''.join(f'<div class="ph-r{" bad" if s in ("risk","cant") else ""}"><div><div class="ph-ro">{n}</div><div class="ph-n">{dl}</div></div><span style="margin-left:auto">{STATE[s]}</span></div>' for n,s,dl in [('Sundance','open','Aug 28 · last year’s'),('Clermont-Ferrand','cant','Premiere rule not posted'),('HollyShorts','risk','Spends L.A. premiere'),('Urbanworld','risk','Before Hamptons'),('Hamptons','open','May 14 · last year’s')])
S13=f'<div class="ph"><div class="top"><span class="mk"><i></i>The Grove</span></div><div class="ph-tabs"><span class="on">Plan</span><span>Festivals</span><span>Submissions</span><span>Screenings</span></div><div class="cl" style="padding:14px"><div class="fp-kpi ph-k"><b>$310</b><span>fees · 3 not posted</span></div>{PH}</div></div>'

Q={}
Q['f1']='''<div class="q"><b>1 · Plan · Timeline.</b> Opens here. One lane per target with its round, deadline, notification and festival dates, and a state: <b>Open</b>, <b>At risk</b> (with the reason under the lane), <b>Closed</b>, or <b>Can’t check</b>. Can’t check means a rule the target needs isn’t posted yet, so The Grove won’t call it safe. Dashed marks are last year’s dates, shown when this year’s aren’t posted. Fees add up from posted fees and count the rest as “not posted” instead of treating them as $0. Goal, plan, count against your target, and the fee cap from a Budget &amp; Books Allow sit on top.
<ol><li>Are the four states clear, or should Can’t check be folded into At risk?</li><li>Should rounds show as the A / B / C badge on each lane (as here), or as grouped bands?</li></ol></div>'''
Q['f2']='''<div class="q"><b>2 · What-if.</b> Change one thing (here, the lock moves to Jun 15). Changed lanes are outlined, the old festival bar stays as a ghost, and the line on top sums it up: targets open, fees, and the date Post Schedule would get. A closed target offers its next year. Nothing saves until you press Keep. Nothing to answer unless something looks wrong.</div>'''
Q['f3']='''<div class="q"><b>3 · Compare.</b> Plans side by side in columns, ordered by the goal. Best and worst case are written out from notification dates. Nothing to answer unless something looks wrong.</div>'''
Q['f4']='''<div class="q"><b>4 · Map.</b> Where the film plays. It’s a drawn sketch with pins, not a working map, like the travel map.
<ol><li>Keep Map as a third view, or drop it?</li></ol></div>'''
Q['f5']='''<div class="q"><b>5 · Festivals (this film).</b> Your targets, read from the shared rule sheets, with the mix by Category on top. <b>Suggested fit</b> is one mark per section from checkable facts only. When a fact it needs isn’t posted, the mark can’t go above <b>Possible</b> and says which fact is missing (Clermont-Ferrand). Your own rating replaces it.
<ol><li>Is “can’t go above Possible while a fact is missing” the right rule, or should the mark be blank until it’s posted?</li></ol></div>'''
Q['f6']='''<div class="q"><b>6 · A rule sheet, and how thin fields show up.</b> This is the core of the system you asked for. Every field shows one state, in words, never as an empty box:
<b>✓ Checked</b> (you ticked it against the source) · <b>Read</b> (read on the festival’s own pages, with link and date, not yet ticked by you) · <b>Last year’s</b> (this year’s call isn’t out, so last cycle’s value shows, flagged) · <b>Not posted</b> / <b>Fee hidden</b> (nothing published; it says when to look: “When the 2027 call opens”) · <b>Unconfirmed</b> (third-party only, folded away and never used for warnings or fit).
Warnings and fit only use Checked, Read and Last year’s, never an empty or unconfirmed field. Durable rules (runtime, premiere, online, one entry) carry across years with their read date. Dated ones (deadlines, fees, festival dates) turn to Last year’s on Jan 1. That’s the existing past-year warning, applied per field.
<ol><li>Are these five states the right set and wording?</li><li>Should Read rows count as usable before you tick them (as here, since they came from the festival’s own pages), or only Checked?</li></ol></div>'''
Q['f7']='''<div class="q"><b>7 · Rules &amp; Requirements › Festivals (your account).</b> Every user starts with the 77 starter sheets, like the union rules. The cards on top are the to-do list for keeping sheets current: <b>Update from The Grove</b>, <b>Needs your check</b>, <b>Last year’s</b>, <b>Not posted</b>, <b>Dormant</b>. Each card filters the list. Dormant sheets (BAMcinemaFest, Outfest L.A.) and no-shorts sheets (Palm Springs International points to ShortFest) stay in the library but never appear in suggestions or + Target.
<ol><li>Should Needs your check list every unticked rule (52 here), or only rules on festivals you target?</li></ol></div>'''
Q['f8']='''<div class="q"><b>8 · Update from The Grove.</b> When The Grove’s own yearly research fills a gap (HollyShorts’ fees, here), each user gets it as an incoming card, like Schedule changes in the Sequencer: <b>Accept · Deny · Ignore · Review source</b>. It never overwrites a row you ticked or a rule you typed. Your own rows always stay. Accepting brings the rows in as <b>Read</b>, not Checked, so your tick still means you looked.
<ol><li>Is Accept-as-Read right, or should accepting also count as your check?</li><li>Who runs the yearly research that feeds these updates? I’m assuming you as the Clementine Films owner, done in a session like tonight’s.</li></ol></div>'''
Q['f9']='''<div class="q"><b>9 · Submissions.</b> Entries and invitations, with recommended-by linked to People › Industry, the cut, the fee (typed when it was hidden on the sheet), platform, status and a copy-ready screening history. The point person and the screener’s password holders are on top. No nudges. Nothing to answer unless something looks wrong.</div>'''
Q['f10']='''<div class="q"><b>10 · Screenings.</b> The log works out premiere status: used levels are filled, open ones are outlined. The premiere label per festival is worked out from that. Awards (cash prizes go to Budget &amp; Books), the press log with Cleared to use, and the attending log are folded underneath. Nothing to answer unless something looks wrong.</div>'''
Q['f11']='''<div class="q"><b>11 · Print.</b> The rule sheet prints beside the film with each field’s state, so a “Not posted” rule can’t be mistaken for a pass. Nothing to answer unless something looks wrong.</div>'''
Q['f12']='''<div class="q"><b>12 · Pre-Production · early plan.</b> The light version from the Dec 12 decision: goal, runtime target, student switch, ready-by, and first targets with their fit. It becomes the full Plan in Post-Production and Distribution.
<ol><li>Is this enough for Pre-Production, or should the timeline show here too?</li></ol></div>'''
Q['f13']='''<div class="q"><b>13 · Phone.</b> Tabs become segments, and the plan is a list of targets with their state and the reason. Nothing to answer unless something looks wrong.</div>'''
SC=[('f1','1 · Plan',S1),('f2','2 · What-if',S2),('f3','3 · Compare',S3),('f4','4 · Map',S4),('f5','5 · Festivals',S5),('f6','6 · Rule sheet',S6),('f7','7 · Library',S7),('f8','8 · Update',S8),('f9','9 · Submissions',S9),('f10','10 · Screenings',S10),('f11','11 · Print',S11),('f12','12 · Early plan',S12),('f13','13 · Phone',S13)]

css=css0+'''
.fs{display:inline-block;font:900 10.5px Lato,sans-serif;letter-spacing:.04em;text-transform:uppercase;padding:2px 7px;border:1.5px solid #111;white-space:nowrap;background:#fff;color:#111}
.fs.ok{background:#1f7a3a;border-color:#1f7a3a;color:#fff}.fs.rdx{background:#fde7c8}.fs.ref{border-style:dashed;border-color:#bd5103;color:#8a3a00}
.fs.np{border-style:dotted;color:#111}.fs.unc{background:#111;color:#fff}.fs.upd{background:#bd5103;border-color:#bd5103;color:#fff}.fs.dorm,.fs.go{border-style:dashed}
.fit{display:inline-block;font:900 11px Lato,sans-serif;padding:3px 8px;border:1.5px solid #111}.fit.s{background:#d3ecd2;color:#12501a;border-color:#12501a}.fit.p{background:#fbe7a1;color:#5a4200;border-color:#5a4200}.fit.t{background:#fff}.fit.n{background:#f8d9dc;color:#8a0010;border-color:#8a0010}
.st{display:inline-block;font:900 10.5px Lato,sans-serif;text-transform:uppercase;letter-spacing:.04em;padding:2px 7px;white-space:nowrap}.st.o{background:#d3ecd2;color:#12501a}.st.r{background:#fbe7a1;color:#5a4200}.st.c{background:#f8d9dc;color:#8a0010}.st.q{background:#fff;border:1.5px dotted #111}
.rd{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;font:900 11px Lato,sans-serif;margin-right:6px;border:1.5px solid #111}.rd.ra{background:#111;color:#fff}.rd.rb{background:#bd5103;border-color:#bd5103;color:#fff}.rd.rc{background:#fff}
.fp-goal{display:flex;gap:14px;align-items:stretch;flex-wrap:wrap;margin-bottom:10px}.fp-goal label{display:flex;flex-direction:column;gap:3px;font-size:12px;font-weight:900}
.fp-kpi{border:1.5px solid #111;background:#fff;padding:6px 12px;display:flex;flex-direction:column;min-width:110px}.fp-kpi b{font:600 24px "EB Garamond",serif;line-height:1}.fp-kpi span{font-size:12px}.fp-kpi em{font-style:normal;font-size:11.5px;font-weight:700;color:#bd5103}
.fp-wif{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border:1.5px dashed #111;padding:8px 12px;margin-bottom:10px;background:#fff;font-size:13px}.fp-wif.on{border:2px solid #bd5103;background:#fff6ea}.fp-wif input{font:inherit;border:1.5px solid #c9c0b0;padding:3px 6px}.fp-dlt{font-weight:900}
.tl-leg{display:flex;gap:16px;flex-wrap:wrap;font-size:12px;margin:4px 0 8px;align-items:center}.lg{display:inline-block;width:10px;height:10px;margin-right:5px;vertical-align:-1px}.lg.dl{background:#b3261e;transform:rotate(45deg);width:8px;height:8px}.lg.nt{background:#111;border-radius:50%}.lg.f{background:#bd5103;width:18px}.lg.rf{border:1.5px dashed #bd5103;width:18px}
.tl{border:1.5px solid #111;background:#fff}.tl-r,.tl-ax{display:grid;grid-template-columns:330px 1fr;border-top:1px solid #e3dccf;min-height:38px}.tl-ax{border-top:0;border-bottom:1.5px solid #111;min-height:30px}
.tl-n{display:flex;align-items:center;gap:6px;padding:6px 10px;font-size:13px;flex-wrap:wrap}.tl-n b{font-weight:900}.tl-s{font-size:12px}.tl-n .st{margin-left:auto}
.tl-g{position:relative;border-left:1.5px solid #111;background:repeating-linear-gradient(90deg,transparent 0,transparent calc(100%/11 - 1px),#efe9de calc(100%/11 - 1px),#efe9de calc(100%/11))}
.tl-ax .tl-g span{position:absolute;top:8px;font:900 11px Lato,sans-serif;padding-left:4px}
.tl-mk{top:0!important;height:100%;border-left:2px solid #111}.tl-mk b{position:absolute;top:-1px;left:3px;font:900 10.5px Lato,sans-serif;background:#111;color:#fff;padding:1px 5px;white-space:nowrap}.tl-mk.on{border-color:#bd5103}.tl-mk.on b{left:auto;right:3px}.tl-mk.on b{background:#bd5103}
.tl-dl{position:absolute;top:13px;width:10px;height:10px;background:#b3261e;transform:rotate(45deg);margin-left:-5px}.tl-dl.ref{background:#fff;border:1.5px dashed #b3261e}
.tl-nt{position:absolute;top:14px;width:9px;height:9px;border-radius:50%;background:#111;margin-left:-4px}
.tl-f{position:absolute;top:10px;height:16px;background:#bd5103}.tl-f.ref{background:repeating-linear-gradient(45deg,#fff 0 4px,#f4c79d 4px 8px);border:1.5px dashed #bd5103}.tl-f.closed{opacity:.35}.tl-f.gh{background:transparent;border:1.5px dashed #111;opacity:.7}
.tl-why{padding:0 10px 6px 340px;font-size:12px;font-weight:700;color:#8a3a00;border-top:0}
.tl-r.chg{outline:2px solid #bd5103;outline-offset:-2px;background:#fff6ea}
.fp-cmp td{padding:8px 10px;font-size:13px}.fp-cmp th{font:600 18px "EB Garamond",serif;text-align:left}
.fp-map{position:relative;height:420px;border:1.5px solid #111;background:#fbf7ef}.fp-us{position:absolute;left:6%;top:18%;width:62%;height:56%;border:2px solid #111;border-radius:40% 30% 35% 45%;font:600 20px "EB Garamond",serif;padding:14px}.fp-eu{position:absolute;left:40%;top:8%;width:14%;height:26%;border:2px dashed #111;border-radius:30%;font:600 16px "EB Garamond",serif;padding:8px}
.pin{position:absolute;display:flex;flex-direction:column;font-size:12px;transform:translate(-6px,-6px)}.pin i{width:12px;height:12px;background:#bd5103;border:2px solid #111;border-radius:50%}.pin b{font-weight:900}.pin em{font-style:normal}
.fp-mix{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.fp-mix span{border:1.5px solid #111;background:#fff;padding:4px 10px;font-size:12.5px}.fp-mix b{font:600 18px "EB Garamond",serif;margin-right:6px}
.fp-meta{display:flex;gap:12px;flex-wrap:wrap;align-items:center;font-size:13px;margin-bottom:10px}.fp-own{font-weight:900;color:#bd5103}
.fp-hls{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;margin-bottom:12px}
.fp-hl{border:1.5px solid #111;background:#fff;padding:8px 10px;display:flex;flex-direction:column;gap:4px;font-size:12.5px}.fp-hl>span{font-weight:900;font-size:11px;text-transform:uppercase;letter-spacing:.06em}.fp-hl b{font:600 17px "EB Garamond",serif}.fp-hl em{font-style:normal;font-weight:700;font-size:12px}
.fp-hl.ref{border-style:dashed;border-color:#bd5103}.fp-hl.np,.fp-hl.fee{border-style:dotted}.fp-hl .fs{align-self:flex-start}
tr.np td{font-style:italic}.cl-t td a.cl-a{word-break:break-all}
.fp-need{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:12px}.fp-nc{border:1.5px solid #111;background:#fff;padding:8px 10px;display:flex;flex-direction:column;gap:2px;font-size:12px;cursor:pointer}.fp-nc b{font-size:13px;font-weight:900}.fp-nc .n{font:600 22px "EB Garamond",serif}.fp-nc.on{border-color:#bd5103;box-shadow:4px 4px 0 #bd5103}
tr.dorm td{font-style:italic}.fp-q{min-width:280px;border:1.5px solid #c9c0b0!important;background:#fff;padding:6px 8px;font-style:normal}.cl-top .sp{display:flex;gap:8px;align-items:center}
.fp-upd{border:2px solid #bd5103;background:#fff}.fp-uh{padding:10px 14px;display:flex;flex-direction:column;gap:2px;border-bottom:1.5px solid #111}.fp-uh b{font:600 20px "EB Garamond",serif}.fp-uh span{font-size:12.5px}.fp-new{font-weight:900;background:#fff6ea}.fp-ua{display:flex;gap:8px;padding:10px 14px}
.fp-prem{display:flex;gap:6px;flex-wrap:wrap}.fp-prem span{font:900 11px Lato,sans-serif;padding:3px 8px;border:1.5px solid #111}.fp-prem .used{background:#111;color:#fff}
.ph-k{margin-bottom:8px}
@media(max-width:900px){.tl-r,.tl-ax{grid-template-columns:150px 1fr}.tl-why{padding-left:10px}.fp-need{grid-template-columns:1fr 1fr}}
'''
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Grove · Festival Plan mock</title>
<meta name="claude:search" content="A clickable mock-up of a Festival Plan tool for a film production site: a festival-run timeline with what-if, compare and map views, target festivals with suggested fit, shared festival rule sheets with field states for unposted rules, an account library with updates, submissions, screenings, print, an early plan and phone. Thirteen screens with design questions above each.">
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Lato:wght@400;700;900&display=swap" rel="stylesheet">
<style>{css}</style></head><body>
<div class="mnav"><b>Festival Plan · mock</b>{''.join(f'<a href="#{k}">{t}</a>' for k,t,_ in SC)}</div>
{''.join(f'<section class="scr" id="{k}">{Q[k]}{h}</section>' for k,t,h in SC)}
<script>
const go=()=>{{const id=(location.hash||'#f1').slice(1);document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));document.querySelectorAll('.mnav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+id));scrollTo(0,0)}};
addEventListener('hashchange',go);go();
</script></body></html>'''
open('design/festival/mock.html','w').write(html)
print('ok',len(html))
