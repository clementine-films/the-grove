# Music tab mock (Clearances & Releases, Dec 11): python3 design/music/gen.py  ->  design/music/mock.html
# Chrome comes from the Post Schedule mock; the page itself uses the live Clearances styles (grove-clear.js css).
s=open('design/post/mock.html').read()
base=s[s.index('<style>')+7:s.index('</style>')]
j=open('grove-clear.js').read();i=j.index('const css=`')+11;clcss=j[i:j.index('`',i)]

def mmss(t):return f'{t//60:02d}:{t%60:02d}'
def hms(t):return f'{t//3600}:{(t%3600)//60:02d}:{t%60:02d}'
# pieces: id -> (name, source, licence status 1 To do 2 Planned 3 Cleared, temp/final, rows [(role, first, last, publisher, society, share)])
P={
 'mt':('Orchard Hours (Main Theme)','Original score',3,'Final',[('Composer','Theo','Lang','','ASCAP',100),('Publisher','','','Theo Lang Music','ASCAP',100)]),
 'md':('Morning Drive','Library',2,'Final',[('Composer','Pat','Ferris','','BMI',100),('Publisher','','','Stockroom Audio Publishing','BMI',100)]),
 'bl':('Barn Light','Original score',3,'Final',[('Composer','Theo','Lang','','ASCAP',100),('Publisher','','','Theo Lang Music','ASCAP',100)]),
 'sg':('Shall We Gather at the River','Public domain',3,'Final',[('Composer','Robert','Lowry','','PD',None),('Arranger','Theo','Lang','','ASCAP',100),('Publisher','','','Theo Lang Music','ASCAP',100)]),
 'ns':('Night Swim','Licensed',3,'Final',[('Composer','Mara','Halverson','','BMI',50),('Composer','Jonah','Pike','','BMI',50),('Publisher','','','Low Tide Songs','BMI',100)]),
 'lo':('Lights Out','Licensed',1,'Temp',[('Composer','','','','Unknown',None)]),
 'rp':('Record player song','Licensed',2,'',[]),
}
# cues in film order: (piece, usage, in sec, out sec)
C=[('mt','MT',0,48),('md','BI',72,100),('bl','BI',185,260),('sg','VV',340,382),('ns','BV',430,535),('bl','BI',570,602),('lo','BI',660,690),('mt','ET',792,892)]
UL={'BI':'Background Instrumental','BV':'Background Vocal','VI':'Visual Instrumental','VV':'Visual Vocal','MT':'Main Title Theme','ET':'End Title Theme','Logo':'Logo'}
TOT=sum(b-a for _,_,a,b in C)
ST={1:('s1','To do'),2:('s2','Planned'),3:('s3','Cleared')}
def tag(st):c,t=ST[st];return f'<span class="cl-sc {c}">{t}</span>'
def cuerows(mark=None,sel=None):
    r=''
    for n,(p,u,a,b) in enumerate(C,1):
        nm,src,st,tf,_=P[p];m=(mark or {}).get(n,'')
        flags=('<span class="cl-tg">Temp in the cut</span>' if tf=='Temp' else '')+('<span class="cl-tg">Shares unknown</span>' if p=='lo' else '')
        r+=f'''<tr class="r{' on' if sel==n else ''}{' mu-ch' if m else ''}"><td class="n">{n}</td><td><b>{nm}</b>{flags}{f'<span class="mu-new">{m}</span>' if m else ''}</td><td><span class="mu-u">{u}</span><span class="mu-uw"> {UL[u]}</span></td><td class="n">{hms(a)}</td><td class="n">{hms(b)}</td><td class="n"><b>{mmss(b-a)}</b></td><td>{tag(st)}</td></tr>'''
    return r
