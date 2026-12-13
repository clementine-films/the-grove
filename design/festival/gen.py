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
FIT={'none':'<span class="fit z">—</span>','strong':'<span class="fit s">Strong fit</span>','poss':'<span class="fit p">Possible</span>','str':'<span class="fit t">Stretch</span>','no':'<span class="fit n">Not eligible</span>'}
STATE={'open':'<span class="st o">Open</span>','risk':'<span class="st r">At risk</span>','closed':'<span class="st c">Closed</span>','cant':'<span class="st q">Can’t check</span>'}

# ---------- 1 Plan · timeline (grouped by round, each band in deadline order)
MO=['Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar']  # Apr 2027 – Mar 2028
def x(m,dd=1):return (MO.index(m)+(dd-1)/30)/len(MO)*100
# name, section, round, deadline, notification, festival(start,end), state, why, last-year dates?
T=[('Student Academy Awards','Narrative','A',('Apr',26),('Jul',15),(('Sep',14),('Sep',14)),'closed','Window ended Apr 26 · the grading date is May 20',True),
   ('Sundance','Short Film Program','A',('Aug',28),('Dec',4),(('Jan',20),('Jan',30)),'open','',True),
   ('Clermont-Ferrand','International','A',('Oct',1),('Dec',10),(('Jan',28),('Feb',5)),'cant','Premiere rule and fee not posted',False),
   ('Hamptons','Narrative Short','B',('May',14),('Aug',10),(('Oct',7),('Oct',11)),'open','',True),
   ('HollyShorts','Live Action','B',('Jun',1),('Jul',13),(('Aug',12),('Aug',21)),'risk','Its acceptance spends the L.A. premiere AFI asks for',False),
   ('Urbanworld','Shorts','B',('Jul',17),('Aug',20),(('Sep',22),('Sep',26)),'risk','Plays Manhattan before Hamptons, which wants a New York premiere',True),
   ('Savannah','Student Competition','B',('Aug',1),('Sep',15),(('Oct',23),('Oct',30)),'open','',False),
   ('Online · Vimeo','Public','C',None,None,(('Mar',1),('Mar',31)),'open','',False)]
BAND={'A':'Round A · top tier','B':'Round B · entered alongside A','C':'Round C · if A and B pass'}
ROUND={'A':'ra','B':'rb','C':'rc'}
def lane(t,ghost=None,chg=False):
    n,sec,rd,dl,nt,fs,st,why,ref=t
    a,b=fs
    out=f'<div class="tl-r{" chg" if chg else ""}"><div class="tl-n"><b>{n}</b><span class="tl-s">{sec}</span>{STATE[st]}</div><div class="tl-g">'
    out+=f'<span class="tl-f r{rd}{" ref" if ref else ""} {st}" style="left:{x(*a):.1f}%;width:{max(1.4,x(*b)-x(*a)):.1f}%"></span>'
    if ghost: out+=f'<span class="tl-f gh" style="left:{x(*ghost[0]):.1f}%;width:{max(1.4,x(*ghost[1])-x(*ghost[0])):.1f}%"></span>'
    if dl: out+=f'<span class="tl-dl{" ref" if ref else ""}" style="left:{x(*dl):.1f}%"></span>'
    if nt: out+=f'<span class="tl-nt" style="left:{x(*nt):.1f}%"></span>'
    out+='</div></div>'
    if why: out+=f'<div class="tl-why">{e(why)}</div>'
    return out
def lanes(rows,chgs=None):
    o='';chgs=chgs or {}
    for rd in 'ABC':
        rs=[t for t in rows if t[2]==rd]
        if not rs: continue
        o+=f'<div class="tl-band b{rd}"><span class="rd {ROUND[rd]}">{rd}</span>{BAND[rd]}<span class="tl-bc">{len(rs)}</span></div>'
        for t in rs:
            if t[0] in chgs:
                nt=list(t);nt[6],nt[7]=chgs[t[0]][:2];o+=lane(tuple(nt),ghost=chgs[t[0]][2],chg=True)
            else:o+=lane(t)
    return o
