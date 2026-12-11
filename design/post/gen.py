# Post Schedule mock (Dec 11): python3 design/post/gen.py  ->  design/post/mock.html
import datetime as dt
s=open('design/storyboard/mock.html').read()
base=s[s.index('<style>')+7:s.index('/* storyboard */')]
D=dt.date
def f(d):return d.strftime('%a, %b ')+str(d.day)
def fs(d):return d.strftime('%b ')+str(d.day)
WRAP=D(2026,12,14);SCREEN=D(2027,5,7)
# ---- Timeline: steps of a Grad film short (names from the starter list; durations are what a team typed, some still blank)
# (lane, name, days or None, after [names], who)
ST=[('Picture','Ingest &amp; sync',4,[],'Max Reyes'),('Picture','Assembly',14,['Ingest &amp; sync'],'Max Reyes'),
 ('Picture','Rough cut',21,['Assembly'],'Max Reyes'),("Picture","Director's cut",14,['Rough cut'],'Max Reyes'),
 ('Picture','Feedback screening',1,["Director's cut"],'Arsh'),('Picture','Fine cut',14,['Feedback screening'],'Max Reyes'),
 ('Picture','PICTURE LOCK',0,['Fine cut'],''),('Picture','Turnover',3,['PICTURE LOCK'],'Max Reyes'),
 ('VFX','VFX &amp; graphics',None,['Turnover'],''),('Color','Online / conform',3,['Turnover'],'Dana Ruiz'),('Color','Color grade',7,['Online / conform'],'Dana Ruiz'),
 ('Sound','Spotting session',1,['Turnover'],'Lena Park'),('Sound','Dialogue edit',10,['Spotting session'],'Lena Park'),('Sound','ADR',None,['Spotting session'],''),
 ('Sound','Foley &amp; sound design',14,['Dialogue edit'],'Lena Park'),('Music','Music spotting',1,['Turnover'],'Theo Lang'),('Music','Score',21,['Music spotting'],'Theo Lang'),
 ('Finish','Final mix',5,['Foley &amp; sound design','Score'],'Lena Park'),('Finish','Titles &amp; credits',None,['Color grade'],''),
 ('Finish','Final master',2,['Final mix','Color grade','Titles &amp; credits'],'Dana Ruiz'),('Finish','Captions',3,['Final master'],''),('Finish','QC',2,['Captions'],'Arsh'),('Finish','Masters',2,['QC'],'Dana Ruiz')]
E={};S={}
for lane,n,d,af,w in ST:
    st=max([E[a] for a in af],default=WRAP+dt.timedelta(1))
    S[n]=st;E[n]=st+dt.timedelta(d or 0)
FIN=E['Masters'];SLACK=(SCREEN-FIN).days
x0=D(2026,12,14);days=(D(2027,5,17)-x0).days
def X(d):return round((d-x0).days/days*100,3)
months=[]
m=D(2026,12,1)
while m<D(2027,6,1):
    a=max(m,x0);nm=D(m.year+(m.month==12),m.month%12+1,1);b=min(nm,D(2027,5,17))
    if b>a:months.append((m.strftime('%b %Y' if m.month in (12,1) else '%b'),X(a),X(b)))
    m=nm
