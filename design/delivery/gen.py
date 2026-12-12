# Delivery Checklist mock (Dec 12): python3 design/delivery/gen.py  ->  design/delivery/mock.html
# Chrome and styles from the Credits mock (live Clearances css). Sample: Orchard Hours.
# Agreed Dec 8 (7:55 PM) + Dec 12 (1:45 PM, item 14): tabs Deliveries · Assets · Paperwork · Press Kit · Archive; Print.
s=open('design/credits/mock.html').read()
base=s[s.index('<style>')+7:s.index('</style>')]
def e(t):return str(t).replace('&','&amp;').replace('<','&lt;')
def fold(t,cnt,body,open_=True,extra='',cls=''):
    return f'<details class="cl-g {cls}"{" open" if open_ else ""}><summary><span class="car">›</span><b>{t}</b><span class="cnt">{cnt}</span>{extra}</summary>{body}</details>'
ST={'need':'<span class="dl-st need">Needed</span>','ready':'<span class="dl-st ready">Ready</span>','sent':'<span class="dl-st sent">Sent</span>',
    'acc':'<span class="dl-st acc">Accepted</span>','rej':'<span class="dl-st rej">Rejected</span>','nn':'<span class="dl-st nn">Not needed</span>',
    'ok':'<span class="cl-sc s3">Signed</span>','up':'<span class="cl-sc s3">Uploaded</span>','gen':'<span class="cl-sc s3">Made on site</span>'}
TABS=['Deliveries','Assets','Paperwork','Press Kit','Archive']
def SIDE(pg):return ''.join(f'<a class="{"on" if t==pg else ""}">{t}</a>' for t in TABS)
def APP(pg):
    return f'''<div class="app"><div class="top"><span class="mk"><i></i>The Grove</span><span class="crumb">Sample · Orchard Hours<span>/</span>Delivery Checklist</span><span class="r"><button>Script Desk</button><button>Shot Plot</button><button>Settings</button></span></div>
<div class="stg"><span>Development ✓</span><span>Pre-Production ✓</span><span>Physical Production ✓</span><span class="on">● Post-Production</span><span class="on">● Distribution</span></div>
<div class="tools"><span>Post Schedule</span><span>Credits</span><span>Clearances &amp; Releases</span><span>Rights &amp; Chain of Title</span><span class="on">Delivery Checklist</span><span>Budget &amp; Books</span><span>Production Timeline</span></div>
<div class="body"><div class="side"><h4>Delivery</h4>{SIDE(pg)}<h4>Share</h4><a class="{"on" if pg=="Print" else ""}">Print</a></div><div class="main"><div class="cl">'''
END='</div></div></div></div>'
def top(h1,btns=''):return f'<div class="cl-top"><h1>{h1}</h1><div class="sp">{btns}</div></div>'
CLEARED='<div class="rt-cf"><span class="rt-cfl">Cleared for</span><b>Festivals and online</b><span class="rt-op">3 items open</span></div>'

# ---------- 1 Deliveries: list of recipients, one open
DLV=[('NYU Final Screening','Apr 30, 2027','9 of 12 ready',1,True),('Cast & crew copies','May 14, 2027','0 of 2 ready',0,False)]
def dcard(n,due,cnt,warn,on):
    return f'<div class="dl-card{" on" if on else ""}"><b>{n}</b><span>Due {due}</span><span>{cnt}</span>{"<em>1 to fix</em>" if warn else ""}</div>'