def cues(mark=None,sel=None,extra=''):
    return f'''<details class="cl-g" open><summary><span class="car">›</span><b>Cues</b><span class="cnt">{len(C)} · {mmss(TOT)} (min:sec) of music</span></summary><div class="cl-ox"><table class="cl-t"><colgroup><col style="width:46px"><col><col class="mcu" style="width:230px"><col class="mci" style="width:104px"><col class="mci" style="width:104px"><col class="mcn" style="width:140px"><col style="width:104px"></colgroup>
<thead><tr><th class="n">#</th><th>Cue</th><th>Usage</th><th class="n">In (h:mm:ss)</th><th class="n">Out (h:mm:ss)</th><th class="n">Length (min:sec)</th><th>License</th></tr></thead><tbody>{cuerows(mark,sel)}{extra}
<tr><td></td><td colspan="6"><input class="cl-add" placeholder="+ Cue: type a piece’s name"></td></tr></tbody></table></div></details>'''
def pieces(sel=None):
    use={};[use.setdefault(p,[]).append(n) for n,(p,*_) in enumerate(C,1)]
    r=''
    for k,(nm,src,st,tf,rows) in P.items():
        if k not in use:continue
        who=', '.join(f'{a} {b}'.strip() for ro,a,b,pu,so,sh in rows if ro in('Composer','Arranger') and (a or b)) or '<span class="cl-tg">No writer yet</span>'
        r+=f'<tr class="r{" on" if sel==k else ""}"><td><b>{nm}</b></td><td>{src}</td><td>{who}</td><td class="n">{len(use[k])}</td><td>{tag(st)}</td></tr>'
    nic=''.join(f'<tr class="r"><td><b>{P[k][0]}</b><span class="cl-tg a">Not in the cut</span></td><td>{P[k][1]}</td><td></td><td class="n">0</td><td>{tag(P[k][2])}</td></tr>' for k in P if k not in use)
    return f'''<details class="cl-g" open><summary><span class="car">›</span><b>Pieces</b><span class="cnt">{len(use)} in the cut · 1 not</span></summary><div class="cl-ox"><table class="cl-t"><colgroup><col><col class="mps" style="width:150px"><col class="mpw" style="width:250px"><col style="width:64px"><col style="width:104px"></colgroup>
<thead><tr><th>Piece</th><th>Source</th><th>Written by</th><th class="n">Cues</th><th>License</th></tr></thead><tbody>{r}{nic}<tr><td colspan="5"><input class="cl-add" placeholder="+ Piece"></td></tr></tbody></table></div></details>'''
def sheetfold(open_=False,cls='Original'):
    F=[('Classification',cls),('Date prepared','Dec 20, 2026'),('Category','Movie'),('Program duration (min:sec)','14:52 <small>from the Fine cut at picture lock</small>'),('Program title','Orchard Hours'),('Production company','NYU Tisch Graduate Film'),('Prepared by','Arsh'),('Email','—')]
    O=[('Version','Non Broadcast'),('Initial airdate',''),('Network / source',''),('Program title AKA',''),('Production number',''),('Mailing address','')]
    g=''.join(f'<label><span>{a}</span><div class="mu-v">{b}</div></label>' for a,b in F)
    o=''.join(f'<label><span>{a}</span><div class="mu-v">{b or "&nbsp;"}</div></label>' for a,b in O)
    body=f'<div class="mu-hd"><div class="g4">{g}</div><details class="mu-more"><summary>More fields (optional)</summary><div class="g4">{o}</div></details></div>' if open_ else ''
    return f'<details class="cl-g"{" open" if open_ else ""}><summary><span class="car">›</span><b>Sheet details</b><span class="cnt">{cls} · Movie · 14:52 (min:sec) · 1 field empty</span></summary>{body}</details>'
