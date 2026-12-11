# Credits mock (Post-Production, Dec 11): python3 design/credits/gen.py  ->  design/credits/mock.html
# Chrome from the Post Schedule mock; page styles from the live Clearances css (grove-clear.js).
# Starting order: MasterClass "How to Order Movie Credits" (opening 16 cards, closing order) and StudioBinder's credits hierarchy.
s=open('design/post/mock.html').read()
base=s[s.index('<style>')+7:s.index('</style>')]
j=open('grove-clear.js').read();i=j.index('const css=`')+11;clcss=j[i:j.index('`',i)]
def e(t):return str(t).replace('&','&amp;').replace('<','&lt;')

# ---------- the sample's credits (Orchard Hours)
OPEN=[('','Hollow Creek Pictures presents',''),('','a film by','Max Reyes'),('T','ORCHARD HOURS',''),
 ('','','Tess Albright · Harold Brenner · Luz Cardenas'),('','Music by','Theo Lang'),('','Costume Designer','Wren Ali'),
 ('','Edited by','Rosa Ng'),('','Production Designer','Ada Quinn'),('','Director of Photography','Priya Kaur'),
 ('','Produced by','Arsh · Nell Park'),('','Written by','Max Reyes'),('','Directed by','Max Reyes')]
ENDC=[('Directed by','Max Reyes'),('Written by','Max Reyes'),('Produced by','Arsh · Nell Park'),('Director of Photography','Priya Kaur'),
 ('Production Designer','Ada Quinn'),('Edited by','Rosa Ng'),('Music by','Theo Lang'),('Costume Designer','Wren Ali')]
CAST=[('June','Tess Albright',''),('Walt','Harold Brenner',''),('Marisol','Luz Cardenas','conf'),('Regular','Gil Ostrow','')]
CREW=[('Production',[('1st Assistant Director','Leo Marsh',''),('2nd Assistant Director','Ivy Chen',''),('Script Supervisor','Ruth Okafor',''),('Production Assistant','Mo Diallo','role')]),
 ('Camera',[('1st Assistant Camera','Dev Shah',''),('2nd Assistant Camera','Kai Moreno','')]),
 ('Electric',[('Gaffer','Jo Kim',''),('Electrician','Theo Vance','name')]),
 ('Grip',[('Key Grip','Sal Romero',''),('Grip','Nia Brooks','')]),
 ('Sound',[('Sound Mixer','Omar Haddad',''),('Boom Operator','Lena Fox','')]),
 ('Props',[('Prop Master','Sam Cole','')]),('Hair & Makeup',[('Key Makeup','Bea Lindqvist','')]),
 ('Post-Production',[('Colorist','Ines Duarte',''),('Re-recording Mixer','Paul Weiss','')])]
MUSIC=[('“Night Swim”',['Written by Mara Halverson and Jonah Pike','Published by Low Tide Songs','Performed by The Shallows','Courtesy of Low Tide Records']),
 ('“Hush, Little Baby”',['Traditional','Arranged by Theo Lang'])]
THANKS=['Dale Hollis and Hollow Creek Orchard','Grip & Glow NYC','Lensworks Rentals','The Reyes family','Route 94 Farm Stand']
LEGAL=['Filmed on location in Warwick, New York','© 2027 Hollow Creek Pictures. All rights reserved.','The characters and events depicted in this film are fictitious. Any similarity to actual persons, living or dead, is purely coincidental.']
WHY={'conf':('Name to confirm','No credits name on her Info Form, so this is her legal name','Keep this name'),
     'name':('Name differs from form','Form: Theodore Vance','Use the form’s name'),
     'role':('Role differs from form','Form: Production Coordinator','Use the form’s role'),
     'dpr':('Worked with no credit','On the DPRs for Days 1–3 (Driver)','Add a credit')}

H='<span class="cr-h" title="Drag">⠿</span>'
def nm(n):return ''.join(f'<span class="cr-n" contenteditable>{e(x)}</span>' for x in n.split(' · ')) if n else ''
def row(role,names,flag='',why=False,cls='',ex=''):
    bad=' bad' if flag else ''
    r=f'<tr class="cr-r {cls}"><td class="cr-e{bad}"></td><td class="cr-hc">{H}</td><td class="cr-role"><span contenteditable>{e(role)}</span>{ex}</td><td class="cr-nm">{nm(names)}</td><td class="cr-x">✕</td></tr>'
    if flag and why:
        t,d,a=WHY[flag]
        r+=f'<tr class="cr-why"><td colspan="5"><b>{t}</b><span>{d}</span><button class="cl-btn">{a}</button><button class="cl-btn">Clear</button></td></tr>'
    return r