ROWS=[ # item, recipient's spec (typed), points to, status, gap
 ('Screening master','ProRes 422 HQ · 1920×1080 · 23.976 · stereo','Asset · Final master v3','ready',''),
 ('DCP','SMPTE · unencrypted · 2K flat','Asset · DCP v3','need','Made from Picture lock 2 · the lock is now Picture lock 3'),
 ('SDH captions','.srt · English','Asset · Captions v3','ready',''),
 ('Poster','PDF · 24×36 in','Asset · Poster final','sent',''),
 ('Stills','3 · JPEG · 300 dpi','Asset · Stills selects','ready','Link missing'),
 ('Synopsis','Short (50 words)','Press Kit · Short synopsis','acc',''),
 ('Final credits','Text','Credits · v2 signed','ready',''),
 ('Music cue sheet','PDF','Clearances › Music · sent Apr 2','ready',''),
 ('Chain of title','Summary','Rights · Chain summary','ready',''),
 ('Releases & licences','All signed','Clearances & Releases · 11 papers','ready',''),
 ('Producer Role (NYU)','Signed','Clearances & Releases','ready',''),
 ('Runtime form','NYU form, typed','Your own row · upload','need',''),
]
def drow(i,spec,pt,st,gap,why=False):
    r=f'<tr class="cr-r"><td class="cr-e{" bad" if gap else ""}"></td><td><b>{e(i)}</b></td><td><input class="dl-in" value="{e(spec)}"></td><td><a class="cl-a">{e(pt)}</a></td><td>{ST[st]}</td><td class="cr-x">✕</td></tr>'
    if gap and why:r+=f'<tr class="cr-why"><td colspan="6"><b>Check</b><span>{e(gap)}</span><button class="cl-btn">Open in Assets</button><button class="cl-btn o">Clear</button></td></tr>'
    return r
def dtable(why=False):
    return '<table class="cl-t"><colgroup><col style="width:8px"><col style="width:20%"><col><col style="width:28%"><col style="width:96px"><col style="width:30px"></colgroup><thead><tr><th></th><th>Item</th><th>Their requirement</th><th>Comes from</th><th>Status</th><th></th></tr></thead><tbody>'+\
        ''.join(drow(*r,why=why) for r in ROWS)+'<tr><td></td><td colspan="5"><input class="cl-add" placeholder="+ Item"></td></tr></tbody></table>'
HEAD='''<div class="dl-hd"><div class="dl-ht"><input class="nm" value="NYU Final Screening"><span class="dl-meta">Due <input type="date" value="2027-04-30"> · Recipient folder <a class="cl-a">drive.google.com/…/NYU Final</a></span></div>
<div class="dl-ha"><button class="cl-btn">Save as template</button><button class="cl-btn o">Download ▾</button></div></div>'''
SENT=fold('Sent log','2','<table class="cl-t"><thead><tr><th>Date</th><th>What</th><th>How</th><th>Submission</th><th>Reply</th></tr></thead><tbody><tr><td>Apr 2</td><td>Poster</td><td>Recipient folder</td><td>1</td><td>—</td></tr><tr><td>Mar 28</td><td>Synopsis</td><td>Email to Prof. Hale</td><td>1</td><td>Accepted Mar 30</td></tr><tr><td colspan="5"><input class="cl-add" placeholder="+ Log a send"></td></tr></tbody></table>',open_=False)
LIST='<div class="dl-list">'+''.join(dcard(*d) for d in DLV)+'<div class="dl-card add">+ Delivery</div></div>'
S1=APP('Deliveries')+top('Deliveries','<button class="cl-btn">Compare</button>')+CLEARED+LIST+HEAD+dtable()+SENT+END
S2=APP('Deliveries')+top('Deliveries','<button class="cl-btn">Compare</button>')+CLEARED+LIST+HEAD+dtable(why=True)+END

# ---------- 3 new delivery: built-in item names, ticked
NAMES=[('Picture',['Screening master','Mezzanine file','DCP','Textless master','Trailer']),('Sound',['Stereo mix','5.1 mix','M&E','Stems']),
 ('Text on screen',['SDH captions','Closed captions','Subtitles','Dialogue list']),('Publicity',['Poster','Key art','Stills','Behind-the-scenes stills','Synopsis','Director’s statement','Bios','Technical sheet','Press kit']),
 ('Paper',['Final credits','Music cue sheet','Music licences','Chain of title','Releases & licences','Producer Role (NYU)','Cast & crew list','QC report','E&O certificate','Title report','Copyright registration'])]