def top(chip,extra=''):
    return f'''<div class="cl-top"><h1>Music</h1>{chip}<div class="sp"><input type="search" placeholder="Search"><button class="cl-btn">Sent log</button><button class="cl-btn">Print</button><button class="cl-btn o">Export Excel</button></div></div>
<div class="cl-sum"><span><b>{len(C)}</b>cues</span><span><b>{mmss(TOT)}</b>music (min:sec)</span><span><b>14:52</b>program (min:sec)</span><span class="bad"><b>3</b>checks</span></div>{extra}'''
CHIP0='<span class="mu-st">Draft</span>'
CHIPS='<span class="mu-st s">Sent Dec 20 · Fine cut</span>'
SIDE=lambda pg:''.join(f'<a class="{"on" if t==pg else ""}">{t}</a>' for t in ['Releases','Clearances','Music','Permits','Forms'])
APP=lambda pg,panel='':f'''<div class="app"><div class="top"><span class="mk"><i></i>The Grove</span><span class="crumb">Sample · Orchard Hours<span>/</span>Clearances &amp; Releases</span><span class="r"><button>Script Desk</button><button>Shot Plot</button><button>Settings</button><button class="sh">Share</button></span></div>
<div class="stg"><span>Development ✓</span><span>Pre-Production ✓</span><span>Physical Production ✓</span><span class="on">● Post-Production</span><span>Distribution</span></div>
<div class="tools"><span>Post Schedule</span><span>Credits</span><span class="on">Clearances &amp; Releases</span><span>Budget &amp; Books</span><span>Production Timeline</span><span>People</span></div>
<div class="body mu-b{' pnl' if panel else ''}"><div class="side"><h4>Clearances &amp; Releases</h4>{SIDE(pg)}<h4>Share</h4><a>Print</a></div><div class="main"><div class="cl">'''
def END(panel=''):return f'</div></div>{f"<aside class=mu-pn>{panel}</aside>" if panel else ""}</div></div>'
CHECKS='<div class="mu-ck"><b>Checks</b><span>Lights Out is temp music still in the cut</span><span>Lights Out: writers and shares unknown</span><span>Record player song is in Clearances but not in the cut</span></div>'
# 1 · the page
S1=APP('Music')+top(CHIP0,CHECKS)+cues()+pieces()+sheetfold()+END()
# 2 · a piece open
def rowsT(rows):
    r=''.join(f'<tr><td><select><option>{ro}</option></select></td><td><input value="{(a+" "+b).strip() if ro!="Publisher" else pu}"></td><td><select><option>{so}</option></select></td><td><input class="n" value=""></td><td><input class="n" value="{"" if sh is None else sh}"></td><td>✕</td></tr>' for ro,a,b,pu,so,sh in rows)
    return f'<table class="mu-wt"><thead><tr><th style="width:100px">Role</th><th>Name</th><th style="width:76px">Society</th><th style="width:56px">IPI #</th><th style="width:52px">Share %</th><th style="width:18px"></th></tr></thead><tbody>{r}</tbody></table>'
nsP=P['ns']
PANEL2=f'''<div class="clp"><div class="hd"><input class="nm" value="Night Swim"><button class="cl-btn">✕</button></div>
<div class="chips"><span class="cl-sc s3">Cleared</span><a class="cl-a">Open in Clearances</a></div>
<div class="g2"><label><span>Source</span><select><option>Licensed</option></select></label><label><span>Temp or final</span><select><option>Final</option></select></label></div>
<details open><summary>Written and published by</summary>{rowsT(nsP[4])}<div class="mu-add">+ Composer · + Publisher · + Arranger</div><div class="mu-tot"><span>Composers <b>100%</b></span><span>Publishers <b>100%</b></span></div></details>
<details open><summary>Cues</summary><div class="mu-cl"><span><b>5</b> 0:07:10 → 0:08:55 · BV · 01:45 (min:sec)</span></div></details>
<details><summary>Notes</summary></details></div>'''
S2=APP('Music',1)+top(CHIP0)+cues(sel=5)+pieces('ns')+END(PANEL2)
# 3 · Clearances panel of a music item: In the cut lists the cues
PANEL3=f'''<div class="clp"><div class="hd"><input class="nm" value="Barn Light"><button class="cl-btn">✕</button></div>
<div class="steps"><button class="past">To do</button><button class="past">Planned</button><button class="on">Cleared</button><button>Not cleared</button></div>
<div class="chips"><span class="cc">Sc 6, 14</span></div>
<div class="g2"><label><span>Kind</span><select><option>Music</option></select></label><label><span>Plan</span><select><option>Original</option></select></label><label><span>Owner</span><select><option>Arsh · Producer</option></select></label></div>
<details open><summary>In the cut</summary><div class="mu-cl"><span><b>3</b> 0:03:05 → 0:04:20 · 01:15 (min:sec)</span><span><b>6</b> 0:09:30 → 0:10:02 · 00:32 (min:sec)</span></div><div class="g2" style="margin-top:12px"><label><span>Temp or final</span><select><option>Final</option></select></label><div style="align-self:end"><a class="cl-a">Open in Music</a></div></div></details>
<details><summary>If it doesn’t clear</summary></details><details><summary>Paper</summary></details><details><summary>Money</summary></details><details><summary>Notes</summary></details></div>'''
crow=''.join(f'<tr class="r{" on" if n=="Barn Light" else ""}"><td><b>{n}</b>{t}</td><td>{i}</td><td>{pl}</td><td><span class="cl-lad{d}">{l}<b>{w}</b></span></td></tr>' for n,t,i,pl,l,w,d in [
 ('Orchard Hours (Main Theme)','','Sc 1, 22','Original','<i class=on></i><i class=on></i><i class=on></i>','Cleared',' done'),
 ('Morning Drive','','Sc 3','License','<i class=on></i><i class=on></i><i></i>','Planned',''),
 ('Barn Light','','Sc 6, 14','Original','<i class=on></i><i class=on></i><i class=on></i>','Cleared',' done'),
 ('Night Swim','','Sc 11','License','<i class=on></i><i class=on></i><i class=on></i>','Cleared',' done'),
 ('Lights Out','<span class="cl-tg">Temp in the cut</span>','Sc 17','License','<i class=on></i><i></i><i></i>','To do',''),
 ('Record player song','<span class="cl-tg a">Not in the cut</span>','Sc 9','License','<i class=on></i><i class=on></i><i></i>','Planned','')])