def table(body,add='+ Credit'):
    return f'<table class="cl-t cr-t"><colgroup><col style="width:8px"><col style="width:26px"><col style="width:42%"><col><col style="width:34px"></colgroup><tbody>{body}<tr><td></td><td></td><td colspan="3"><input class="cl-add" placeholder="{add}"></td></tr></tbody></table>'
def fold(t,cnt,body,open_=True,extra=''):
    return f'<details class="cl-g"{" open" if open_ else ""}><summary><span class="car">›</span><b>{t}</b><span class="cnt">{cnt}</span>{extra}</summary>{body}</details>'
def opening(why=False):
    b=''
    for k,(f,role,n) in enumerate(OPEN,1):
        if f=='T':b+=f'<tr class="cr-r cr-ti"><td class="cr-e"></td><td class="cr-hc">{H}</td><td class="cr-role" colspan="2"><span class="cr-tt">Title</span><b>ORCHARD HOURS</b></td><td></td></tr>'
        else:b+=row(role or 'Starring',n)
    return fold('Opening titles',f'{len(OPEN)} cards',table(b,'+ Card'))
def endcards():return fold('End cards',f'{len(ENDC)} cards',table(''.join(row(a,b) for a,b in ENDC),'+ Card'),open_=False)
def crawl(why=False,flagged_only=False):
    c=''.join(row(ch,a,f,why) for ch,a,f in CAST)
    sub=f'<tr class="cr-sub"><td colspan="5">Cast</td></tr>'+c
    for d,L in CREW:sub+=f'<tr class="cr-sub"><td colspan="5">{d}</td></tr>'+''.join(row(a,b,f,why) for a,b,f in L)
    sub+=f'<tr class="cr-sub"><td colspan="5">Music</td></tr>'+''.join(f'<tr class="cr-r"><td class="cr-e"></td><td class="cr-hc">{H}</td><td class="cr-role" colspan="2"><b>{t}</b>{"".join(f"<div>{x}</div>" for x in L)}</td><td></td></tr>' for t,L in MUSIC)
    sub+=f'<tr class="cr-sub"><td colspan="5">Legal</td></tr>'+''.join(f'<tr class="cr-r"><td class="cr-e"></td><td class="cr-hc">{H}</td><td class="cr-role" colspan="2" contenteditable>{e(x)}</td><td class="cr-x">✕</td></tr>' for x in LEGAL)
    return fold('Crawl','42 lines',table(sub))
def thanks():
    b=''.join(f'<tr class="cr-r"><td class="cr-e"></td><td class="cr-hc">{H}</td><td class="cr-role" colspan="2" contenteditable>{e(t)}</td><td class="cr-x">✕</td></tr>' for t in sorted(THANKS))
    return fold('Thanks',f'{len(THANKS)}',table(b,'+ Thanks'))
def notcred(open_=False):
    b='<tr class="cr-r"><td class="cr-e bad"></td><td></td><td class="cr-role">Driver</td><td class="cr-nm"><span class="cr-n">Gus Patel</span></td><td><a class="cl-a">Restore</a></td></tr>'
    if open_:b+=f'<tr class="cr-why"><td colspan="5"><b>Worked with no credit</b><span>On the DPRs for Days 1–3</span><button class="cl-btn">Restore</button><button class="cl-btn">Clear</button></td></tr>'
    return fold('Not credited','1',f'<table class="cl-t cr-t"><colgroup><col style="width:8px"><col style="width:26px"><col style="width:42%"><col><col style="width:70px"></colgroup><tbody>{b}</tbody></table>',open_=open_)

SIDE=lambda pg:''.join(f'<a class="{"on" if t==pg else ""}">{t}</a>' for t in ['Credit List','Promised','Sign-Off'])
def APP(pg,panel=False):
    return f'''<div class="app"><div class="top"><span class="mk"><i></i>The Grove</span><span class="crumb">Sample · Orchard Hours<span>/</span>Credits</span><span class="r"><button>Script Desk</button><button>Shot Plot</button><button>Settings</button></span></div>
<div class="stg"><span>Development ✓</span><span>Pre-Production ✓</span><span>Physical Production ✓</span><span class="on">● Post-Production</span><span>Distribution</span></div>
<div class="tools"><span>Post Schedule</span><span class="on">Credits</span><span>Clearances &amp; Releases</span><span>Budget &amp; Books</span><span>Production Timeline</span><span>People</span></div>
<div class="body cr-b{' pnl' if panel else ''}"><div class="side"><h4>Credits</h4>{SIDE(pg)}<h4>Share</h4><a class="{"on" if pg=="Print" else ""}">Print</a></div><div class="main"><div class="cl">'''
def END(panel=''):return f'</div></div>{f"<aside class=cr-pn>{panel}</aside>" if panel else ""}</div></div>'
CHIP='<span class="cr-st">Draft</span>'
def top(h1='Credit List',chip=CHIP,btns='<button class="cl-btn">Preview</button><button class="cl-btn o">Export ▾</button>',extra='',sumry=True):
    sm='<div class="cl-sum"><span><b>12</b>opening cards</span><span><b>8</b>end cards</span><span><b>42</b>crawl lines</span><span><label class="cr-len"><b><input value="1:40"></b>credits length (min:sec)</label></span><span class="bad"><b>4</b>need something</span></div>' if sumry else ''
    return f'<div class="cl-top"><h1>{h1}</h1>{chip}<div class="sp">{btns}</div></div>{sm}{extra}'