CK='checked'
TICK={'Screening master','DCP','SDH captions','Poster','Stills','Synopsis','Final credits','Music cue sheet','Chain of title','Releases & licences','Producer Role (NYU)'}
NEW='<div class="dl-new"><div class="g2 rt-g"><label><span>Recipient</span><input value="NYU Final Screening"></label><label><span>Due</span><input type="date" value="2027-04-30"></label><label><span>Start from</span><select class="rt-sel"><option>Blank</option><option>My template · NYU Final</option></select></label></div>'+\
  ''.join(f'<div class="dl-grp"><h5>{g}</h5><div class="rt-roles">{"".join(f"<label class=cr-ck><input type=checkbox {CK if n in TICK else ""}> {e(n)}</label>" for n in ns)}</div></div>' for g,ns in NAMES)+\
  '<div class="dl-grp"><input class="cl-add" placeholder="+ Your own item"></div><div class="rt-add"><button class="cl-btn o">Create delivery</button></div></div>'
S3=APP('Deliveries')+top('New delivery')+NEW+END

# ---------- 4 Compare: every recipient side by side
CMP=[('Screening master','ProRes 422 HQ · 1080 · 23.976','H.264 · 1080 · 23.976'),('DCP','SMPTE · unencrypted','—'),('SDH captions','.srt','—'),('Stills','3 · JPEG · 300 dpi','—'),('Final credits','Text','—'),('M&E','—','—')]
S4=APP('Deliveries')+top('Compare')+'<table class="cl-t dl-cmp"><thead><tr><th>Item</th><th>NYU Final Screening</th><th>Cast &amp; crew copies</th><th>Versions to make</th></tr></thead><tbody>'+\
  ''.join(f'<tr><td><b>{e(a)}</b></td><td>{e(b)}</td><td>{e(c)}</td><td class="dl-v">{2 if (b!="—" and c!="—" and b!=c) else (1 if (b!="—" or c!="—") else 0)}</td></tr>' for a,b,c in CMP)+'</tbody></table>'+\
  ''+END

# ---------- 5 Assets
AS=[('Final master','Picture lock 3','ProRes 422 HQ','1920×1080','23.976','Stereo','12:48','drive.google.com/…/OH_Final_v3.mov','Max Reyes · Apr 9',''),
    ('DCP','Picture lock 2','SMPTE · unencrypted','2K flat','24','5.1','12:51','Lab drive · shelf B','Nell Park · Mar 30','Made from Picture lock 2'),
    ('Captions','Picture lock 3','.srt SDH','—','23.976','—','12:48','drive.google.com/…/OH_SDH_v3.srt','Max Reyes · Apr 9',''),
    ('Poster','—','PDF','24×36 in','—','—','—','drive.google.com/…/OH_Poster.pdf','',''),
    ('Stills selects','—','JPEG · 300 dpi','—','—','—','—','','','Link missing')]
def arow(n,cut,c,res,fps,au,rt,where,chk,gap):
    sp=' · '.join(x for x in [c,res,fps if fps=='—' else fps+' fps',au,rt] if x!='—')
    return f'<tr class="cr-r"><td class="cr-e{" bad" if gap else ""}"></td><td><b>{n}</b><div class="rt-d">{cut}</div></td><td>{sp}</td><td class="dl-w">{f"<a class=cl-a>{where}</a>" if where else "<input class=dl-in placeholder=Link>"}</td><td>{chk}</td></tr>'
ATAB='<table class="cl-t dl-as"><colgroup><col style="width:8px"><col style="width:20%"><col><col style="width:30%"><col style="width:120px"></colgroup><thead><tr><th></th><th>Asset · cut</th><th>Facts</th><th>Where it lives</th><th>Checked</th></tr></thead><tbody>'+\
  ''.join(arow(*a) for a in AS)+'<tr><td></td><td colspan="4"><input class="cl-add" placeholder="+ Asset"></td></tr></tbody></table>'