LC={'Picture':'#111','VFX':'#5b2a4f','Color':'#1f5f66','Sound':'#1f3863','Music':'#2e5d39','Finish':'#bd5103'}
def gantt(sel=None,moved=False):
    rows='';cur=None
    for lane,n,d,af,w in ST:
        if lane!=cur:rows+=f'<div class="gl">{lane}</div>';cur=lane
        st,en=S[n],E[n];c=LC[lane]
        if n=='PICTURE LOCK':bar=f'<span class="lock" style="left:{X(st)}%"></span><span class="lkl" style="left:{X(st)}%">Picture lock · {fs(st)}</span>'
        elif d is None:bar=f'<span class="hol" style="left:{X(st)}%;border-color:{c}"></span><span class="hl" style="left:{X(st)}%">{fs(st)} · no length yet</span>'
        else:bar=f'<span class="bar" style="left:{X(st)}%;width:max(6px,{X(en)-X(st)}%);background:{c}"></span>'
        nm=n if n!='PICTURE LOCK' else 'Picture lock'
        dd='' if n=='PICTURE LOCK' else (f'{d}' if d is not None else '<span class="ph0">—</span>')
        rows+=f'<div class="gr{" sel" if sel==n else ""}"><span class="gn"><span class="hd">⋮⋮</span><b>{nm}</b></span><span class="gw">{w}</span><span class="gd">{dd}</span><span class="gs">{fs(st)}</span><span class="gt">{bar}</span></div>'
    mh=''.join(f'<span style="left:{a}%;width:{b-a}%">{t}</span>' for t,a,b in months)
    marks=f'<span class="vl wrap" style="left:{X(WRAP)}%"><i>Wrap · {fs(WRAP)}</i></span><span class="vl vls" style="left:{X(SCREEN)}%"><i>Final screening · {fs(SCREEN)}</i></span><span class="slk" style="left:{X(FIN)}%;width:{X(SCREEN)-X(FIN)}%"><i>{SLACK} days to spare</i></span>'
    return f'''<div class="gt0"><div class="gh"><span class="gn">Step</span><span class="gw">Who</span><span class="gd">Days</span><span class="gs">Starts</span><span class="gt"><span class="mo">{mh}</span></span></div>
<div class="gbody"><div class="gov">{marks}</div>{rows}</div><div class="gadd">+ Step</div></div>'''
def panel():
    return f'''<div class="pn"><div class="pnh"><b>Color grade</b><span>×</span></div>
<label>Name<input value="Color grade"></label><div class="g2"><label>Lane<select><option>Color</option></select></label><label>Days<input value="7"></label></div>
<label>After<span class="tk">Online / conform ×</span><span class="tk add">+ step</span></label>
<div class="g2"><label>Starts<input value="{f(S['Color grade'])}"></label><label>Ends<input value="{f(E['Color grade'])}"></label></div>
<label>Who<input value="Dana Ruiz · colorist"></label>
<label>Bookings<span class="bk">Color suite · {fs(S['Color grade'])}–{fs(E['Color grade'])} <u>Calendar</u></span><span class="tk add">+ Booking</span></label>
<label>Notes<textarea></textarea></label><div class="pnf"><span class="b">Delete step</span></div></div>'''
def top(tab,extra=''):
    T=['Timeline','Hand-off','Cuts','Finishing']
    return f'''<div class="ph"><h1>Post Schedule</h1>{extra}</div><div class="tabs">{''.join(f'<span class="{"on" if t==tab else ""}">{t}</span>' for t in T)}</div>'''
APP=lambda tab,side:f'''<div class="app">
 <div class="top"><span class="mk"><i></i>The Grove</span><span class="crumb">Sample · Orchard Hours<span>/</span>Post Schedule</span><span class="r"><button>Script Desk</button><button>Shot Plot</button><button>Settings</button><button class="sh">Share</button></span></div>
 <div class="stg"><span>Development ✓</span><span>Pre-Production ✓</span><span>● Physical Production</span><span class="on">● Post-Production</span><span>Distribution</span></div>
 <div class="tools"><span class="on">Post Schedule</span><span>Credits</span><span>Clearances &amp; Releases</span><span>Budget &amp; Books</span><span>Production Timeline</span><span>People</span></div>
 <div class="body"><div class="side"><h4>Post Schedule</h4>{''.join(f'<a class="{"on" if t==tab else ""}">{t}</a>' for t in ['Timeline','Hand-off','Cuts','Finishing'])}<h4>Share</h4><a>Print</a></div>
 <div class="main">'''