S1=APP('Credit List')+top()+opening()+endcards()+crawl()+thanks()+notcred()+END()
S2=APP('Credit List')+top()+fold('Opening titles','12 cards','',open_=False)+endcards()+crawl(why=True)+thanks()+notcred(open_=True)+END()

# 3 · add a credit (typed or from People) + export menu
ADD='''<div class="cr-pop"><div class="cr-pt">New credit in Crawl · Camera</div><label><span>Role</span><input value="Steadicam Operator"></label><label><span>Name</span><input value="Ja"></label>
<div class="cr-sug"><div><b>Jacob Ames</b> People · Camera Operator</div><div><b>Jada Wells</b> People · Production Assistant</div><div class="t">Use “Ja” as typed</div></div></div>'''
EXP='''<div class="cr-menu"><div>Word (.docx)</div><div>PDF</div><div>Text (.txt) · role and name tab-separated</div><div>Copy text</div></div>'''
camera=f'<tr class="cr-sub"><td colspan="5">Camera</td></tr>'+row('1st Assistant Camera','Dev Shah')+row('2nd Assistant Camera','Kai Moreno')
S3=APP('Credit List')+top(btns=f'<button class="cl-btn">Preview</button><span class="cr-ex"><button class="cl-btn o">Export ▾</button>{EXP}</span>')+fold('Opening titles','12 cards','',open_=False)+fold('End cards','8 cards','',open_=False)+fold('Crawl','42 lines',f'<table class="cl-t cr-t"><colgroup><col style="width:8px"><col style="width:26px"><col style="width:42%"><col><col style="width:34px"></colgroup><tbody>{camera}<tr><td></td><td></td><td colspan="3" style="position:relative"><input class="cl-add" value="Steadicam Operator">{ADD}</td></tr></tbody></table>')+END()

# 4 · the preview (screen) and 5 · the Word / PDF export (paper)
def card(role,n,title=False):
    if title:return f'<div class="pv-c pv-title">ORCHARD HOURS</div>'
    ns=''.join(f'<div class="pv-name">{x}</div>' for x in n.split(' · ')) if n else ''
    return f'<div class="pv-c">{f"<div class=pv-role>{e(role)}</div>" if role else ""}{ns}</div>'
def crawlrows(dark=True):
    r=''.join(f'<tr><td>{ch}</td><td>{a}</td></tr>' for ch,a,_ in CAST)
    out=f'<div class="pv-hd">Cast</div><table class="pv-cr">{r}</table>'
    for d,L in CREW:out+=f'<table class="pv-cr">'+''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a,b,_ in L)+'</table>'
    out+='<div class="pv-hd">Music</div>'+''.join(f'<div class="pv-mu"><div>{t}</div>{"".join(f"<div>{x}</div>" for x in L)}</div>' for t,L in MUSIC)
    out+='<div class="pv-hd">Thanks</div>'+''.join(f'<div class="pv-th">{t}</div>' for t in sorted(THANKS))
    out+=''.join(f'<div class="pv-lg">{x}</div>' for x in LEGAL)
    return out
PV=''.join(card(r,n,f=='T') for f,r,n in OPEN[:4])
S4=f'''<div class="pv"><div class="pv-bar"><b>Preview</b><span class="on">Opening titles</span><span>End cards</span><span>Crawl</span><span class="sp"></span><button>Close</button></div>
<div class="pv-scr"><div class="pv-lbl">Opening titles · cards 1–4 of 12</div><div class="pv-cards">{PV}</div><div class="pv-lbl">Crawl</div><div class="pv-crawl">{crawlrows()}</div></div></div>'''
S5=f'''<div class="dx"><div class="dx-p"><div class="dx-h">Orchard Hours · Credits · v1 · Dec 18, 2026</div><div class="dx-s">Opening titles</div>{''.join(f'<div class="dx-c"><span class="dx-k">{k}</span>{card(r,n,f=="T")}</div>' for k,(f,r,n) in enumerate(OPEN[:6],1))}</div>
<div class="dx-p"><div class="dx-h">Orchard Hours · Credits · v1 · Dec 18, 2026</div><div class="dx-s">Crawl</div><div class="dx-cr">{crawlrows(False)}</div></div></div><div class="dx-f">ORCHARD_HOURS_Credits_v1_2026-12-18.docx</div>'''