CHK=['No burn-ins, bars, slates or watermarks','Frame rate never converted or mixed','Picture and sound in sync start to end','Not upscaled from a smaller source','Captions in sync, SDH, spelled right','Title identical on title card, metadata and artwork','Runtime within every limit that applies (12:48, NYU limit 15:00)','Made from the current picture lock','Audio channels mapped as the recipient asks']
PANEL='<div class="clp dl-p"><div class="hd"><input class="nm" value="Final master"></div><div class="chips"><span class="rt-k">Picture lock 3 · ProRes 422 HQ</span></div><details open><summary>Check before sending · 8 of 9</summary><div class="dl-ck">'+\
  ''.join(f'<label class="cr-ck"><input type="checkbox" {"checked" if i!=4 else ""}> {e(c)}</label>' for i,c in enumerate(CHK))+'<input class="cl-add" placeholder="+ Check"></div></details><details><summary>Used in</summary><div class="dl-ck">NYU Final Screening · Screening master</div></details></div>'
S5=APP('Assets')+top('Assets')+'<div class="dl-two"><div>'+ATAB+'</div>'+PANEL+'</div>'+END

# ---------- 6 Paperwork
PW_SITE=[('Chain of title summary','Rights & Chain of Title','gen','Cleared for festivals and online · 3 open'),('Music cue sheet','Clearances › Music','gen','ASCAP · sent Apr 2'),('Final credits','Credits','gen','v2 · signed by producer and director'),
 ('Releases & licences','Clearances & Releases','ok','11 of 12 signed'),('Location agreements','Locations','ok','2 of 2'),('Producer Role (NYU)','Clearances & Releases','ok','Signed Jan 6'),('Cast & crew list','People','gen','')]
PW_UP=[('QC report','','need'),('E&O certificate','','nn'),('Title report','','nn'),('Copyright registration','Rights › Registrations','nn'),('Dialogue list','','nn')]
def pr(n,src,t,d):return f'<tr class="cr-r"><td class="cr-e"></td><td><b>{n}</b></td><td><a class="cl-a">{src}</a></td><td>{ST[t]}</td><td>{d}</td></tr>'
def pu(n,src,t):
    act='<button class="cl-btn s">Upload</button>' if not src else f'<a class="cl-a">{src}</a>'
    return f'<tr class="cr-r"><td class="cr-e"></td><td><b>{n}</b></td><td>{act}</td><td><select class="dl-sel {t}"><option>{"Needed" if t=="need" else "Not needed"}</option><option>Needed</option><option>In hand</option><option>Not needed</option></select></td><td></td></tr>'
COLS='<colgroup><col style="width:8px"><col style="width:24%"><col style="width:26%"><col style="width:130px"><col></colgroup>'
EO='<div class="g2 rt-g"><label><span>Insurer</span><input></label><label><span>Named insured</span><input></label><label><span>Additional insureds</span><input></label><label><span>Limit per claim / aggregate</span><input></label><label><span>Deductible</span><input></label><label><span>Term</span><input></label><label><span>Territory</span><input></label><label><span>Certificate</span><button class="cl-btn s">Upload</button></label></div>'
S6=APP('Paperwork')+top('Paperwork','<button class="cl-btn o">Download ▾</button>')+\
  fold('From the site','7',f'<table class="cl-t">{COLS}<tbody>'+''.join(pr(*r) for r in PW_SITE)+'</tbody></table>')+\
  fold('Uploaded here','1 needed',f'<table class="cl-t">{COLS}<tbody>'+''.join(pu(*r) for r in PW_UP)+'<tr><td></td><td colspan="4"><input class="cl-add" placeholder="+ Paper"></td></tr></tbody></table>')+\
  fold('E&amp;O','Not needed',EO,open_=False)+END