def axis(marks):
    m=''.join(f'<span style="left:{i/len(MO)*100:.2f}%">{mo}{" ’28" if mo=="Jan" else ""}</span>' for i,mo in enumerate(MO))
    k=''.join(f'<span class="tl-mk {c}" style="left:{x(*p):.1f}%"><b>{l}</b></span>' for l,p,c in marks)
    return f'<div class="tl-ax"><div class="tl-n"></div><div class="tl-g">{m}{k}</div></div>'
MARKS=[('Lock Apr 9',('Apr',9),'lk'),('Online Mar 1',('Mar',1),'on')]
GOAL='''<div class="fp-goal"><label><span>Goal</span><select class="rt-sel"><option>Awards</option><option>Calling card</option><option>Sales</option><option>Audience</option><option>CV</option></select></label>
<label><span>Plan</span><select class="rt-sel"><option>Plan 1 · Awards first</option><option>Plan 2 · New York first</option><option>+ New plan</option></select></label>
<div class="fp-kpi"><b>7</b><span>festivals of 20</span></div><div class="fp-kpi"><b>$310</b><span>fees · 3 not posted</span><em>Cap $600</em></div><div class="fp-kpi"><b>Mar 1</b><span>goes online</span></div></div>'''
LEG='''<div class="tl-leg"><span><i class="lg dl"></i>Deadline</span><span><i class="lg nt"></i>Notification</span><span><i class="lg fa"></i><i class="lg fb"></i>Festival</span><span><i class="lg rf"></i>Last year’s dates</span></div>'''
WIF='<div class="fp-wif"><b>What if</b><select class="rt-sel"><option>Lock date</option><option>Runtime</option><option>A showing</option><option>Online date</option><option>Order</option><option>Add / drop a target</option></select><input type="date" value="2027-04-09"></div>'
SEG1='<span class="cl-seg"><button class="on">Timeline</button><button>Compare</button><button>Map</button></span>'
S1=APP('Plan')+top('Plan',SEG1)+GOAL+WIF+LEG+'<div class="tl">'+axis(MARKS)+lanes(T)+'</div>'+\
   fold('Awards routes','1 running','<table class="cl-t"><tbody><tr><td><b>Student Academy Awards</b><div class="rt-d">Closed for this film · grading date after the window</div></td><td>—</td></tr><tr><td><b>Academy Awards · Live Action Short</b><div class="rt-d">Opens with a qualifying win · Sundance, Clermont-Ferrand, HollyShorts, Urbanworld, Hamptons qualify (99th list)</div></td><td><span class="fs np">100th list not out</span></td></tr></tbody></table>',open_=False)+END

# ---------- 2 What-if: lock moves to Jun 15
CHG={'Hamptons':('closed','Deadline May 14 is before the new lock · next year: Oct 2028',(('Oct',7),('Oct',11))),
     'HollyShorts':('closed','Deadline Jun 1 is before the new lock',(('Aug',12),('Aug',21)))}
WIF2='<div class="fp-wif on"><b>What if</b><select class="rt-sel"><option>Lock date</option></select><input type="date" value="2027-06-15"><span class="fp-dlt">7 festivals → 5 open · fees $310 → $215 · Post Schedule ready-by Jun 15 → Jul 1</span><button class="cl-btn o">Keep</button><button class="cl-btn">Discard</button></div>'
S2=APP('Plan')+top('Plan',SEG1)+GOAL+WIF2+LEG+'<div class="tl">'+axis([('Lock Jun 15',('Jun',15),'lk'),('Online Mar 1',('Mar',1),'on')])+lanes(T,CHG)+'</div>'+END