# 6 · Music piece panel: the three new credit fields
PANEL='''<div class="clp"><div class="hd"><input class="nm" value="Night Swim"><button class="cl-btn">✕</button></div>
<div class="chips"><span class="cl-sc s3">Cleared</span><a class="cl-a">Open in Clearances</a></div>
<details><summary>Written and published by</summary></details><details><summary>Cues</summary></details>
<details open><summary>Credits</summary><div class="g1"><label><span>Performed by</span><input value="The Shallows"></label><label><span>Courtesy of</span><input value="Low Tide Records"></label><label><span>License wording</span><textarea rows="3" placeholder="Exact wording from the license, if it gives one"></textarea></label></div>
<div class="cr-mpv"><b>In the credits</b><div>“Night Swim”</div><div>Written by Mara Halverson and Jonah Pike</div><div>Published by Low Tide Songs</div><div>Performed by The Shallows</div><div>Courtesy of Low Tide Records</div></div></details><details><summary>Notes</summary></details></div>'''
MROWS=''.join(f'<tr class="r{" on" if n=="Night Swim" else ""}"><td><b>{n}</b></td><td>{s}</td><td>{w}</td><td class="n">{c}</td></tr>' for n,s,w,c in [('Orchard Hours (Main Theme)','Original score','Theo Lang',2),('Hush, Little Baby','Public domain','Traditional · arr. Theo Lang',1),('Night Swim','Licensed','Mara Halverson, Jonah Pike',1)])
S6=APP('Music',True).replace('<h4>Credits</h4>'+SIDE('Music'),'<h4>Clearances &amp; Releases</h4>'+''.join(f'<a class="{"on" if t=="Music" else ""}">{t}</a>' for t in ['Releases','Clearances','Music','Permits','Forms'])).replace('<span class="on">Credits</span><span>Clearances &amp; Releases</span>','<span>Credits</span><span class="on">Clearances &amp; Releases</span>').replace('/</span>Credits','/</span>Clearances &amp; Releases')+'<div class="cl-top"><h1>Music</h1></div>'+fold('Pieces','3 in the cut',f'<table class="cl-t"><thead><tr><th>Piece</th><th>Source</th><th>Written by</th><th class="n">Cues</th></tr></thead><tbody>{MROWS}</tbody></table>')+END(PANEL)

# 7 · Promised
PR=[('Deal memo','Gaffer · Jo Kim','“Gaffer”','in'),('Deal memo','Sound Mixer · Omar Haddad','“Production Sound Mixer”','miss'),
 ('Location agreement','Hollow Creek Orchard','Thanks: “Dale Hollis and Hollow Creek Orchard”','in'),('Vendor','Lensworks Rentals','Thanks','in'),
 ('Music license','Night Swim','Credit lines as licensed','in'),('Financing Plan','Warwick Arts Council grant','“Made with support from the Warwick Arts Council”','miss'),
 ('Your requirement','Tisch Graduate Film (asked by: faculty advisor)','End card: school logo + “A Tisch Graduate Film Production”','logo')]
def prow(src,who,w,st):
    tag={'in':'<span class="cl-sc s3">In the list</span>','miss':'<span class="cl-sc s1">Missing</span><button class="cl-btn">Add to list</button>','logo':'<span class="cl-sc s1">Missing</span><button class="cl-btn">Add to list</button>'}[st]
    return f'<tr class="cr-r"><td class="cr-e{" bad" if st!="in" else ""}"></td><td>{src}</td><td><b>{who}</b></td><td>{w}</td><td class="cr-tg">{tag}</td></tr>'
LOGO='<tr><td class="cr-e bad"></td><td><b>Tisch Graduate Film logo</b></td><td><label class="cr-ck"><input type="checkbox"> File in hand</label></td><td><label class="cr-ck"><input type="checkbox" checked> Permission in hand</label></td><td><button class="cl-btn">Upload</button></td></tr>'
S7=APP('Promised')+top('Promised',chip='',btns='<button class="cl-btn o">+ Requirement</button>',sumry=False)+'<div class="cl-sum"><span><b>7</b>promised</span><span><b>4</b>in the list</span><span class="bad"><b>3</b>missing</span></div>'+fold('Promised','7',f'<table class="cl-t"><colgroup><col style="width:8px"><col style="width:150px"><col style="width:26%"><col><col style="width:220px"></colgroup><thead><tr><th></th><th>From</th><th>Who</th><th>Wording</th><th></th></tr></thead><tbody>{"".join(prow(*p) for p in PR)}</tbody></table>')+fold('Logos','1',f'<table class="cl-t"><colgroup><col style="width:8px"><col><col style="width:170px"><col style="width:200px"><col style="width:100px"></colgroup><tbody>{LOGO}</tbody></table>')+END()