END='</div></div></div>'
tl_extra=f'''<span class="sp"><span class="fx"><b>Wrap</b> {f(WRAP)}</span><span class="fx"><b>Final screening</b> <span class="in">{f(SCREEN)}</span></span><span class="b">Week</span><span class="b bk">Month</span></span>'''
lockcard=f'''<div class="lkc"><b>Picture lock</b><span>{f(S["PICTURE LOCK"])}</span><span class="by">Counted from the fine cut · moving it moves everything after it</span><span class="b">Mark locked</span></div>'''
TL=APP('Timeline','')+top('Timeline',tl_extra)+lockcard+f'<div class="tlw">{gantt("Color grade")}{panel()}</div>'+END
# moved lock / slack gone
TL2=APP('Timeline','')+top('Timeline',tl_extra)+f'''<div class="chg"><b>Picture lock unlocked</b> · was locked {fs(S["PICTURE LOCK"])} by Max Reyes. Color, sound, music timings and the cue sheet were built on that cut.<span class="r"><span class="b or">Lock again</span><span class="b">Who's affected</span></span></div>'''+END
# ---- Cuts
CUTS=[('Assembly','Tue, Jan 5','24:10','vimeo.com/…/assembly','Max, Arsh',3),('Rough cut','Wed, Jan 27','17:42','vimeo.com/…/rough','Max, Arsh, Prof. Okafor',9),("Director's cut v2",'Thu, Feb 11','15:05','frame.io/…/dc2','Max, Arsh',6)]
cl=''.join(f'<div class="cu{" on" if i==2 else ""}"><b>{n}</b><span>{d} · {r} (min:sec)</span><small>{o} open notes</small></div>' for i,(n,d,r,l,w,o) in enumerate(CUTS))
NOTES=[('Arsh','Feb 11','02:14','The pause before she climbs feels long now that the barn scene moved.',False,''),
('Arsh','Feb 11','','Overall: the last two minutes land. Keep the ending as it is.',True,'Agreed, untouched.'),
('Prof. Okafor','Feb 12','06:40','Hard to tell whose point of view the orchard wide is.',False,''),
('Prof. Okafor','Feb 12','11:05','Try the scene without the music under it.',True,'Tried it, kept it quieter. See 11:00–11:30.'),
('Max Reyes','Feb 13','','Temp score still in from 09:00. Swap before the screening.',False,'')]
def notes(group):
    if group=='person':
        h='';cur=None
        for p,d,tc,t,a,r in NOTES:
            if p!=cur:h+=f'<div class="np">{p}</div>';cur=p
            h+=nrow(p,d,tc,t,a,r,False)
    else:
        h=''.join(nrow(*n,True) for n in sorted(NOTES,key=lambda n:(n[2]=='',n[2])))
    return h
def nrow(p,d,tc,t,a,r,who):
    return f'<div class="nr{" ad" if a else ""}"><span class="tc">{tc or "General"}</span><span class="nt">{f"<b>{p}</b> · " if who else ""}{t}<small>{d}{" · edit" if p=="Arsh" else ""}</small>{f"<em>Response · {r}</em>" if r else ""}</span><span class="ak"><span class="bx{" on" if a else ""}"></span>Addressed</span></div>'