# ---------- 3 Compare
CMPR=[('Targets','7','6'),('Fees','$310 + 3 not posted','$265 + 2 not posted'),('Months waiting (worst case)','9','6'),('Closed by the online date','None','None'),('Premieres spent','World at Sundance (if in)','New York at Urbanworld'),('Award routes','5 qualifying festivals','3 qualifying festivals'),('Best case','Sundance in Jan → Clermont-Ferrand','Urbanworld in Sep → Hamptons'),('Worst case','All A no in Dec → online Mar 1','All no by Sep → online Mar 1')]
S3=APP('Plan')+top('Plan','<span class="cl-seg"><button>Timeline</button><button class="on">Compare</button><button>Map</button></span>')+\
  '<table class="cl-t fp-cmp"><thead><tr><th></th><th>Plan 1 · Awards first</th><th>Plan 2 · New York first</th><th><a class="cl-a">+ Plan</a></th></tr></thead><tbody>'+\
  ''.join(f'<tr><td><b>{a}</b></td><td>{e(b)}</td><td>{e(c)}</td><td></td></tr>' for a,b,c in CMPR)+'</tbody></table>'+END

# ---------- 4 Map (real outlines: us-atlas states-albers + world-atlas 50m, projected in design/festival/map.json)
M=json.load(open('design/festival/map.json'))
TOUR=[('hollyshorts','HollyShorts','Los Angeles','Aug 12–21','B','risk'),('urbanworld','Urbanworld','New York','Sep 22–26','B','risk'),('hamptons','Hamptons','East Hampton','Oct 7–11','B','open'),
      ('savannah','Savannah','Savannah','Oct 23–30','B','open'),('sundance','Sundance','Boulder','Jan 20–30','A','open'),('cf','Clermont-Ferrand','France','Jan 28–Feb 5','A','cant')]
LBL={'hollyshorts':(20,-14,'start'),'urbanworld':(-20,-22,'end'),'hamptons':(20,34,'start'),'savannah':(20,8,'start'),'sundance':(20,-14,'start')}
route=' '.join(f'{M["pins"][k][0]},{M["pins"][k][1]}' for k,*_ in TOUR if k!='cf')
pins=''
for i,(k,n,c,dts,rd,st) in enumerate(TOUR,1):
    if k=='cf':continue
    px,py=M['pins'][k];dx,dy,an=LBL[k]
    pins+=f'<g class="mp r{rd}"><circle cx="{px}" cy="{py}" r="16"/><text class="mn" x="{px}" y="{py+5.5}">{i}</text><text class="ml" x="{px+dx}" y="{py+dy}" text-anchor="{an}">{n}</text><text class="md" x="{px+dx}" y="{py+dy+21}" text-anchor="{an}">{dts}</text></g>'
cx,cy=M['cf']
SVG=f'''<svg class="fp-svg" viewBox="0 0 1310 610" role="img" aria-label="Map of the festival run"><path class="land" d="{M['nation']}"/><path class="bd" d="{M['states']}"/>
<g transform="translate(1000,300)"><rect class="ib" width="290" height="256"/><svg width="290" height="256" viewBox="25 20 290 256"><path class="land" d="{M['eu']}"/><path class="bd" d="{M['eub']}"/></svg><text class="it" x="12" y="244">France</text></g>
<polyline class="tour" points="{route} {1000+cx-25},{300+cy-20}"/>{pins}<g class="mp rA"><circle cx="{1000+cx-25}" cy="{300+cy-20}" r="16"/><text class="mn" x="{1000+cx-25}" y="{300+cy-20+4.5}">6</text><text class="ml" x="{1000+cx-25}" y="{300+cy-20+44}" text-anchor="middle">Clermont-Ferrand</text><text class="md" x="{1000+cx-25}" y="{300+cy-20+66}" text-anchor="middle">Jan 28–Feb 5</text></g></svg>'''
EU=''
SIDE='<ol class="fp-tour">'+''.join(f'<li class="r{rd}"><span class="n">{i}</span><div><b>{n}</b><span>{c} · {dts}</span></div>{STATE[st]}</li>' for i,(k,n,c,dts,rd,st) in enumerate(TOUR,1))+'<li class="rC"><span class="n">→</span><div><b>Online · Vimeo</b><span>Mar 1</span></div></li></ol>'
S4=APP('Plan')+top('Plan','<span class="cl-seg"><button>Timeline</button><button>Compare</button><button class="on">Map</button></span>')+f'<div class="fp-mapw"><div class="fp-mapc">{SVG}{EU}</div>{SIDE}</div>'+END