S3=APP('Clearances',1)+'''<div class="cl-top"><h1>Clearances</h1><div class="sp"><input type="search" placeholder="Search"><button class="cl-btn o">+ Clearance</button></div></div>'''+f'''<details class="cl-g" open><summary><span class="car">›</span><b>Music</b><span class="cnt">6</span></summary><table class="cl-t"><colgroup><col><col style="width:120px"><col style="width:110px"><col style="width:170px"></colgroup><thead><tr><th>Item</th><th>In</th><th>Plan</th><th>Status</th></tr></thead><tbody>{crow}</tbody></table></details>
<details class="cl-g"><summary><span class="car">›</span><b>Brands &amp; Logos</b><span class="cnt">4</span></summary></details><details class="cl-g"><summary><span class="car">›</span><b>Artwork &amp; Photos</b><span class="cnt">2</span></summary></details>'''+END(PANEL3)
# 4 · after the lock changed: out of date + what changed since sent
BAR='''<div class="mu-bar"><div><b>Picture was locked again on Jan 9.</b> The cue sheet sent Dec 20 was made from the Fine cut.</div><div class="mu-cmp"><div class="mu-ch2"><b>Since the sheet sent Dec 20</b><span>2 cues added · 1 changed · 1 removed</span></div>
<table class="cl-t"><tbody><tr><td class="mu-k mu-a">Added</td><td><b>#4 Shall We Gather at the River</b> · VV · 0:05:40 → 0:06:22</td></tr><tr><td class="mu-k mu-a">Added</td><td><b>#7 Lights Out</b> · BI · 0:11:00 → 0:11:30</td></tr><tr><td class="mu-k mu-c">Changed</td><td><b>#5 Night Swim</b> · length 01:20 → 01:45 (min:sec)</td></tr><tr><td class="mu-k mu-d">Removed</td><td><b>Record player song</b> · was #6 · BV · 00:38 (min:sec)</td></tr></tbody></table></div>
<div class="mu-bt">Exporting or printing the sheet clears this. It will go out as a <b>Revision</b>.</div></div>'''
S4=APP('Music')+top(CHIPS,BAR)+cues(mark={4:'Added',5:'Changed',7:'Added'})+pieces()+sheetfold(cls='Revision')+END()
# 5 · sheet details open + sent log
LOG='''<details class="cl-g" open><summary><span class="car">›</span><b>Sent log</b><span class="cnt">1</span></summary><table class="cl-t"><colgroup><col style="width:130px"><col><col style="width:150px"><col style="width:120px"><col style="width:60px"></colgroup><thead><tr><th>Date</th><th>Sent to</th><th>Cut</th><th>As</th><th></th></tr></thead><tbody>
<tr><td>Dec 20, 2026</td><td><b>ASCAP · BMI</b> (cuesheets@rapidcue.com)</td><td>Fine cut · 14:52 (min:sec)</td><td>Original</td><td><a class="cl-a">Open</a></td></tr>
<tr><td colspan="5"><input class="cl-add" placeholder="+ Log a send"></td></tr></tbody></table></details>
<div class="mu-where"><b>Where it goes</b><span>ASCAP and BMI writers: <b>cuesheets@rapidcue.com</b> (one email reaches both)</span><span>SESAC writers: SESAC's cue sheet address</span><span>The Grove never sends anything. Log it here once you have.</span></div>'''
S5=APP('Music')+top(CHIP0)+sheetfold(open_=True)+LOG+END()
# 6 · the exported sheet (ASCAP template layout) as the PDF
def xrows():
    r='';n=0
    for k,(p,u,a,b) in enumerate(C,1):
        rows=P[p][4]
        for i,(ro,fi,la,pu,so,sh) in enumerate(rows):
            first=i==0
            r+=f'<tr{" class=f" if first else ""}><td>{k if first else ""}</td><td>{P[p][0] if first else ""}</td><td>{u if first else ""}</td><td>{hms(a) if first else ""}</td><td>{hms(b) if first else ""}</td><td>{(b-a)//60 if first else ""}</td><td>{(b-a)%60 if first else ""}</td><td>{ro}</td><td>{fi}</td><td>{la}</td><td>{pu}</td><td></td><td>{so}</td><td>{"" if sh is None else sh}</td></tr>'
    return r