# ---------- 7 Press Kit
TXT=[('Logline','A girl who sorts apples at her grandfather’s orchard spends one last harvest deciding whether to stay.'),('Short synopsis',''),('Long synopsis',''),('Director’s statement','')]
TECH=[('Runtime','12:48'),('Aspect ratio','2.39:1'),('Sound','Stereo'),('Language','English'),('Country','United States'),('Year','2027'),('Shot on','ARRI Alexa Mini')]
PK=fold('Text','1 of 4',''.join(f'<div class="dl-tx"><label>{a}</label><textarea rows="{2 if a=="Logline" else 3}">{e(b)}</textarea><span class="dl-wc">{len(b.split()) if b else 0} words</span></div>' for a,b in TXT))+\
   fold('Bios','2 of 4','<table class="cl-t"><colgroup><col style="width:8px"><col style="width:24%"><col><col style="width:30%"></colgroup><tbody>'+''.join(f'<tr class="cr-r"><td class="cr-e"></td><td><b>{n}</b></td><td>{r}</td><td>{"Written" if w else "<a class=cl-a>Write</a>"}</td></tr>' for n,r,w in [('Max Reyes','Director',1),('Arsh Sekhon','Producer',1),('Tess Albright','June',0),('Harold Brenner','Walt',0)])+'<tr><td></td><td colspan="3"><input class="cl-add" placeholder="+ Person from People"></td></tr></tbody></table>')+\
   fold('Technical sheet','7','<div class="g2 rt-g">'+''.join(f'<label><span>{a}</span><input value="{b}"></label>' for a,b in TECH)+'</div>',open_=False)+\
   fold('Credit block','from Credits','<div class="dl-ck">Written by Max Reyes · Produced by Arsh Sekhon · June Tess Albright · Walt Harold Brenner …</div>',open_=False)+\
   fold('Screenings &amp; awards','0','<div class="rt-add"><input class="cl-add" placeholder="+ Screening or award"></div>',open_=False)+\
   fold('Files','3 linked','<table class="cl-t"><colgroup><col style="width:8px"><col style="width:24%"><col><col style="width:30%"></colgroup><tbody>'+''.join(f'<tr class="cr-r"><td class="cr-e{" bad" if not l else ""}"></td><td><b>{n}</b></td><td>{c}</td><td>{f"<a class=cl-a>{l}</a>" if l else "<input class=dl-in placeholder=Link>"}</td></tr>' for n,c,l in [('Still 01','June on the ladder · Photo: Ada Kim','drive.google.com/…/still01.jpg'),('Still 02','Walt in the barn · Photo: Ada Kim','drive.google.com/…/still02.jpg'),('Poster','','drive.google.com/…/OH_Poster.pdf'),('Trailer','','')])+'<tr><td></td><td colspan="3"><input class="cl-add" placeholder="+ File by link"></td></tr></tbody></table>')+\
   fold('Contact','','<div class="g2 rt-g"><label><span>Name</span><input value="Arsh Sekhon"></label><label><span>Email</span><input></label></div>',open_=False)
S7=APP('Press Kit')+top('Press Kit','<button class="cl-btn o">Download ▾</button>')+PK+END

# ---------- 8 Archive
AR=[('Final master','ProRes 422 HQ · Picture lock 3',['Shuttle drive A · Arsh','Drive B · Max'],'Apr 12'),('DCP','Unencrypted','[ ]',''),('Final mix','Stereo WAV',['Shuttle drive A · Arsh'],'Apr 12'),('Captions','.srt',['Shuttle drive A · Arsh'],'Apr 12'),('Project files','Premiere project + media',['Drive B · Max'],'Apr 12'),('Paperwork','Delivery paper ZIP',['Arsh’s Drive'],'Apr 12')]
def arch(n,d,w,c):
    ws=w if isinstance(w,list) else []
    short=len(ws)<2
    return f'<tr class="cr-r"><td class="cr-e{" bad" if short else ""}"></td><td><b>{n}</b></td><td>{d}</td><td>{"<br>".join(ws) if ws else "<input class=dl-in placeholder=Where>"}</td><td>{len(ws)} of 2</td><td>{c or "—"}</td></tr>'
S8=APP('Archive')+top('Archive','<button class="cl-btn">Check copies</button>')+'<div class="rt-card"><div class="rt-ck"><span>Copies to keep</span><input class="dl-n" value="2"></div></div>'+\
  '<table class="cl-t"><colgroup><col style="width:8px"><col style="width:16%"><col style="width:24%"><col><col style="width:70px"><col style="width:100px"></colgroup><thead><tr><th></th><th>Kept</th><th>What</th><th>Where each copy is</th><th>Copies</th><th>Last checked</th></tr></thead><tbody>'+''.join(arch(*a) for a in AR)+'<tr><td></td><td colspan="5"><input class="cl-add" placeholder="+ Kept item"></td></tr></tbody></table>'+END