# 8 · Sign-Off, changed since signed
SIG=lambda who,r,d:f'<div class="sg"><div class="sg-l">{r}</div><div class="sg-s">{who}</div><div class="sg-d">Signed {d}</div></div>'
BAR='''<div class="cr-bar"><div class="cr-bh"><b>Changed since v1 was signed</b><span>1 added · 1 changed</span></div>
<table class="cl-t"><tbody><tr><td class="cr-k a">Added</td><td><b>Crawl · Camera</b> · Steadicam Operator · Jacob Ames</td></tr><tr><td class="cr-k c">Changed</td><td><b>Crawl · Electric</b> · Theo Vance → Theodore Vance</td></tr></tbody></table>
<div class="cr-bt"><button class="cl-btn o">Sign v2</button></div></div>'''
S8=APP('Sign-Off')+top('Sign-Off',chip='<span class="cr-st s">v1 signed Dec 18</span>',btns='',sumry=False)+BAR+fold('v1 · Dec 18, 2026','Signed by both',f'<div class="sg-w">{SIG("Arsh","Producer","Dec 18, 2026 · 4:12 PM")}{SIG("Max Reyes","Director","Dec 18, 2026 · 4:20 PM · in person")}</div><div class="sg-o"><a class="cl-a">Open v1</a></div>')+END()

# 9 · Print
PRN=[('Final credits','Opening titles, end cards and crawl, as they read','Word · PDF · Text · Copy'),('Approval copy','The full list with signature lines for producer and director','PDF'),
 ('Short list for a festival','Cut to the limits you type: cast, producers, titles, names','Word · PDF · Copy'),('Press-kit credits','Key credits as one block','Word · Copy'),('Logo checklist','Every logo with file and permission','PDF')]
S9=APP('Print')+top('Print',chip='',btns='',sumry=False)+'<div class="pr-l">'+''.join(f'<label class="pr-i"><input type="checkbox" {"checked" if k==0 else ""}><div><b>{a}</b><span>{b}</span></div><em>{c}</em></label>' for k,(a,b,c) in enumerate(PRN))+'''</div>
<div class="pr-cap"><b>Short list limits</b><label>Principal cast <input value="6"></label><label>Producers <input value="6"></label><label>Titles <input value="10"></label><label>Names <input value="24"></label></div>
<div class="pr-b"><label class="cr-ck"><input type="checkbox"> Watermark</label><button class="cl-btn o">Download</button></div>'''+END()

# 10 · phone
PH=''.join(f'<div class="ph-r{" bad" if f else ""}"><span class="cr-h">⠿</span><div><div class="ph-ro">{a}</div><div class="ph-n">{b}</div></div></div>' for a,b,f in [('June','Tess Albright',''),('Walt','Harold Brenner',''),('Marisol','Luz Cardenas','x'),('Regular','Gil Ostrow',''),('1st Assistant Director','Leo Marsh',''),('2nd Assistant Director','Ivy Chen',''),('Script Supervisor','Ruth Okafor',''),('Production Assistant','Mo Diallo','x')])
S10=f'''<div class="ph"><div class="top"><span class="mk"><i></i>The Grove</span></div><div class="ph-tabs"><span class="on">Credit List</span><span>Promised</span><span>Sign-Off</span><span>Print</span></div><div class="cl" style="padding:14px">
<div class="cl-top"><h1 style="font-size:28px">Credit List</h1><span class="cr-st">Draft</span></div><div class="cl-sum" style="gap:16px"><span><b>62</b>credits</span><span class="bad"><b>4</b>need something</span></div>
<div class="ph-seg"><span>Opening</span><span>End cards</span><span class="on">Crawl</span><span>Thanks</span></div>{PH}<div class="ph-bt"><button class="cl-btn">Preview</button><button class="cl-btn o">Export ▾</button></div></div></div>'''