S6=f'''<div class="mu-pdf"><div class="mu-ph"><div><div class="mu-t">Music Cue Sheet</div><div class="mu-pt">Orchard Hours</div></div><div class="mu-hg">
<span><b>Classification</b>Original</span><span><b>Date prepared</b>12/20/2026</span><span><b>Category</b>Movie</span><span><b>Program duration</b>14 min 52 sec</span><span><b>Production company</b>NYU Tisch Graduate Film</span><span><b>Prepared by</b>Arsh · email</span><span><b>Version</b>Non Broadcast</span><span><b>Total music duration</b>7 min 40 sec</span></div></div>
<table class="mu-x"><thead><tr><th>Seq.</th><th>Cue title</th><th>Usage</th><th>Time in</th><th>Time out</th><th>Min</th><th>Sec</th><th>Role</th><th>First name</th><th>Last name</th><th>Publisher</th><th>IPI #</th><th>Affiliation</th><th>% Share</th></tr></thead><tbody>{xrows()}</tbody></table>
<div class="mu-foot">Orchard_Hours_Music Cue Sheet_Original_2026-12-20</div></div>'''
# 7 · phone
PH=''.join(f'<div class="mu-pc"><div><b>{n}</b> {P[p][0]}</div><div class="mu-pm"><span class="mu-u">{u}</span>{hms(a)} → {hms(b)} · <b>{mmss(b-a)}</b> (min:sec)</div><div>{tag(P[p][2])}{"<span class=cl-tg>Temp in the cut</span>" if P[p][3]=="Temp" else ""}</div></div>' for n,(p,u,a,b) in enumerate(C,1))
S7=f'''<div class="mu-phone"><div class="top"><span class="mk"><i></i>The Grove</span></div><div class="mu-ptabs"><span>Releases</span><span>Clearances</span><span class="on">Music</span><span>Permits</span><span>Forms</span></div><div class="cl" style="padding:14px">
<div class="cl-top"><h1 style="font-size:28px">Music</h1><span class="mu-st">Draft</span></div><div class="cl-sum" style="gap:16px"><span><b>8</b>cues</span><span><b>07:40</b>music</span><span class="bad"><b>3</b>checks</span></div>
<div class="mu-seg"><span class="on">Cues</span><span>Pieces</span><span>Sheet</span></div>{PH}<div class="mu-pbt"><button class="cl-btn">Print</button><button class="cl-btn o">Export Excel</button></div></div></div>'''
css=base+clcss+'''
.main .cl{border:0}.mu-b{grid-template-columns:184px 1fr}.mu-b.pnl{grid-template-columns:184px minmax(0,1fr) 480px}.mu-b.pnl .mu-uw{display:none}.mu-b.pnl col.mcu{width:60px!important}.mu-b.pnl col.mci{width:78px!important}.mu-b.pnl col.mcn{width:84px!important}.mu-b.pnl col.mps{width:110px!important}.mu-b.pnl col.mpw{width:150px!important}.mu-b.pnl .cl-t th,.mu-b.pnl .cl-t td{padding-left:8px;padding-right:8px}.mu-b.pnl .cl-t th{white-space:normal;vertical-align:bottom}.mu-pn{border-left:1.5px solid #111;background:#fff}
.mu-st{font:900 11px Lato,sans-serif;letter-spacing:.05em;text-transform:uppercase;border:1.5px solid #111;padding:2px 8px}.mu-st.s{background:#111;color:#fff}
.mu-u{display:inline-block;font:900 10.5px Lato,sans-serif;border:1.5px solid #111;padding:0 5px;margin-right:4px}
.mu-ck{display:flex;flex-wrap:wrap;gap:6px 18px;font-weight:700;border-left:5px solid #b00012;padding:4px 12px;background:#fff}.mu-ck b{color:#b00012;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;width:100%}
.mu-new{display:inline-block;font:900 9.5px Lato,sans-serif;letter-spacing:.05em;text-transform:uppercase;background:#bd5103;color:#fff;padding:1px 6px;margin-left:6px}
.mu-wt{width:100%;border-collapse:collapse;margin-top:10px}.mu-wt th{font-size:10px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;text-align:left;border-bottom:1.5px solid #111;padding:3px 4px}.mu-wt td{padding:4px 3px}.mu-wt input,.mu-wt select{width:100%;box-sizing:border-box;border:1.5px solid #c9c0b0;padding:5px 6px;font:13px Lato}.mu-wt .n{text-align:right}
.mu-add{font-weight:900;color:#bd5103;margin-top:8px}.mu-tot{display:flex;gap:18px;margin-top:8px;font-weight:700}.mu-tot b{color:#12501a}
.mu-cl{display:flex;flex-direction:column;gap:6px;margin-top:10px;font-weight:700}.mu-cl b{display:inline-block;min-width:22px}
.mu-hd{padding:4px 16px 16px}.g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.g4 label>span{display:block;font-size:10.5px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;margin-bottom:4px}.mu-v{border:1.5px solid #c9c0b0;padding:7px 9px;min-height:18px}.mu-v small{display:block;font-size:11px;font-weight:700}
.mu-more{margin-top:14px}.mu-more summary{font-weight:900;cursor:pointer;margin-bottom:10px}
.mu-bar{background:#fff;border:1.5px solid #111;border-left:6px solid #bd5103;padding:12px 16px;display:flex;flex-direction:column;gap:10px}.mu-ch2{display:flex;gap:14px;align-items:baseline;margin-bottom:4px}.mu-ch2 b{font:600 18px "EB Garamond",serif}
.mu-k{width:110px;white-space:nowrap;font-weight:900;font-size:11px;letter-spacing:.05em;text-transform:uppercase}.mu-k.mu-a{color:#12501a}.mu-k.mu-c{color:#bd5103}.mu-k.mu-d{color:#b00012}.mu-bt{font-weight:700}
tr.mu-ch td{background:#fdf3ea}
.mu-where{background:#fff;border:1px solid #ddd6c9;padding:12px 16px;display:flex;flex-direction:column;gap:4px;font-weight:700}.mu-where>b{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase}
.mu-pdf{max-width:1100px;margin:0 auto;background:#fff;padding:36px 40px;box-shadow:0 8px 30px rgba(0,0,0,.18)}.mu-ph{display:flex;gap:30px;border-bottom:2.5px solid #111;padding-bottom:12px;margin-bottom:14px}.mu-t{font:700 12px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase}.mu-pt{font:600 32px "EB Garamond",serif}
.mu-hg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px 18px;flex:1;font-size:12px}.mu-hg b{display:block;font-size:9.5px;letter-spacing:.06em;text-transform:uppercase}
.mu-x{width:100%;border-collapse:collapse;font-size:11px}.mu-x th{background:#111;color:#fff;font-size:9.5px;text-align:left;padding:5px 5px;letter-spacing:.03em;text-transform:uppercase}.mu-x td{padding:4px 5px;border-bottom:1px solid #e5dccd}.mu-x tr.f td{border-top:1.5px solid #111}
.mu-foot{margin-top:18px;font-size:10px}
.mu-phone{width:390px;margin:0 auto;background:#fff;border:1px solid #111;box-shadow:0 8px 30px rgba(0,0,0,.18);min-height:780px}.mu-phone .top{height:46px}
.mu-ptabs{display:flex;overflow-x:auto;border-bottom:1.5px solid #111}.mu-ptabs span{padding:10px 12px;font-weight:900;white-space:nowrap}.mu-ptabs .on{color:#bd5103;box-shadow:inset 0 -3px 0 #bd5103}
.mu-seg{display:flex;border:1.5px solid #111}.mu-seg span{flex:1;text-align:center;padding:7px;font-weight:900}.mu-seg span+span{border-left:1.5px solid #111}.mu-seg .on{background:#111;color:#fff}
.mu-pc{border-bottom:1px solid #ece4d6;padding:10px 2px;display:flex;flex-direction:column;gap:4px}.mu-pm{font-weight:700;font-variant-numeric:tabular-nums}.mu-pbt{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}
'''
Q={}
Q['p1']='''<div class="q"><b>1 · The Music tab.</b> It sits between Clearances and Permits. <b>Cues</b> come first, in film order, then <b>Pieces</b>, then <b>Sheet details</b> folded. The Checks line at the top lists only what needs you; it disappears when there's nothing. Lengths work themselves out from In and Out, or can be typed on their own. A new cue starts from a piece's name; a name that isn't a piece yet becomes one, and a Music item in Clearances.
<ol><li><b>Usage</b> shows the ASCAP code plus its words (<span class="mu-u">BI</span> Background Instrumental). Keep both, or the code only once you know them?</li>
<li><b>In / Out</b> are h:mm:ss, as in ASCAP's template, and <b>Length</b> is min:sec, both labeled in the column headers. OK?</li>
<li>Is the <b>Checks</b> line at the top right, or would you rather see the red tags on the rows only?</li></ol></div>'''
Q['p2']='''<div class="q"><b>2 · A piece, open.</b> Writers and publishers are typed once on the piece, and every cue of that piece uses them. Licence status is read from Clearances (one record, as agreed). Totals turn red when composers or publishers aren't at 100% (skipped for Licensed). IPI # is optional and never required. Nothing to answer here unless something looks wrong.</div>'''
Q['p3']='''<div class="q"><b>3 · The same piece seen from Clearances.</b> "In the cut" now lists the piece's cues instead of the single time field; Temp or final stays here. Before any cues exist, the single field shows as today and becomes the first cue's In. Nothing to answer here unless something looks wrong.</div>'''
Q['p4']='''<div class="q"><b>4 · Picture locked again after the sheet was sent.</b> The bar shows what changed since the last sent sheet; the changed rows carry a small Added / Changed tag. Exporting or printing clears the bar and the tags, and the sheet goes out as a Revision.
<ol><li>Should the <b>comparison list</b> show open like this, or folded to the one line "2 cues added · 1 changed · 1 removed" that opens on click?</li></ol></div>'''
Q['p5']='''<div class="q"><b>5 · Sheet details and the sent log.</b> Mandatory fields first; the optional ones fold under "More fields". Program duration comes from the cut at picture lock and can be typed over. The sent log is filled by you.
<ol><li><b>Prepared by + Email:</b> default to the production's creator (you), or leave blank until typed?</li>
<li>Should <b>Version</b> default to <b>Non Broadcast</b> for your films (like Category defaults to Movie), or stay blank?</li></ol></div>'''
Q['p6']='''<div class="q"><b>6 · The exported sheet.</b> The Excel fills ASCAP's own template cell for cell; this is the PDF of the same sheet (one row per writer, publisher or arranger; title, usage and timing on the first row only, as the template does). Nothing to answer unless something looks wrong.</div>'''
Q['p7']='''<div class="q"><b>7 · Phone.</b> The three sections become Cues · Pieces · Sheet tabs; each cue is a card. Nothing to answer unless something looks wrong.</div>'''
SC=[('p1','1 · Music tab',S1),('p2','2 · A piece',S2),('p3','3 · From Clearances',S3),('p4','4 · After a new lock',S4),('p5','5 · Sheet + sent log',S5),('p6','6 · Exported sheet',S6),('p7','7 · Phone',S7)]
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Grove · Music tab mock</title>
<meta name="claude:search" content="A clickable mock-up of a Music tab for a film production site: cues in film order with ASCAP usage codes and timings, pieces with writers, publishers and shares, a change comparison after picture lock, sheet details and a sent log, and the exported ASCAP-style cue sheet. Seven screens with design questions above each.">
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Lato:wght@400;700;900&display=swap" rel="stylesheet">
<style>{css}</style></head><body>
<div class="mnav"><b>Music tab · mock</b>{''.join(f'<a href="#{k}">{t}</a>' for k,t,_ in SC)}</div>
{''.join(f'<section class="scr" id="{k}">{Q[k]}{h}</section>' for k,t,h in SC)}
<script>
const go=()=>{{const id=(location.hash||'#p1').slice(1);document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));document.querySelectorAll('.mnav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+id));scrollTo(0,0)}};
addEventListener('hashchange',go);go();
</script></body></html>'''
open('design/music/mock.html','w').write(html)
print('total',mmss(TOT))