# ---------- 9 Print
PRN=[('Delivery checklist','One recipient: every item, its requirement, where it comes from, status, links live','PDF'),('Delivery paper','The recipient’s paper items from the site plus uploaded PDFs, with the checklist on top','PDF · ZIP'),
     ('Asset list','Every asset with its facts and where it lives','PDF'),('Paperwork index','Every paper, where it comes from, status','PDF'),('Press kit','Text, technical sheet, credit block, file links','PDF · Word')]
S9=APP('Print')+top('Print')+'<table class="cl-t rt-pr"><tbody>'+''.join(f'<tr><td><b>{a}</b><div class="rt-d">{b}</div></td><td class="rt-fb">{"".join(f"<button class=cl-btn>{x}</button>" for x in c.split(" · "))}</td></tr>' for a,b,c in PRN)+'</tbody></table>'+\
  '''<div class="rt-paper"><div class="rp-h"><b>Orchard Hours</b><span>Delivery · NYU Final Screening · due Apr 30, 2027</span></div>
<div class="rp-o">Cleared for: <b>Festivals and online</b> · <b>9 of 12 ready</b> · <span class="rp-bad">2 needed</span></div>
<table class="rp-t"><thead><tr><th>Item</th><th>Requirement</th><th>Where</th><th>Status</th></tr></thead><tbody>'''+\
  ''.join(f'<tr><td>{a}</td><td>{b}</td><td><u>{c}</u></td><td class="{"rp-bad" if d=="Needed" else ""}">{d}</td></tr>' for a,b,c,d in [('Screening master','ProRes 422 HQ · 1080 · 23.976','OH_Final_v3.mov','Ready'),('DCP','SMPTE · unencrypted · 2K flat','Lab drive · shelf B','Needed'),('SDH captions','.srt · English','OH_SDH_v3.srt','Ready'),('Final credits','Text','In this PDF','Ready'),('Music cue sheet','PDF','In this PDF','Ready')])+\
  '</tbody></table><div class="rp-f">ORCHARD_HOURS_Delivery_NYU Final Screening_2027-04-20.pdf</div></div>'+END

# ---------- phone
PH=''.join(f'<div class="ph-r{" bad" if g else ""}"><div><div class="ph-ro">{a}</div><div class="ph-n">{b}</div></div><span style="margin-left:auto">{ST[c]}</span></div>' for a,b,c,g in [('Screening master','Final master v3','ready',0),('DCP','Made from an old lock','need',1),('SDH captions','Captions v3','ready',0),('Poster','Poster final','sent',0),('Stills','Link missing','ready',1),('Synopsis','Press Kit','acc',0)])
S10=f'''<div class="ph"><div class="top"><span class="mk"><i></i>The Grove</span></div><div class="ph-tabs"><span class="on">Deliveries</span><span>Assets</span><span>Paperwork</span><span>Press Kit</span><span>Archive</span></div><div class="cl" style="padding:14px"><div class="rt-cf ph-cf"><span class="rt-cfl">Cleared for</span><b>Festivals and online</b></div><select class="rt-sel" style="width:100%;margin-top:10px"><option>NYU Final Screening · due Apr 30</option></select>{PH}</div></div>'''