# ---------- 5 Festivals (this film's targets)
FT=[('Sundance','Short Film Program','Elite','poss','','open','Aug 28 · last year’s','$70','A'),
    ('Clermont-Ferrand','International','Shorts festival','none','Waiting on the premiere rule','cant','Oct 1 · last year’s','Not posted','A'),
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
UPD=[('premiere','You typed: “At least L.A. premiere” · Mar 2','At least Los Angeles premiere','same'),('deadline','2027: early Jan 29 · regular Apr 2 · late May 7 · extended Jun 1 (fees not read)','2027: early Jan 29 $45 · regular Apr 2 $55 · late May 7 $65 · extended Jun 1 $75','new'),
     ('online','—','Not available online before the festival','new')]
S8=LIB()+top('Festivals')+'<div class="fp-upd"><div class="fp-uh"><b>HollyShorts · update from The Grove</b><span>Read on hollyshorts.com and its FilmFreeway listing, Mar 3, 2027</span></div>'+\
  '<table class="cl-t"><colgroup><col style="width:130px"><col><col><col style="width:90px"></colgroup><thead><tr><th>Kind</th><th>On your sheet</th><th>The Grove now has</th><th></th></tr></thead><tbody>'+\
  ''.join(f'<tr><td><span class="rt-k">{k}</span></td><td>{e(a)}</td><td class="{"fp-new" if s=="new" else ""}">{e(b)}</td><td>{"<span class='fs rdx'>New</span>" if s=="new" else "Same"}</td></tr>' for k,a,b,s in UPD)+\
  '<tr><td><span class="rt-k">other</span></td><td>Your rule: “Rough cuts OK if marked” · confirmed with Dana Ruiz, Feb 20</td><td>—</td><td>Kept</td></tr></tbody></table>'+\
  '<div class="fp-ua"><button class="cl-btn o">Accept all as checked</button><button class="cl-btn">Deny</button><button class="cl-btn">Ignore</button><button class="cl-btn">Review source</button></div></div>'+END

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

# ---------- 12 Pre-Production light plan (with the facts festivals check, captured early)
CAPS=[(15,'OutfestNEXT ideally'),(20,'Venice'),(25,'BFI London'),(30,'Berlinale · Busan'),(40,'Academy · Tribeca · most'),(50,'Sundance · Philadelphia'),(60,'La Cinef')]
CAPROW='<div class="fp-caps">'+''.join(f'<span class="{"in" if c>=15 else ""}"><b>{c}</b>{n}</span>' for c,n in CAPS)+'</div>'
def g2(items):return '<div class="g2 rt-g">'+''.join(f'<label><span>{a}</span>{b if b.startswith("<") else f"<input value=\"{e(b)}\">"}</label>' for a,b in items)+'</div>'
S12=APP('Plan').replace('<span class="on">● Post-Production</span><span class="on">● Distribution</span>','<span>Post-Production</span><span>Distribution</span>').replace('<span>Pre-Production ✓</span><span>Physical Production ✓</span>','<span class="on">● Pre-Production</span><span>Physical Production</span>')+top('Plan · early')+\
  g2([('Goal','<select class="rt-sel"><option>Awards</option></select>'),('Ready by','Apr 9, 2027'),('Runtime target','Under 15 minutes'),('Student film','<select class="rt-sel"><option>Yes</option><option>No</option></select>')])+CAPROW+\
  fold('Film facts festivals check','4',g2([('Focus tags','Filmmaker of color · New York story'),('Country of production','United States'),('Language','English'),('Genre','Drama')]))+\
  fold('Protect now','4','<table class="cl-t"><colgroup><col style="width:8px"><col style="width:200px"><col></colgroup><tbody>'+''.join(f'<tr class="cr-r"><td class="cr-e{" bad" if bad else ""}"></td><td><b>{a}</b></td><td>{b}</td></tr>' for a,b,bad in [('Premiere','Hold: no public screening before the first target',0),('Online','Trailer and stills OK · the film itself stays offline until the plan says',0),('Music licences','Need festival + online use · 1 licence is festival-only (Clearances › Music)',1),('Captions and format','English captions · DCP (Delivery Checklist)',0)])+'</tbody></table>')+\
  fold('Student','3',g2([('School','NYU Tisch'),('Faculty advisor','Prof. Hale · hale@nyu.edu'),('Grading date','May 20, 2027')]),open_=False)+\
  fold('First targets','3','<table class="cl-t"><colgroup><col style="width:8px"><col style="width:220px"><col><col style="width:120px"></colgroup><tbody>'+''.join(f'<tr class="cr-r"><td class="cr-e"></td><td><b>{a}</b></td><td>{b}</td><td>{FIT[c]}</td></tr>' for a,b,c in [('Student Academy Awards','Window ends Apr 26 · last year’s','strong'),('Sundance','Under 50 min · no premiere needed','poss'),('Urbanworld','40 min or less · focus match','strong')])+'</tbody></table>')+END

# ---------- 13 Phone
PH=''.join(f'<div class="ph-r{" bad" if s in ("risk","cant") else ""}"><div><div class="ph-ro">{n}</div><div class="ph-n">{dl}</div></div><span style="margin-left:auto">{STATE[s]}</span></div>' for n,s,dl in [('Sundance','open','Aug 28 · last year’s'),('Clermont-Ferrand','cant','Premiere rule not posted'),('HollyShorts','risk','Spends L.A. premiere'),('Urbanworld','risk','Before Hamptons'),('Hamptons','open','May 14 · last year’s')])
S13=f'<div class="ph"><div class="top"><span class="mk"><i></i>The Grove</span></div><div class="ph-tabs"><span class="on">Plan</span><span>Festivals</span><span>Submissions</span><span>Screenings</span></div><div class="cl" style="padding:14px"><div class="fp-kpi ph-k"><b>$310</b><span>fees · 3 not posted</span></div>{PH}</div></div>'

Q={}
Q['f1']='''<div class="q"><b>1 · Plan · Timeline.</b> Lanes are grouped by round. A (top tier) comes first, then B (entered alongside A as the fallback), then C (online if both pass). Inside each band, lanes run in deadline order, so reading down a band is the order you enter. Round A now carries the orange and B is outlined, so the top tier reads strongest. The three marks are now different in both shape and color: a red flag for the deadline, a blue ring for the notification, and a solid bar for the festival (orange for A, black for B). Last year’s dates are hatched. Can’t check stays its own state.</div>'''
Q['f2']='''<div class="q"><b>2 · What-if.</b> Change one thing (here, the lock moves to Jun 15). Changed lanes are outlined, the old festival bar stays as a ghost, and the line on top sums it up. A closed festival offers its next year. Nothing saves until you press Keep.</div>'''
Q['f3']='''<div class="q"><b>3 · Compare.</b> Plans side by side in columns, ordered by the goal. Best and worst case are written out from notification dates.</div>'''
Q['f4']='''<div class="q"><b>4 · Map (redone).</b> Real U.S. state outlines with an inset for festivals abroad. Each festival is numbered in the order the film plays it, joined by the route of the run, colored by round, with its dates. The list beside it is the same run in order with each festival’s state, ending with the online date.
<ol><li>Does this read as intentional now, or should the route line go (pins and numbers only)?</li></ol></div>'''
Q['f5']='''<div class="q"><b>5 · Festivals (this film).</b> Suggested fit stays blank (—) until the rule it needs is posted or updated, and says what it’s waiting on (Clermont-Ferrand). Your own rating replaces it.</div>'''
Q['f6']='''<div class="q"><b>6 · A rule sheet: my suggestion.</b> Keep the five states and this wording:
<b>✓ Checked</b> (you ticked it, or accepted it from an update) · <b>Read</b> (on the festival’s own pages, link and date) · <b>Last year’s</b> · <b>Not posted</b> / <b>Fee hidden</b> (with when to look) · <b>Unconfirmed</b> (third-party only, folded away).
Read rules count for warnings straight away, because they came from the festival’s own site. Leaving a rule unused until it’s ticked would hide real warnings on every new account. Checked is your confirmation on top. Rules you add from your own research are marked <b>Yours</b> with your source. Durable rules carry across years. Dated ones (deadlines, fees, festival dates) turn to Last year’s on Jan 1.
<ol><li>Agree?</li></ol></div>'''
Q['f7']='''<div class="q"><b>7 · Library: my suggestion.</b> Every account starts with the 77 starter sheets. The cards on top are the upkeep list. <b>Needs your check</b> shows only festivals you’ve targeted on any film, with an “All” switch, so a new user isn’t faced with 52 rules on festivals they’ll never enter. <b>Not posted</b> works the same way. Dormant and no-shorts sheets stay in the library but out of suggestions and + Target.
<ol><li>Agree?</li></ol></div>'''
Q['f8']='''<div class="q"><b>8 · Update from The Grove (changed per your answers).</b> Your yearly research reaches every account as an update card. Accepting counts as that user’s check, so accepted rules become ✓ Checked. Anyone can also research on their own: rules they add or edit are <b>Yours</b>, stay in their account only, and are never overwritten. Where your research and theirs differ, the card shows both side by side, and theirs stays unless they accept. Here, the premiere rule matches what was typed, the online rule is new, and the rough-cut rule from a festival contact is kept.</div>'''
Q['f9']='''<div class="q"><b>9 · Submissions.</b> Entries and invitations, with recommended-by linked to People › Industry, the cut, the fee, platform, status and a copy-ready screening history.</div>'''
Q['f10']='''<div class="q"><b>10 · Screenings.</b> Premiere status from the log, then awards, the press log and the attending log, folded.</div>'''
Q['f11']='''<div class="q"><b>11 · Print.</b> The rule sheet prints beside the film with each field’s state.</div>'''
Q['f12']='''<div class="q"><b>12 · Pre-Production · early plan (expanded).</b> These are the facts that are cheap to settle before the shoot and expensive after it: runtime against the real caps in the library (this film fits all seven), facts festivals check (focus tags you set, country, language), what to protect (premiere, what may go online, music licence scope, which feeds Clearances, and captions and format, which feed Delivery), and the student fields. And yes, a student film is not limited to student festivals. The Grove has no such rule. The student switch only adds the student fields and student sections. Any limit comes from a festival’s own sheet. Cannes is the one example so far: film-school films go to La Cinef, not the Short Film Competition, but that’s from a search excerpt only and is marked Unconfirmed until read on Cannes’s own pages.
<ol><li>Anything missing from these groups?</li></ol></div>'''
Q['f13']='''<div class="q"><b>13 · Phone.</b> Tabs become segments, and the plan is a list of festivals with their state and the reason.</div>'''
SC=[('f1','1 · Plan',S1),('f2','2 · What-if',S2),('f3','3 · Compare',S3),('f4','4 · Map',S4),('f5','5 · Festivals',S5),('f6','6 · Rule sheet',S6),('f7','7 · Library',S7),('f8','8 · Update',S8),('f9','9 · Submissions',S9),('f10','10 · Screenings',S10),('f11','11 · Print',S11),('f12','12 · Early plan',S12),('f13','13 · Phone',S13)]

css=css0+'''
.fs{display:inline-block;font:900 10.5px Lato,sans-serif;letter-spacing:.04em;text-transform:uppercase;padding:2px 7px;border:1.5px solid #111;white-space:nowrap;background:#fff;color:#111}
.fs.ok{background:#1f7a3a;border-color:#1f7a3a;color:#fff}.fs.rdx{background:#fde7c8}.fs.ref{border-style:dashed;border-color:#bd5103;color:#8a3a00}
.fs.np{border-style:dotted;color:#111}.fs.unc{background:#111;color:#fff}.fs.upd{background:#bd5103;border-color:#bd5103;color:#fff}.fs.dorm,.fs.go{border-style:dashed}
.fit{display:inline-block;font:900 11px Lato,sans-serif;padding:3px 8px;border:1.5px solid #111}.fit.s{background:#d3ecd2;color:#12501a;border-color:#12501a}.fit.p{background:#fbe7a1;color:#5a4200;border-color:#5a4200}.fit.t{background:#fff}.fit.z{background:#fff;border-style:dotted;min-width:28px;text-align:center}.fit.n{background:#f8d9dc;color:#8a0010;border-color:#8a0010}
.st{display:inline-block;font:900 10.5px Lato,sans-serif;text-transform:uppercase;letter-spacing:.04em;padding:2px 7px;white-space:nowrap}.st.o{background:#d3ecd2;color:#12501a}.st.r{background:#fbe7a1;color:#5a4200}.st.c{background:#f8d9dc;color:#8a0010}.st.q{background:#fff;border:1.5px dotted #111}
.rd{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;font:900 11px Lato,sans-serif;margin-right:8px;border:1.5px solid #111}.rd.ra{background:#bd5103;border-color:#bd5103;color:#fff}.rd.rb{background:#fff;color:#111}.rd.rc{background:#fff;border-style:dashed}
.fp-goal{display:flex;gap:14px;align-items:stretch;flex-wrap:wrap;margin-bottom:10px}.fp-goal label{display:flex;flex-direction:column;gap:3px;font-size:12px;font-weight:900}
.fp-kpi{border:1.5px solid #111;background:#fff;padding:6px 12px;display:flex;flex-direction:column;min-width:110px}.fp-kpi b{font:600 24px "EB Garamond",serif;line-height:1}.fp-kpi span{font-size:12px}.fp-kpi em{font-style:normal;font-size:11.5px;font-weight:700;color:#bd5103}
.fp-wif{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border:1.5px dashed #111;padding:8px 12px;margin-bottom:10px;background:#fff;font-size:13px}.fp-wif.on{border:2px solid #bd5103;background:#fff6ea}.fp-wif input{font:inherit;border:1.5px solid #c9c0b0;padding:3px 6px}.fp-dlt{font-weight:900}
.tl-leg{display:flex;gap:16px;flex-wrap:wrap;font-size:12px;margin:4px 0 8px;align-items:center}.lg{display:inline-block;width:10px;height:10px;margin-right:5px;vertical-align:-1px}.lg.dl{width:0;height:0;border-left:11px solid #c8102e;border-top:6px solid transparent;border-bottom:6px solid transparent;box-shadow:-2px 0 0 #c8102e}.lg.nt{border:3px solid #1f4fa8;border-radius:50%;width:12px;height:12px;box-sizing:border-box}.lg.fa{background:#bd5103;width:18px;margin-right:2px}.lg.fb{background:#111;width:18px}.lg.rf{background:repeating-linear-gradient(45deg,#111 0 3px,#fff 3px 6px);border:1.5px solid #111;width:18px}
.tl{border:1.5px solid #111;background:#fff}.tl-r,.tl-ax{display:grid;grid-template-columns:300px 1fr;border-top:1px solid #e3dccf;min-height:38px}.tl-ax{border-top:0;border-bottom:1.5px solid #111;min-height:30px}
.tl-n{display:flex;align-items:center;gap:6px;padding:6px 10px;font-size:13px;flex-wrap:wrap}.tl-n b{font-weight:900}.tl-s{font-size:12px}.tl-n .st{margin-left:auto}
.tl-g{position:relative;border-left:1.5px solid #111;background:repeating-linear-gradient(90deg,transparent 0,transparent calc(100%/11 - 1px),#efe9de calc(100%/11 - 1px),#efe9de calc(100%/11))}
.tl-ax .tl-g span{position:absolute;top:8px;font:900 11px Lato,sans-serif;padding-left:4px}
.tl-mk{top:0!important;height:100%;border-left:2px solid #111}.tl-mk b{position:absolute;top:-1px;left:3px;font:900 10.5px Lato,sans-serif;background:#111;color:#fff;padding:1px 5px;white-space:nowrap}.tl-mk.on{border-color:#bd5103}.tl-mk.on b{left:auto;right:3px}.tl-mk.on b{background:#bd5103}
.tl-dl{position:absolute;top:4px;bottom:4px;width:2px;background:#c8102e;margin-left:-1px}.tl-dl::before{content:'';position:absolute;top:0;left:2px;border-left:11px solid #c8102e;border-top:6px solid transparent;border-bottom:6px solid transparent}.tl-dl.ref{background:repeating-linear-gradient(#c8102e 0 3px,transparent 3px 6px)}.tl-dl.ref::before{border-left-color:#e98a99}
.tl-nt{position:absolute;top:11px;width:14px;height:14px;border-radius:50%;border:3px solid #1f4fa8;background:#fff;margin-left:-7px;box-sizing:border-box}
.tl-f{position:absolute;top:12px;height:12px}.tl-f.rA{background:#bd5103}.tl-f.rB{background:#111}.tl-f.rC{background:#fff;border:1.5px dashed #111}.tl-f.rA.ref{background:repeating-linear-gradient(45deg,#bd5103 0 3px,#fff 3px 6px);border:1.5px solid #bd5103}.tl-f.rB.ref{background:repeating-linear-gradient(45deg,#111 0 3px,#fff 3px 6px);border:1.5px solid #111}.tl-f.closed{opacity:.35}.tl-f.gh{background:transparent;border:1.5px dashed #111;opacity:.7}
.tl-why{padding:0 10px 6px 310px;font-size:12px;font-weight:700;color:#8a3a00;border-top:0}
.tl-band{display:flex;align-items:center;gap:0;padding:6px 10px;font:900 12px Lato,sans-serif;border-top:1.5px solid #111;background:#f7f1e6}.tl-band.bA{background:#fdeedd}.tl-bc{margin-left:8px;font-weight:700}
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
.fp-mapw{display:grid;grid-template-columns:1fr 280px;gap:16px;align-items:start}.fp-mapc{position:relative;border:1.5px solid #111;background:#fff}
.fp-svg{display:block;width:100%;height:auto}.land{fill:#efe6d6}.bd{fill:none;stroke:#fff;stroke-width:1.2}
.tour{fill:none;stroke:#111;stroke-width:1.6;stroke-dasharray:5 5}
.mp circle{stroke:#111;stroke-width:2}.mp.rA circle{fill:#bd5103;stroke:#bd5103}.mp.rB circle{fill:#111}.mp .mn{fill:#fff;font:900 16px Lato,sans-serif;text-anchor:middle}
.mp .ml{font:600 28px "EB Garamond",serif;fill:#111;paint-order:stroke;stroke:#fff;stroke-width:4px}.mp .md{font:700 17px Lato,sans-serif;fill:#111;paint-order:stroke;stroke:#fff;stroke-width:4px}
.ib{fill:#fff;stroke:#111;stroke-width:1.5}.it{font:600 18px "EB Garamond",serif;fill:#111}.fp-inset{position:absolute;left:12px;bottom:12px;width:27%;border:1.5px solid #111;background:#fff}.fp-inset svg{display:block;width:100%}.fp-inset>span{position:absolute;left:8px;bottom:6px;font:600 15px "EB Garamond",serif}
.fp-tour{list-style:none;margin:0;padding:0;border:1.5px solid #111;background:#fff}.fp-tour li{display:flex;gap:10px;align-items:center;padding:10px 12px;border-top:1px solid #e3dccf;font-size:12.5px}.fp-tour li:first-child{border-top:0}
.fp-tour .n{flex:none;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:900 12px Lato,sans-serif;color:#fff;background:#111}.fp-tour .rA .n{background:#bd5103}.fp-tour .rC .n{background:#fff;color:#111;border:1.5px dashed #111}
.fp-tour div{display:flex;flex-direction:column}.fp-tour b{font:600 17px "EB Garamond",serif}.fp-tour .st{margin-left:auto}
.fp-caps{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px}.fp-caps span{border:1.5px solid #111;background:#fff;padding:4px 8px;font-size:12px}.fp-caps span.in{border-color:#1f7a3a}.fp-caps b{font:600 17px "EB Garamond",serif;margin-right:5px}
@media(max-width:900px){.fp-mapw{grid-template-columns:1fr}.tl-r,.tl-ax{grid-template-columns:150px 1fr}.tl-why{padding-left:10px}.fp-need{grid-template-columns:1fr 1fr}}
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