CU=APP('Cuts','')+top('Cuts')+f'''<div class="cw"><div class="cl">{cl}<div class="gadd">+ Cut</div><div class="ck"><b>Runtime</b><span>15:05 (min:sec) · target 15:00 (min:sec)</span><small>Micro-Budget: no runtime limit</small></div></div>
<div class="cd"><div class="cdh"><h2>Director's cut v2</h2><span class="lk">frame.io/…/dc2 <u>Open</u></span></div>
<div class="cf"><span><b>Date</b> Thu, Feb 11</span><span><b>Runtime</b> 15:05 (min:sec)</span><span><b>Seen by</b> Max Reyes · Arsh · Prof. Okafor</span></div>
<div class="nb"><span class="sw"><span class="on">By person</span><span>By time in the cut</span></span><span class="sw"><span class="on">All · 5</span><span>Open · 3</span></span></div>
<div class="nadd"><input placeholder="Time in cut (min:sec)" class="tci"><input placeholder="Note" class="nti"><span class="b or">Add</span></div>
{notes("person")}</div></div>'''+END
CU2=APP('Cuts','')+top('Cuts')+f'''<div class="cw"><div class="cl">{cl}<div class="gadd">+ Cut</div></div><div class="cd"><div class="cdh"><h2>Director's cut v2</h2></div>
<div class="nb"><span class="sw"><span>By person</span><span class="on">By time in the cut</span></span><span class="sw"><span class="on">All · 5</span><span>Open · 3</span></span></div>{notes("time")}</div></div>'''+END
# feedback screening + form
FQ=['What stayed with you most?','Where did you lose interest, if anywhere?','Was anything confusing? Where?',"Whose story is this, in a sentence?",'How did the ending land for you?','Anything else?']
FB=APP('Cuts','')+top('Cuts')+f'''<div class="cw"><div class="cl">{cl}<div class="np2">Feedback screenings</div><div class="cu on"><b>Class screening</b><span>Fri, Jan 29 · 7:00 PM · Rough cut</span><small>8 invited · 6 came</small></div><div class="gadd">+ Screening</div></div>
<div class="cd"><div class="cdh"><h2>Class screening</h2><span class="sp2"><span class="b">Print form</span><span class="b">Download PDF</span></span></div>
<div class="fw"><div><h3>People</h3>{''.join(f'<div class="pr"><span>{n}</span><span class="ak"><span class="bx on"></span>Invited</span><span class="ak"><span class="bx{" on" if c else ""}"></span>Came</span><span class="u">{"Answers" if c else ""}</span></div>' for n,c in [('Prof. Okafor',True),('June Pak',True),('Sam Ito',True),('Rosa Vela',False),('Ben Hart',True),('Kai Moreno',False),('Ida Lowe',True),('Tom Reyes',True)])}<div class="add2">+ Person</div></div>
<div><h3>Feedback form</h3>{''.join(f'<div class="fq"><span class="hd">⋮⋮</span><input value="{q}"><span>×</span></div>' for q in FQ)}<div class="add2">+ Question</div>
<div class="fp"><div class="fpt">ORCHARD HOURS · FEEDBACK</div><div class="fpl">Name (optional) ____________________</div>{''.join(f'<div class="fpq">{i+1}. {q}<div class="ln"></div><div class="ln"></div></div>' for i,q in enumerate(FQ[:3]))}<div class="fpq">…</div></div></div></div></div></div>'''+END
# ---- Hand-off
DR=[('Drive A · Master','Max Reyes','Edit room, Tisch 6th floor','Mon, Dec 14'),('Drive B · Backup','Arsh','Home','Mon, Dec 14'),('Drive C · Off-site','Lena Park','Her studio, Brooklyn','')]
dr=''.join(f'<div class="dr"><b>{n}</b><span>{h}</span><span>{w}</span><span>{c or "<span class=ph0>—</span>"}</span></div>' for n,h,w,c in DR)
CARDS=[('A001','Day 1',[1,1,1]),('A002','Day 1',[1,1,1]),('A003','Day 2',[1,1,0]),('A004','Day 3',[1,1,0]),('S001','Day 1 · sound',[1,1,1]),('S002','Day 2 · sound',[1,0,0])]
cd=''.join(f'<tr><td><b>{n}</b></td><td>{d}</td>{"".join(f"<td class=c><span class=\"bx{' on' if v else ''}\"></span></td>" for v in t)}<td>{"" if sum(t)>=3 else f"<span class=lw>{sum(t)} of 3</span>"}</td></tr>' for n,d,t in CARDS)
RC=[('Camera reports','On-Set Paperwork · Days 1–5',True),('Sound reports','On-Set Paperwork · Days 1–5',True),('Continuity reports','On-Set Paperwork · Days 1–5',True),('Daily log','DPRs · Days 1–5',True),('Shot log · story order','Shot List Sequencer',False),('Lined script','Script Desk',False)]
rc=''.join(f'<div class="ri"><span class="bx{" on" if s else ""}"></span><span><b>{n}</b><small>{w}</small></span><span class="u">Open</span></div>' for n,w,s in RC)
HO=APP('Hand-off','')+top('Hand-off','<span class="sp"><span class="b">Print turnover sheet</span><span class="b">Print drive log</span></span>')+f'''<div class="hw"><div class="card2"><h3>Drives</h3><div class="dr dh"><b>Drive</b><span>Who has it</span><span>Where</span><span>Last checked</span></div>{dr}<div class="gadd">+ Drive</div>
<div class="cpy"><b>Copies of the footage</b><input value="3"><small>before a card is reused</small></div></div>
<div class="card2"><h3>Cards</h3><table class="ct"><thead><tr><th>Card</th><th>Day</th><th>Drive A</th><th>Drive B</th><th>Drive C</th><th></th></tr></thead><tbody>{cd}</tbody></table></div>
<div class="card2"><h3>Editor receives</h3><div class="ri rh"><span>Sent</span><span></span><span></span></div>{rc}</div></div>'''+END
# ---- Finishing
PU=[('Pickup 1','Insert · June\'s hands on the ladder','Requested','Max Reyes','June (stand-in OK) · Sam (camera) · Ana Ruiz (outside, grip)','—'),('Pickup 2','Wide · orchard at dawn, no cast','Approved','Max Reyes','Sam (camera)','Sat, Feb 20'),('Pickup 3',"Marisol's line at the stand",'Scheduled','Arsh','Marisol · Sam · Lena','Sun, Feb 21')]
pu=''.join(f'<tr><td><b>{n}</b><small>{d}</small></td><td><span class="stt s{i}">{s}</span></td><td>{r}</td><td>{w}</td><td>{dt_}</td></tr>' for i,(n,d,s,r,w,dt_) in enumerate(PU))
AD=[('Marisol','Sc 5 · 2 lines','Free Feb 15–19','Lena Park','Booked Wed, Feb 17 · 10:00 AM'),('Walt','Sc 3 · 1 line','Out until Mar 1','Lena Park','—')]
ad=''.join(f'<tr><td><b>{a}</b></td><td>{l}</td><td>{v}</td><td>{w}</td><td>{b}</td></tr>' for a,l,v,w,b in AD)
VF=[('7C','Remove the parked car in frame','Dana Ruiz','In progress','Fri, Feb 26'),('13A','Sky replace, flat dawn','—','To do','—')]
vf=''.join(f'<tr><td><b>{a}</b></td><td>{l}</td><td>{w}</td><td>{s}</td><td>{d}</td></tr>' for a,l,w,s,d in VF)
FI=APP('Finishing','')+top('Finishing')+f'''<details class="sec2" open><summary>Pickups <span>3</span></summary><table class="ft"><thead><tr><th>Pickup</th><th>Status</th><th>Requested by</th><th>Who's needed</th><th>Date</th></tr></thead><tbody>{pu}</tbody></table><div class="gadd">+ Request a pickup</div></details>
<details class="sec2" open><summary>ADR <span>2</span></summary><table class="ft"><thead><tr><th>Actor</th><th>Lines</th><th>Availability</th><th>Who records</th><th>Session</th></tr></thead><tbody>{ad}</tbody></table><div class="gadd">+ ADR line</div></details>
<details class="sec2" open><summary>VFX shots <span>2</span></summary><table class="ft"><thead><tr><th>Shot</th><th>What</th><th>Who</th><th>Status</th><th>Due</th></tr></thead><tbody>{vf}</tbody></table><div class="gadd">+ VFX shot</div></details>'''+END
css=base+r"""
.ph .fx{font-weight:700;font-size:12.5px;border:1.5px solid #111;padding:3px 9px}.ph .fx b{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;margin-right:6px}.ph .in{border-bottom:1.5px solid var(--or)}
.lkc{display:flex;gap:14px;align-items:center;border:1.5px solid #111;padding:8px 12px;margin-bottom:12px;flex-wrap:wrap}.lkc b{font:600 19px "EB Garamond",serif}.lkc>span:nth-child(2){font-weight:900}.lkc .by{font-weight:700;font-size:12px}.lkc .b{margin-left:auto}
.tlw{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:16px;align-items:start}
.gt0{border:1px solid #111;background:#fff}
.gh,.gr{display:grid;grid-template-columns:200px 96px 44px 58px minmax(0,1fr);align-items:center}
.gh{background:#111;color:#fff;font-weight:900;font-size:11px;letter-spacing:.04em;text-transform:uppercase;height:30px}.gh>span{padding:0 8px}
.gh .gt{position:relative;height:30px;padding:0}.mo span{position:absolute;top:0;height:30px;line-height:30px;padding-left:6px;border-left:1px solid #555;font-size:11px}
.gbody{position:relative}.gov{position:absolute;left:398px;right:0;top:0;bottom:0;pointer-events:none;z-index:2}
.vl{position:absolute;top:0;bottom:0;border-left:2px solid #111}.vl i{position:absolute;bottom:4px;left:4px;font:900 10.5px Lato;font-style:normal;white-space:nowrap;background:#fff;padding:0 3px}
.vl.vls{border-left:3px solid var(--or)}.vl.vls i{right:6px;left:auto;top:4px;bottom:auto;color:#fff;background:var(--or);padding:1px 5px}
.slk{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(135deg,rgba(46,93,57,.10) 0 6px,transparent 6px 12px)}.slk i{position:absolute;top:26px;left:4px;font:900 11px Lato;font-style:normal;color:#2e5d39;white-space:nowrap}
.gl{font:600 15px "EB Garamond",serif;padding:6px 8px 2px;border-top:1px solid #111}
.gr{height:28px;border-top:1px solid #ece4d6;font-size:12.5px}.gr>span{padding:0 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gr.sel{background:var(--tint);box-shadow:inset 4px 0 0 var(--or)}.gr .hd{font-weight:900;letter-spacing:-1px;margin-right:6px;cursor:grab}
.gd{text-align:right}.gs{font-weight:700}.ph0{font-weight:900}
.gr .gt{position:relative;height:28px;padding:0;overflow:visible}
.bar{position:absolute;top:8px;height:12px}
.hol{position:absolute;top:8px;width:12px;height:12px;border:2px solid;background:#fff;transform:translateX(-1px)}
.hl{position:absolute;top:6px;margin-left:16px;font-weight:700;font-size:11px;white-space:nowrap}
.lock{position:absolute;top:6px;width:14px;height:14px;background:#111;transform:translateX(-7px) rotate(45deg)}.lkl{position:absolute;top:6px;margin-left:12px;font-weight:900;font-size:11.5px;white-space:nowrap}
.gadd{padding:8px 10px;border-top:1px solid #ece4d6;font-weight:900;font-size:12.5px;color:var(--or)}
.pn{border:1.5px solid #111;background:#fff;padding:0 14px 14px;display:flex;flex-direction:column;gap:9px}
.pnh{display:flex;justify-content:space-between;align-items:center;background:#111;color:#fff;margin:0 -14px;padding:10px 14px}.pnh b{font:600 19px "EB Garamond",serif}
.pn label{display:flex;flex-direction:column;gap:3px;font-weight:900;font-size:10.5px;letter-spacing:.05em;text-transform:uppercase}
.pn input,.pn select,.pn textarea{border:1.5px solid #111;padding:5px 7px;font:700 13px Lato;text-transform:none;letter-spacing:0}.pn textarea{min-height:54px}
.g2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}.g2 input,.g2 select{min-width:0;width:100%}.tk{display:inline-block;border:1.5px solid #111;padding:2px 7px;font-size:12px;text-transform:none;letter-spacing:0;margin-right:4px}.tk.add{border-style:dashed}
.bk{font-size:12.5px;text-transform:none;letter-spacing:0;font-weight:700}.bk u{margin-left:6px}.pnf{border-top:1px solid #ece4d6;padding-top:10px}
.chg{background:#fff;border:1.5px solid #111;border-left:6px solid #a3000f;padding:10px 14px;margin-bottom:14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}.chg .r{margin-left:auto;display:flex;gap:8px}
.cw{display:grid;grid-template-columns:260px minmax(0,1fr);gap:18px;align-items:start}
.cl{border:1px solid #111}.cu{padding:10px 12px;border-bottom:1px solid #ece4d6;display:flex;flex-direction:column;gap:2px}.cu b{font:600 17px "EB Garamond",serif}.cu span{font-weight:700;font-size:12px}.cu small{font-weight:900;font-size:11px;color:var(--or)}
.cu.on{background:var(--tint);box-shadow:inset 4px 0 0 var(--or)}
.ck{padding:10px 12px;border-top:1.5px solid #111;display:flex;flex-direction:column;gap:2px;font-size:12px}.ck b{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase}.ck span{font-weight:900}.ck small{font-weight:700}
.np2{background:#111;color:#fff;font:900 10.5px Lato;letter-spacing:.08em;text-transform:uppercase;padding:7px 12px}
.cdh{display:flex;align-items:baseline;gap:14px}.cdh h2{font:600 26px "EB Garamond",serif;margin:0}.lk{font-weight:700}.lk u{margin-left:6px;font-weight:900}.sp2{margin-left:auto;display:flex;gap:8px}
.cf{display:flex;gap:22px;flex-wrap:wrap;margin:8px 0 12px;font-weight:700;font-size:12.5px}.cf b{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;margin-right:5px}
.nb{display:flex;gap:10px;margin-bottom:10px}.sw{display:inline-flex;border:1.5px solid #111}.sw span{padding:4px 10px;font-weight:900;font-size:12px}.sw span+span{border-left:1.5px solid #111}.sw .on{background:#111;color:#fff}
.nadd{display:grid;grid-template-columns:170px minmax(0,1fr) auto;gap:8px;margin-bottom:12px}.nadd input{border:1.5px solid #111;padding:6px 8px;font:700 13px Lato}
.np{font:600 17px "EB Garamond",serif;border-bottom:1.5px solid #111;padding:10px 0 3px;margin-top:4px}
.nr{display:grid;grid-template-columns:78px minmax(0,1fr) 110px;gap:10px;padding:9px 0;border-bottom:1px solid #ece4d6;align-items:start;font-size:13px}
.nr .tc{font-weight:900;font-variant-numeric:tabular-nums}.nr .nt small{display:block;font-weight:700;font-size:11.5px;margin-top:2px}.nr .nt em{display:block;font-style:normal;margin-top:5px;padding:5px 8px;background:#eef3ee;border-left:3px solid #2e5d39;font-weight:700;font-size:12.5px}
.nr.ad .nt>:first-child{}.ak{display:inline-flex;gap:6px;align-items:center;font-weight:900;font-size:12px}
.bx{width:16px;height:16px;border:1.5px solid #111;background:#fff;display:inline-block;position:relative;cursor:pointer;flex:none}.bx.on{background:var(--or);border-color:var(--or)}
.bx.on:after{content:"";position:absolute;left:4px;top:0;width:4px;height:9px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}
.fw{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:22px;margin-top:10px}.fw h3{font:600 19px "EB Garamond",serif;margin:0 0 6px}
.pr{display:grid;grid-template-columns:minmax(0,1fr) 80px 70px 64px;gap:8px;align-items:center;padding:7px 0;border-bottom:1px solid #ece4d6;font-weight:700}.pr .u,.ri .u{text-decoration:underline;font-weight:900;font-size:12px}
.add2{padding:8px 0;font-weight:900;color:var(--or)}
.fq{display:grid;grid-template-columns:18px minmax(0,1fr) 16px;gap:8px;align-items:center;margin-bottom:6px}.fq input{border:1.5px solid #111;padding:5px 8px;font:700 13px Lato}.fq .hd{font-weight:900;letter-spacing:-1px}
.fp{margin-top:12px;border:1px solid #111;padding:14px 18px;background:#fff;box-shadow:4px 4px 0 #111}.fpt{font:600 18px "EB Garamond",serif;letter-spacing:.06em;margin-bottom:8px}.fpl{font-weight:700;margin-bottom:10px}.fpq{font-weight:700;margin-bottom:8px}.ln{border-bottom:1px solid #111;height:18px}
.hw{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:start}.hw .card2:last-child{grid-column:1/-1}
.card2{border:1px solid #111;background:#fff}.card2 h3{font:600 20px "EB Garamond",serif;margin:0;padding:10px 14px 6px}
.dr{display:grid;grid-template-columns:1.2fr .9fr 1.4fr .8fr;gap:8px;padding:8px 14px;border-top:1px solid #ece4d6;font-weight:700;font-size:12.5px}.dr.dh{background:#111;color:#fff;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase}
.cpy{display:flex;gap:10px;align-items:center;padding:10px 14px;border-top:1.5px solid #111}.cpy input{width:46px;border:1.5px solid #111;padding:4px 6px;font:900 14px Lato}.cpy small{font-weight:700}
.ct{width:100%;border-collapse:collapse}.ct th{background:#111;color:#fff;font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;padding:6px 10px;text-align:left}.ct td{padding:6px 10px;border-top:1px solid #ece4d6;font-weight:700}.ct td.c{text-align:center}.lw{color:#a3000f;font-weight:900;font-size:11.5px}
.ri{display:grid;grid-template-columns:28px minmax(0,1fr) 50px;gap:8px;align-items:center;padding:8px 14px;border-top:1px solid #ece4d6}.ri small{display:block;font-weight:700;font-size:11.5px}.ri.rh{background:#111;color:#fff;font-size:10.5px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;padding:5px 14px}
.sec2{border:1px solid #111;margin-bottom:14px;background:#fff}.sec2>summary{list-style:none;padding:10px 14px;font:600 19px "EB Garamond",serif;cursor:pointer}.sec2>summary span{font:900 12px Lato;margin-left:8px}
.ft{width:100%;border-collapse:collapse}.ft th{background:#111;color:#fff;font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;padding:6px 12px;text-align:left}.ft td{padding:8px 12px;border-top:1px solid #ece4d6;font-weight:700;vertical-align:top}.ft small{display:block;font-weight:700;font-size:11.5px}
.stt{display:inline-block;border:1.5px solid #111;padding:1px 7px;font-weight:900;font-size:11.5px}.stt.s1{background:#111;color:#fff}.stt.s2{background:var(--or);border-color:var(--or);color:#fff}
"""
Q={}
Q['tl']=f'''<div class="q"><b>1 · Timeline.</b> The starter steps for a Grad film short, already in order. Lanes run side by side after the lock. In this example the team has typed most lengths; three steps have none yet and show as a hollow square at the earliest day they could start. Two lines frame it: <b>Wrap</b> (the last shoot day) and your typed <b>Final screening</b>. The striped band is the time to spare, or "N days short" in red. Click a step to open it on the right.
<ol><li>Are <b>Days</b> calendar days or working days (weekends skipped, like the Timeline's guardrails)? I'd go with working days, and add a per-step tick for "runs over weekends" (a mix, or a render).</li>
<li>Should <b>steps be draggable on the chart</b> (dragging a bar sets a fixed start date, with its counted date shown beside it like the Production Timeline), or set from the panel only?</li>
<li>Rows are grouped into <b>lanes</b> (Picture, VFX, Color, Sound, Music, Finish). Do you want lanes collapsible, or always open?</li></ol></div>'''
Q['tl2']='''<div class="q"><b>2 · Unlocking after the lock.</b> If the Director or Producer unlocks picture, this bar shows at the top of every Post Schedule tab, and also on Music Cue Sheets and Credits once those are built. "Who's affected" lists the steps already started after the lock. <b>Do you want unlocking to ask "Are you sure?" first, or simply happen and show this bar?</b></div>'''
Q['cu']='''<div class="q"><b>3 · Cuts and notes.</b> Cuts are listed on the left, each with its link, runtime and who saw it. Notes are dated automatically; you can edit your own. The time column is optional ("General" when blank). The editor ticks Addressed and writes a Response, shown in green under the note. Switch between By person and By time in the cut, and between All and Open.
<ol><li><b>Time in the cut:</b> min:sec, which is what Vimeo, Drive and Frame.io show (e.g. 02:14). Or full timecode with frames (hours:minutes:seconds:frames), which is what the edit software shows?</li>
<li>Should a <b>new cut carry over the open notes</b> from the cut before it (marked "from Director's cut v2")? Or start empty?</li></ol></div>'''
Q['cu2']='''<div class="q"><b>4 · Same notes, by time in the cut.</b> General notes go last. Nothing to answer on this screen unless something looks wrong.</div>'''
Q['fb']='''<div class="q"><b>5 · Feedback screenings.</b> A screening has a date, time and the cut shown. It lists who was invited and who came, and you can type someone's answers back in. The form has six starter questions you can edit, reorder or delete, and it prints or downloads as a one-page PDF.
<ol><li>The starter questions are mine, written for a narrative short. Keep these, change them, or start with an empty form?</li>
<li>Should the form ask for the person's name, or stay anonymous with an optional name line (as shown)?</li></ol></div>'''
Q['ho']='''<div class="q"><b>6 · Hand-off.</b> Drives are named here, and the Camera Reports' Cards table then gets one column per drive (your yes earlier). A card on fewer drives than the typed number shows "2 of 3". "Editor receives" is read from the site, with a Sent tick for each item. It prints as the turnover sheet.
<ol><li><b>Last checked:</b> typed by hand, or ticked from a "Check drives" button that stamps today on all of them?</li>
<li>The <b>sound cards</b> (S001) sit in the same table as the camera cards. Keep them together, or split them into two tables?</li></ol></div>'''
Q['fi']='''<div class="q"><b>7 · Finishing.</b> Pickups follow your rules: no actor needed, crew from People or typed outside names (Ana Ruiz is outside the production), Requested → Approved → Scheduled → Shot, with only the Producer or Director approving. The ADR list checks each actor's availability. The VFX shot list links each row to its shot in the Shot List.
<ol><li>Should a pickup's date go on the <b>Schedule</b> as an extra shoot day (with a call sheet), or stay only here and on the Production Timeline?</li></ol></div>'''
SC=[('tl','1 · Timeline',TL),('tl2','2 · Unlock',TL2),('cu','3 · Cuts &amp; notes',CU),('cu2','4 · By time',CU2),('fb','5 · Feedback screening',FB),('ho','6 · Hand-off',HO),('fi','7 · Finishing',FI)]
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Grove · Post Schedule mock</title>
<meta name="claude:search" content="A clickable mock-up of a Post Schedule tool for a film production planning site: a timeline of post-production steps in lanes up to a final screening, cuts with dated and timed notes, a feedback screening form, a drive and card hand-off, and pickups, ADR and VFX lists. Seven screens with design questions above each.">
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Lato:wght@400;700;900&display=swap" rel="stylesheet">
<style>{css}</style></head><body>
<div class="mnav"><b>Post Schedule · mock</b>{''.join(f'<a href="#{k}">{t}</a>' for k,t,_ in SC)}</div>
{''.join(f'<section class="scr" id="{k}">{Q[k]}{h}</section>' for k,t,h in SC)}
<script>
const go=()=>{{const id=(location.hash||'#tl').slice(1);document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));document.querySelectorAll('.mnav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+id));scrollTo(0,0)}};
addEventListener('hashchange',go);go();
document.querySelectorAll('.bx').forEach(b=>b.addEventListener('click',()=>b.classList.toggle('on')));
</script></body></html>'''
open('design/post/mock.html','w').write(html)
print('slack',SLACK,'lock',S['PICTURE LOCK'],'fin',FIN)