Q={}
Q['d1']='''<div class="q"><b>1 · Deliveries.</b> One card per recipient across the top. Opening one shows its items: the item name, their requirement typed in, where it comes from (an asset, a paper or the Press Kit), and its status, which runs Needed → Ready → Sent → Accepted or Rejected. Paper items set themselves to Ready once the paper is signed or made on the site. Files are set by hand. The <b>Cleared for</b> line from Rights sits on top. The sent log is folded at the bottom, and you fill it in. The Grove never sends anything.
<ol><li>Should recipients be cards across the top (as here), or a list in the side menu under Deliveries?</li><li>Status: one dropdown per row (as here), or click to step forward and right-click to go back?</li></ol></div>'''
Q['d2']='''<div class="q"><b>2 · A row with a problem.</b> The red edge works like Credits and Rights. Click it to see what's wrong, a button to fix it where it lives, and Clear. Here, the DCP was made from an older picture lock. Nothing to answer unless something looks wrong.</div>'''
Q['d3']='''<div class="q"><b>3 · New delivery.</b> The built-in item names are grouped. You tick what the recipient asks for, and "+ Your own item" covers anything else. "Start from" offers your saved templates. No specs are built in, so you type them on the next screen.
<ol><li>Are these five groups and names right? Add or cut any.</li></ol></div>'''
Q['d4']='''<div class="q"><b>4 · Compare.</b> Every recipient side by side, with the number of different versions you'd need to make. This is where you'd catch "make M&amp;E and textless during the mix and color". It only matters once you have two or more recipients.
<ol><li>Keep Compare as a button on Deliveries, or drop it until you have more than NYU?</li></ol></div>'''
Q['d5']='''<div class="q"><b>5 · Assets.</b> Each finished file is listed once: which cut it came from, its format, size, frame rate, audio, runtime, a typed link or location, and who checked it. The Grove holds none of these files. Opening an asset shows its check-before-sending list, which starts from the recipients' published rejection reasons plus the always-checks, and you can add or remove items. The cut list comes from Post Schedule › Cuts.
<ol><li>One check list per asset (as here), or one list per delivery?</li></ol></div>'''
Q['d6']='''<div class="q"><b>6 · Paperwork.</b> The top group is read from the site and never retyped. Uploads cover papers with no other home. The legal list comes from the Pocket Lawyer deliverables, and E&amp;O, title report, copyright registration and dialogue list start as Not needed. The E&amp;O log stays folded until it's set to Needed. Nothing to answer unless something looks wrong.</div>'''
Q['d7']='''<div class="q"><b>7 · Press Kit.</b> Text typed once, with a word count (no limits built in). Bios for anyone you add from People. The technical sheet starts filled from the site (runtime from Post Schedule, year, language), and you can edit it. The credit block is read from Credits. Files are by link only, with a caption and credit per still. Screenings and awards are typed here until Festival Plan is built, then they move there.
<ol><li>Should bios start with the director, producer and leads already listed, or empty?</li></ol></div>'''
Q['d8']='''<div class="q"><b>8 · Archive.</b> You type the number of copies to keep per production (same field as Post Schedule's footage copies). Each kept item lists where every copy is. A row with fewer copies than the number gets a red edge. "Check copies" stamps today's date, like "Check drives".
<ol><li>Should the named drives from Post Schedule › Hand-off be offered here as places, or typed fresh?</li></ol></div>'''
Q['d9']='''<div class="q"><b>9 · Print.</b> Per-row format buttons, the same as Credits and Rights. "Delivery paper" builds one PDF with the recipient's paper items from the site and the uploaded PDFs, plus a ZIP. Links stay live in every download. The NYU checklist is shown below.
<ol><li>Should the delivery paper ZIP also go into the Wrap Book ZIP, like the chain binder?</li></ol></div>'''
Q['d10']='''<div class="q"><b>10 · Phone.</b> Tabs become a segmented control, the recipient is a picker, and the items are a list with their status. Nothing to answer unless something looks wrong.</div>'''
SC=[('d1','1 · Deliveries',S1),('d2','2 · A problem',S2),('d3','3 · New delivery',S3),('d4','4 · Compare',S4),('d5','5 · Assets',S5),('d6','6 · Paperwork',S6),('d7','7 · Press Kit',S7),('d8','8 · Archive',S8),('d9','9 · Print',S9),('d10','10 · Phone',S10)]