css=base+clcss+'''
.main .cl{border:0}.cr-b{grid-template-columns:184px 1fr}.cr-b.pnl{grid-template-columns:184px minmax(0,1fr) 440px}
.cr-st{font:900 11px Lato,sans-serif;letter-spacing:.05em;text-transform:uppercase;border:1.5px solid #111;padding:2px 8px}.cr-st.s{background:#111;color:#fff}
.cr-t td{vertical-align:middle}.cr-e{padding:0!important;cursor:pointer}.cr-e.bad{box-shadow:inset 6px 0 0 #b00012}
.cr-h{cursor:grab;font-size:15px;color:#111}.cr-hc{padding:0 2px!important;text-align:center}
.cr-role [contenteditable],.cr-role[contenteditable]{outline:0;border-bottom:1px dashed transparent}.cr-role [contenteditable]:hover,.cr-role[contenteditable]:hover{border-bottom-color:#111}
.cr-role div{font-weight:400}.cr-nm{font-weight:900}.cr-n{display:inline-block;margin-right:14px;border-bottom:1px dashed transparent}.cr-n:hover{border-bottom-color:#111}
.cr-x{text-align:center;font-weight:900;cursor:pointer}
.cr-ti td{background:#111!important;color:#fff}.cr-ti .cr-h{color:#fff}.cr-tt{font:900 10px Lato;letter-spacing:.08em;text-transform:uppercase;border:1.5px solid #fff;padding:1px 6px;margin-right:12px}.cr-ti b{font:600 18px "EB Garamond",serif;letter-spacing:.08em}
.cr-sub td{font:900 10.5px Lato,sans-serif;letter-spacing:.07em;text-transform:uppercase;padding:12px 16px 4px 44px!important;border-bottom:1.5px solid #111!important;background:transparent!important}
.cr-why td{border-top:1px dashed #b00012!important;padding:7px 16px 9px 44px!important;font-size:13px;background:#fff}.cr-why b{color:#b00012;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;margin-right:10px}.cr-why span{margin-right:14px}.cr-why .cl-btn{margin-right:6px;padding:3px 10px}
.cr-len input{width:52px;font:900 20px Lato;border:0;border-bottom:1.5px solid #111;background:transparent;padding:0}
.cr-pop{position:absolute;left:0;top:40px;z-index:5;width:380px;background:#fff;border:1.5px solid #111;box-shadow:0 10px 24px rgba(0,0,0,.2);padding:12px;display:flex;flex-direction:column;gap:8px}.cr-pt{font-weight:900}.cr-pop label span{display:block;font-size:10.5px;font-weight:900;letter-spacing:.06em;text-transform:uppercase}.cr-pop input{width:100%;box-sizing:border-box;border:1.5px solid #111;padding:6px}
.cr-sug div{padding:6px 4px;border-top:1px solid #ece4d6}.cr-sug div:first-child{background:#f6ece3}.cr-sug .t{font-weight:700}
.cr-ex{position:relative}.cr-menu{position:absolute;right:0;top:36px;z-index:5;width:300px;background:#fff;border:1.5px solid #111;box-shadow:0 10px 24px rgba(0,0,0,.2)}.cr-menu div{padding:9px 12px;font-weight:900;border-top:1px solid #ece4d6}.cr-menu div:first-child{border:0;background:#f6ece3}
.pv{max-width:1100px;margin:0 auto;background:#000;color:#fff;box-shadow:0 8px 30px rgba(0,0,0,.25)}.pv-bar{display:flex;gap:6px;align-items:center;padding:10px 14px;border-bottom:1px solid #333}.pv-bar b{font:600 18px "EB Garamond",serif;margin-right:12px}.pv-bar span{border:1.5px solid #fff;padding:3px 10px;font-weight:900;font-size:12px}.pv-bar span.on{background:#fff;color:#000}.pv-bar .sp{flex:1;border:0}.pv-bar button{background:#000;color:#fff;border:1.5px solid #fff;padding:4px 12px;font-weight:900}
.pv-scr{padding:30px 40px 50px}.pv-lbl{font:900 10.5px Lato;letter-spacing:.08em;text-transform:uppercase;border-bottom:1px solid #444;padding-bottom:6px;margin:10px 0 18px}
.pv-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:34px}.pv-c{aspect-ratio:16/9;border:1px solid #333;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:Lato;padding:8px}
.pv-role{font-size:11px;letter-spacing:.14em;text-transform:uppercase;margin-bottom:6px}.pv-name{font-size:15px;letter-spacing:.06em;text-transform:uppercase;font-weight:700}.pv-title{font:600 24px "EB Garamond",serif;letter-spacing:.18em}
.pv-crawl{max-width:620px;margin:0 auto;font-family:Lato}.pv-hd{text-align:center;font-size:12px;letter-spacing:.16em;text-transform:uppercase;margin:26px 0 10px;font-weight:900}
.pv-cr{width:100%;border-collapse:collapse;margin:0 0 16px}.pv-cr td{width:50%;padding:2px 10px;font-size:13.5px}.pv-cr td:first-child{text-align:right;letter-spacing:.04em}.pv-cr td:last-child{font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.pv-mu{text-align:center;font-size:13px;margin-bottom:14px}.pv-mu div:first-child{font-weight:700}.pv-th{text-align:center;font-size:13.5px}.pv-lg{text-align:center;font-size:11.5px;margin-top:16px}
.dx{display:flex;gap:28px;justify-content:center;flex-wrap:wrap}.dx-p{width:520px;min-height:700px;background:#fff;color:#111;padding:44px 50px;box-shadow:0 8px 30px rgba(0,0,0,.18)}.dx-h{font-size:10px;border-bottom:1px solid #111;padding-bottom:6px;margin-bottom:18px}.dx-s{font:600 20px "EB Garamond",serif;margin-bottom:10px}
.dx .pv-c{aspect-ratio:auto;border:0;padding:12px 0;color:#111}.dx-c{position:relative;border-bottom:1px solid #e5dccd}.dx-k{position:absolute;left:0;top:12px;font-size:10px;font-weight:900}
.dx-cr{color:#111}.dx .pv-cr td{font-size:12px}.dx-f{text-align:center;margin-top:14px;font-size:11px;font-weight:700}
.g1{display:flex;flex-direction:column;gap:10px;margin-top:10px}.g1 span{display:block;font-size:10.5px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;margin-bottom:3px}.g1 input,.g1 textarea{width:100%;box-sizing:border-box;border:1.5px solid #c9c0b0;padding:6px 8px;font:13px Lato}
.cr-mpv{margin-top:14px;border:1px solid #ddd6c9;padding:10px 12px;text-align:center}.cr-mpv b{display:block;text-align:left;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px}.cr-mpv div:nth-child(2){font-weight:900}
.cr-tg{white-space:nowrap}.cr-tg .cl-btn{margin-left:8px;padding:3px 10px}.cr-ck{display:inline-flex;gap:6px;align-items:center;font-weight:700}
.cr-bar{background:#fff;border:1.5px solid #111;border-left:6px solid #bd5103;padding:12px 16px;display:flex;flex-direction:column;gap:10px}.cr-bh{display:flex;gap:14px;align-items:baseline}.cr-bh b{font:600 18px "EB Garamond",serif}.cr-k{width:110px;font-weight:900;font-size:11px;letter-spacing:.05em;text-transform:uppercase}.cr-k.a{color:#12501a}.cr-k.c{color:#bd5103}
.sg-w{display:flex;gap:40px;padding:18px 20px}.sg{flex:1;max-width:360px}.sg-l{font:900 10.5px Lato;letter-spacing:.07em;text-transform:uppercase}.sg-s{font:italic 600 30px "EB Garamond",serif;border-bottom:1.5px solid #111;padding:6px 0}.sg-d{font-size:12px;font-weight:700;margin-top:4px}.sg-o{padding:0 20px 16px}
.pr-l{background:#fff;border:1px solid #ddd6c9}.pr-i{display:flex;gap:12px;align-items:center;padding:12px 16px;border-bottom:1px solid #ece4d6}.pr-i div{flex:1}.pr-i span{display:block;font-size:12.5px}.pr-i em{font-style:normal;font-weight:900;font-size:12px}
.pr-cap{display:flex;gap:16px;align-items:center;flex-wrap:wrap;background:#fff;border:1px solid #ddd6c9;padding:12px 16px}.pr-cap label{font-weight:700}.pr-cap input{width:44px;border:1.5px solid #111;padding:4px;margin-left:4px}.pr-b{display:flex;gap:14px;justify-content:flex-end;align-items:center}
.ph{width:390px;margin:0 auto;background:#fff;border:1px solid #111;box-shadow:0 8px 30px rgba(0,0,0,.18);min-height:780px}.ph .top{height:46px}.ph-tabs{display:flex;overflow-x:auto;border-bottom:1.5px solid #111}.ph-tabs span{padding:10px 12px;font-weight:900;white-space:nowrap}.ph-tabs .on{color:#bd5103;box-shadow:inset 0 -3px 0 #bd5103}
.ph-seg{display:flex;border:1.5px solid #111;margin-bottom:6px}.ph-seg span{flex:1;text-align:center;padding:7px 2px;font-weight:900;font-size:12.5px}.ph-seg span+span{border-left:1.5px solid #111}.ph-seg .on{background:#111;color:#fff}
.ph-r{display:flex;gap:10px;align-items:center;border-bottom:1px solid #ece4d6;padding:9px 4px 9px 10px}.ph-r.bad{box-shadow:inset 5px 0 0 #b00012}.ph-ro{font-size:12.5px}.ph-n{font-weight:900}.ph-bt{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}
'''
Q={}
Q['c1']='''<div class="q"><b>1 · Credit List.</b> It builds itself from People, the DPRs, Post Schedule and Music. The starting order follows the standard order (MasterClass and StudioBinder): opening cards run from the company to the director, end cards repeat director → costume designer, and the crawl runs cast, then crew by department, then music, thanks and legal lines. Drag any line within a section or into another. Click a role or name to retype it. ✕ moves a person to <b>Not credited</b>, never out of People. The black <b>Title</b> line is the film's title card: drag it wherever you want it, including into the end cards. Cards with nobody in them aren't made (no casting director here, so no Casting card).
<ol><li>The full standard opening runs 12 cards here, which is long for a 15-minute short. Start every production with the <b>full standard order</b>, or start shorts with a <b>short opening</b> (company, "a film by", title) and everything else moved to the end cards?</li>
<li>When you retype someone's name here, should it also update their credits name in <b>People</b> (one name everywhere), or change it only in Credits?</li></ol></div>'''
Q['c2']='''<div class="q"><b>2 · Flags.</b> A red left edge means the row needs something. Click the edge to see why, then fix it in one click or <b>Clear</b> it. A cleared flag stays cleared until the thing behind it changes again (for example, a new DPR). Here: Marisol has no credits name on her form, so it's her legal name to confirm; Theo Vance's form says Theodore; Mo Diallo's form says a different role; Gus Patel is on three DPRs but was removed. Nothing to answer unless something looks wrong.</div>'''
Q['c3']='''<div class="q"><b>3 · Adding a credit and exporting.</b> "+ Credit" (or "+ Card", "+ Thanks") at the end of any section asks for a role and a name. As you type the name, it suggests people from People; anything else stays as typed. Export offers Word, PDF, plain text (role and name separated by a tab so they paste into titling software) and Copy. Nothing to answer unless something looks wrong.</div>'''
Q['c4']='''<div class="q"><b>4 · Preview.</b> White on black, the way credits read on screen. Each opening card is its own frame and the crawl is two columns: role on the left, name on the right. It's still text only: no motion, and the title designer sets the real look.
<ol><li>Is this close enough to a real credits list, or should the preview roll the crawl like it would play?</li></ol></div>'''
Q['c5']='''<div class="q"><b>5 · Word / PDF export.</b> The same layout on paper, black on white, with card numbers in the margin so the title designer knows where each card breaks. Every page carries a small header with the version and date.
<ol><li>Cards stacked down the page like this, or <b>one card per page</b>?</li></ol></div>'''
Q['c6']='''<div class="q"><b>6 · The new Credits fields on a Music piece</b> (your yes to C). Performed by and Courtesy of add their lines. When License wording is filled in, it replaces the built lines word for word. The box underneath shows how the piece will read in the credits. Nothing to answer unless something looks wrong.</div>'''
Q['c7']='''<div class="q"><b>7 · Promised.</b> Every credit owed, where the promise came from, and whether it's in the list yet. It clears itself when it is; "Add to list" puts it in the right section. <b>+ Requirement</b> is yours to write (for example the school's end card: wording, logo, placement, who asked). Logos get file and permission checkboxes. A union line appears only when your agreement has one (Micro-Budget has none).
<ol><li>Should a promise also count as met when the wording is only <b>close</b> (like "Sound Mixer" vs "Production Sound Mixer"), or only on an exact match?</li></ol></div>'''
Q['c8']='''<div class="q"><b>8 · Sign-Off.</b> Producer and director sign, with a saved signature or Sign in person. Signing saves v1. Any change after that brings up this bar listing what changed, and those rows get Added / Changed tags until v2 is signed. Nothing to answer unless something looks wrong.</div>'''
Q['c9']='''<div class="q"><b>9 · Print.</b> Tick one or several and download. If more than one file comes out, they download as a ZIP. You type the short-list limits per festival. I didn't build presets in, since Festival Plan comes later.
<ol><li>Keep the short-list limits typed, or save each festival's limits so you can pick them next time?</li></ol></div>'''
Q['c10']='''<div class="q"><b>10 · Phone.</b> The sections become a segmented control and each credit is a row you can drag. Nothing to answer unless something looks wrong.</div>'''
SC=[('c1','1 · Credit List',S1),('c2','2 · Flags',S2),('c3','3 · Add + export',S3),('c4','4 · Preview',S4),('c5','5 · Word / PDF',S5),('c6','6 · Music fields',S6),('c7','7 · Promised',S7),('c8','8 · Sign-Off',S8),('c9','9 · Print',S9),('c10','10 · Phone',S10)]
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Grove · Credits mock</title>
<meta name="claude:search" content="A clickable mock-up of a Credits tool for a film production site: the credit list with opening cards, end cards and crawl, flags, adding credits, a black screen preview, the Word export, music credit fields, promised credits, sign-off and print. Ten screens with design questions above each.">
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Lato:wght@400;700;900&display=swap" rel="stylesheet">
<style>{css}</style></head><body>
<div class="mnav"><b>Credits · mock</b>{''.join(f'<a href="#{k}">{t}</a>' for k,t,_ in SC)}</div>
{''.join(f'<section class="scr" id="{k}">{Q[k]}{h}</section>' for k,t,h in SC)}
<script>
const go=()=>{{const id=(location.hash||'#c1').slice(1);document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));document.querySelectorAll('.mnav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+id));scrollTo(0,0)}};
addEventListener('hashchange',go);go();
</script></body></html>'''
open('design/credits/mock.html','w').write(html)
print('ok',len(html))