rs=open('design/rights/gen.py').read()
rcss=rs[rs.index("css=base+'''")+12:rs.index("'''\nhtml=")]
css=base+rcss+'''
.dl-list{display:flex;gap:10px;flex-wrap:wrap}
.dl-card{border:1.5px solid #111;background:#fff;padding:10px 14px;display:flex;flex-direction:column;gap:2px;min-width:200px;font-size:13px;cursor:pointer}
.dl-card b{font:600 19px "EB Garamond",serif}.dl-card em{font-style:normal;font-weight:900;color:#b3261e}
.dl-card.on{border-color:#bd5103;box-shadow:4px 4px 0 #bd5103}.dl-card.add{justify-content:center;font-weight:900;border-style:dashed}
.dl-hd{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap;border-bottom:2px solid #111;padding-bottom:8px}
.dl-ht .nm{font:600 26px "EB Garamond",serif;border:0;background:transparent;padding:0;width:100%}
.dl-meta{font-size:13px}.dl-meta input{font:inherit;border:1.5px solid #c9c0b0;padding:2px 4px}.dl-ha{margin-left:auto;display:flex;gap:8px}
.dl-in{font:inherit;font-size:13px;border:1.5px solid transparent;background:transparent;padding:3px 4px;width:100%}.dl-in:hover,.dl-in:focus{border-color:#c9c0b0;background:#fff}
.dl-st{display:inline-block;font:900 11px Lato,sans-serif;padding:3px 8px;border:1.5px solid #111;white-space:nowrap}
.dl-st.need{background:#fff}.dl-st.ready{background:#fde7c8}.dl-st.sent{background:#bd5103;color:#fff;border-color:#bd5103}.dl-st.acc{background:#1f7a3a;color:#fff;border-color:#1f7a3a}.dl-st.rej{background:#b3261e;color:#fff;border-color:#b3261e}.dl-st.nn{background:#fff;border-style:dashed}
.dl-new{border:1.5px solid #111;background:#fff}.dl-grp{padding:4px 16px 8px}.dl-grp h5{font:900 11px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase;margin:8px 0 0}
.dl-cmp td{padding:8px 10px}.dl-v{font:900 16px Lato,sans-serif;text-align:center}.dl-note{font-weight:700}
.dl-two{display:grid;grid-template-columns:1fr 330px;gap:14px;align-items:start}.dl-p{max-width:none}
.dl-ck{display:flex;flex-direction:column;gap:6px;padding:10px 14px;font-size:13px}.dl-ck label{display:flex!important;gap:8px;align-items:flex-start;text-align:left;justify-content:flex-start}.dl-ck label input{margin-top:2px;flex:none;width:auto!important}.dl-ck label{grid-template-columns:none!important;font-weight:400}.dl-w{word-break:break-all}
.dl-sel{font:inherit;font-size:12.5px;border:1.5px solid #111;padding:3px 4px;background:#fff}.dl-sel.need{border-color:#b3261e}.dl-sel.nn{border-style:dashed}
.dl-tx{padding:8px 16px;display:grid;grid-template-columns:150px 1fr 70px;gap:10px;align-items:start}.dl-tx label{font-weight:900;font-size:13px;padding-top:6px}.dl-tx textarea{font:inherit;font-size:13.5px;border:1.5px solid #c9c0b0;padding:6px;resize:vertical}.dl-wc{font-size:12px;padding-top:6px}
.dl-n{font:600 22px "EB Garamond",serif;width:50px;border:1.5px solid #c9c0b0;padding:0 6px}.dl-sm{font-size:12.5px}
@media(max-width:900px){.dl-two{grid-template-columns:1fr}}
'''
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Grove · Delivery Checklist mock</title>
<meta name="claude:search" content="A clickable mock-up of a Delivery Checklist tool for a film production site: deliveries per recipient with item status, a new-delivery picker, compare recipients, assets with check-before-sending, paperwork, press kit, archive copies, print, and phone. Ten screens with design questions above each.">
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Lato:wght@400;700;900&display=swap" rel="stylesheet">
<style>{css}</style></head><body>
<div class="mnav"><b>Delivery · mock</b>{''.join(f'<a href="#{k}">{t}</a>' for k,t,_ in SC)}</div>
{''.join(f'<section class="scr" id="{k}">{Q[k]}{h}</section>' for k,t,h in SC)}
<script>
const go=()=>{{const id=(location.hash||'#d1').slice(1);document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));document.querySelectorAll('.mnav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+id));scrollTo(0,0)}};
addEventListener('hashchange',go);go();
</script></body></html>'''
open('design/delivery/mock.html','w').write(html)
print('ok',len(html))
