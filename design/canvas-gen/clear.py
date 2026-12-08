import re,sys,os
ref=open('/home/claude/canvas/ref/Needs.html').read()
style=ref[ref.find('<helmet>'):ref.find('</style>')]
EXTRA='''
.drop{border:1.5px dashed #111;padding:18px 12px;text-align:center;font-weight:700;background:#fbf9f5}
.pg{background:#fff;border:1px solid #ddd6c9;box-shadow:0 2px 0 #ddd6c9;position:relative}
.bar{height:9px;background:#ece4d6;margin:0 0 9px}
.pf{position:absolute;border:1.5px solid #bd5103;background:#fdf1e7;font:700 12.5px Lato,sans-serif;padding:3px 7px;box-sizing:border-box;white-space:nowrap;cursor:move}
.pf small{position:absolute;left:-1.5px;top:-15px;background:#bd5103;color:#fff;font-size:9px;font-weight:900;letter-spacing:.05em;padding:1px 5px;text-transform:uppercase}
.fc{display:inline-block;font:700 12px Lato,sans-serif;padding:4px 9px;border:1.5px solid #111;background:#fff;color:#111;cursor:grab;margin:0 6px 6px 0}
.fc.on{background:#111;color:#fff}
.sc{display:inline-block;font-size:10.5px;font-weight:900;letter-spacing:.05em;padding:2px 8px;text-transform:uppercase;white-space:nowrap}
.sc.r{background:#f8d9dc;color:#8a0010}.sc.y{background:#fbe7a1;color:#5a4200}.sc.g{background:#d3ecd2;color:#12501a}
.step.r{background:#f8d9dc;color:#8a0010;font-weight:900}.step.y{background:#fbe7a1;color:#5a4200;font-weight:900}.step.g{background:#d3ecd2;color:#12501a;font-weight:900}
.ln{border-bottom:1.5px solid #111;height:26px}
</style>
</helmet>'''
HEAD=lambda t:f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{t}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
{style}{EXTRA}
'''
FOOT=lambda w,h:f'''
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
hdr=ref[ref.find('<header'):ref.find('</header>')+9].replace('Production &amp; Set Needs','Clearances &amp; Releases')
def nav(on):
    tabs=[('Releases','Releases.dc.html',0),('Clearances','Clearances.dc.html',2),('Forms','Forms.dc.html',0)]
    o='<nav style="display: flex; align-items: stretch; background: #fff; border-bottom: 1px solid #ddd6c9; padding: 0 20px; flex-wrap: wrap">'
    for n,f,c in tabs:
        b=f'<span style="background: #b00012; color: #fff; font-size: 10.5px; font-weight: 900; padding: 1px 6px">{c}</span>' if c else ''
        o+=f'<a href="{f}" style="display: flex; align-items: center; gap: 7px; padding: 11px 15px; color: #111; font-weight: {900 if n==on else 700}; border-bottom: 3px solid {"#bd5103" if n==on else "transparent"}">{n}{b}</a>'
    return o+'</nav>'
def page(title,on,h,body):
    return HEAD('Clearances & Releases · '+title)+f'<div style="min-height: {h}px; background: #fbf9f5; font-family: Lato, sans-serif; color: #111; font-size: 13px; display: flex; flex-direction: column">\n{hdr}\n{nav(on)}\n<main style="max-width: 1080px; width: 100%; margin: 0 auto; box-sizing: border-box; padding: 22px 24px 60px; display: flex; flex-direction: column; gap: 14px">\n{body}\n</main>\n</div>'+FOOT(1360,h)
def lad(n,words,done=False):
    w=words[n-1]; full = n==len(words)
    sq=''.join(f'<i class="{"on" if i<n else ""}"></i>' for i in range(len(words)))
    return f'<span class="lad{" done" if full else ""}" role="img" aria-label="Step {n} of {len(words)}">{sq}<b>{w}</b></span>'
REL=['Not sent','Sent','Signed']
def rs(n,words=None):
    w=(words or REL)[n-1]; return f'<span class="sc {"ryg"[n-1]}">{w}</span>'
def tg(t,a=False): return f'<span class="tg{" a" if a else ""}">{t}</span>'
def group(name,cnt,right,cols,heads,rows,open_=False,add=None):
    cg=''.join(f'<col style="width: {c}px">' if c else '<col>' for c in cols)
    th=''.join(f'<th>{h}</th>' for h in heads)
    tr=''.join('<tr>'+''.join(f'<td>{c}</td>' for c in r)+'</tr>' for r in rows)
    if add: tr+=f'<tr><td colspan="{len(cols)}" style="padding: 5px 10px"><input class="fld" aria-label="{add}" placeholder="{add}…" style="border-color: transparent; background: transparent"></td></tr>'
    return f'<details class="card"{" open" if open_ else ""}><summary style="padding: 11px 16px; display: flex; gap: 10px; align-items: baseline"><span class="car">▸</span><b style="font-size: 14px">{name}</b><span class="cnt">{cnt}</span><span style="margin-left: auto; display: flex; gap: 10px; align-items: baseline">{right}</span></summary><div class="ox"><table class="bt" style="table-layout: fixed; min-width: 900px"><colgroup>{cg}</colgroup><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div></details>'
def top(h1,togs,btns,search):
    t=''.join(f'<button type="button"{" class=\"on\"" if i==0 else ""}>{x}</button>' for i,x in enumerate(togs))
    return f'<div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap"><h1 style="font-family: \'EB Garamond\', serif; font-size: 34px; margin: 0">{h1}</h1><div class="tog" role="group" aria-label="Show">{t}</div><div style="margin-left: auto; display: flex; gap: 8px"><input class="fld" aria-label="{search}" placeholder="Search" style="width: 180px">{btns}</div></div>'
def summ(items): return '<div class="sum">'+''.join(f'<span style="color: {"#b00012" if r else "#111"}"><b>{n}</b>{t}</span>' for n,t,r in items)+'</div>'
pdf='<a href="#" style="font-weight: 700">PDF ↗</a>'
up='<button type="button" class="btn s">Upload</button>'
out={}
# ---------- 49 Releases
RC=[0,150,230,120,120,110]; RH=['Name','As','Form','Works','Status','Signed copy']
g=''
g+=group('Cast','3','',RC,RH,[
 ['<b>Tess Albright</b>','JUNE','NYU Media Release','Days 1–5',rs(3),pdf],
 ['<b>Harold Brenner</b>','WALT','NYU Media Release','Days 1–5',rs(3),pdf],
 ['<b>Luz Cardenas</b>','MARISOL','NYU Media Release','Days 2, 5',rs(2),up]],True)
g+=group('Background','6','<a href="OnSetPacket.dc.html" style="font-weight: 700">Day 5 packet ↗</a>',RC,RH,[
 ['<b>Ana Reyes</b>','Customer','NYU Media Release','Day 5',rs(2),up],
 ['<b>Milo Reyes</b> <span class="chip">MINOR</span>','Customer','NYU Media Release for Minors','Day 5',rs(2),up],
 ['<b>4 customers</b>','Customer','NYU Media Release','Day 5',rs(1),'']],True,'Add a person')
g+=group('Locations','3','<a href="ProdLocations.dc.html" style="font-weight: 700">Locations ↗</a>',RC,RH,[
 ['<b>Hollow Creek Orchard</b>','Orchard','Location Agreement','Days 1, 2',rs(3),pdf],
 ['<b>Hollow Creek farmhouse</b>','Farmhouse','Location Agreement','Days 3, 4',rs(3),pdf],
 ['<b>Route 94 farm stand</b>','Farm Stand','Location Agreement','Days 2, 5',rs(2),up]])
g+=group('Crew Deal Memos','2 of 21 to sign','<a href="ProdPeople.dc.html" style="font-weight: 700">People ↗</a>',RC,RH,[
 ['<b>Kai Moreno</b>','2nd AC','NYU Crew Deal Memo','Days 1–5',rs(2),up],
 ['<b>Mo Diallo</b>','Production Assistant','NYU Crew Deal Memo','Days 1–5',rs(1),'']],True)
body=top('Releases',['All','Not signed'],'<button type="button" class="btn">Print blanks</button><button type="button" class="btn o">+ Release</button>','Search releases')
body+=summ([('33','to sign',0),('23','signed',0),('5','sent',0),('5','not sent',0)])+f'<div style="display: flex; flex-direction: column; gap: 8px">{g}</div>'
out['Releases']=(page('Releases','Releases',960,body),1360,960)
# ---------- panel helpers
def panel(h1,sub,steps,on,chips,tag,grid,secs,foot,h=960):
    st=''.join(f'<button type="button" class="step {("ryg"[i] if i==on else "") if steps is REL else ("past" if i<on else "on" if i==on else "")}">{s}</button>' for i,s in enumerate(steps))
    ch=''.join(f'<span class="chip">{c}</span>' for c in chips)+(tg(tag) if tag else '')
    def fields(fs): return ''.join(f)
    se=''
    for name,op,inner in secs:
        se+=f'<details{" open" if op else ""} style="border-top: 1px solid #ddd6c9; padding-top: 12px"><summary style="display: flex; gap: 6px; align-items: baseline"><span class="car">▸</span><b style="font-size: 14px">{name}</b></summary><div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 12px">{inner}</div></details>'
    return HEAD(h1)+f'''<div style="width: 460px; height: {h}px; box-sizing: border-box; padding: 22px; background: #fff; border-left: 1.5px solid #111; font-family: Lato, sans-serif; color: #111; font-size: 13.5px; display: flex; flex-direction: column; gap: 16px">
<div style="display: flex; align-items: center; gap: 8px"><h1 style="font-family: 'EB Garamond', serif; font-size: 28px; margin: 0; flex: 1">{h1} <span style="font-family: Lato, sans-serif; font-size: 15px; font-weight: 400">{sub}</span></h1><button type="button" class="btn" aria-label="Close">✕</button></div>
<div style="display: flex; padding-left: 1.5px">{st}</div>
<div style="display: flex; gap: 6px; flex-wrap: wrap; align-items: center">{ch}</div>
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px">{grid}</div>
{se}
<div style="display: flex; gap: 8px; margin-top: auto; border-top: 1px solid #ddd6c9; padding-top: 14px">{foot}</div>
</div>'''+FOOT(460,h)
def sel(l,v): return f'<label><span class="lbl">{l}</span><select class="fld"><option>{v}</option></select></label>'
def inp(l,v,full=False,num=False): return f'<label{" style=\"grid-column: 1 / -1\"" if full else ""}><span class="lbl">{l}</span><input class="fld{" num" if num else ""}" value="{v}"></label>'
drop='<div class="drop" style="grid-column: 1 / -1">Drop the signed copy here, or <a href="#">choose a file</a></div>'
# ---------- 49a release panel
out['ReleasePanel']=(panel('Luz Cardenas','MARISOL',REL,1,['Day 2 · Sc 8, 5','Day 5 · Sc 11'],'',
 sel('Form','NYU Media Release')+sel('Sent by','Email')+inp('Sent on','Mar 4')+sel('Collects it','2nd AD · Ivy Chen'),
 [('On the form',True,inp('Name','Luz Cardenas')+inp('Role','MARISOL')+inp('Production','Orchard Hours')+inp('Shoot dates','Mar 9, Mar 12')+'<div style="grid-column: 1 / -1; display: flex; gap: 8px"><button type="button" class="btn">Preview</button><button type="button" class="btn">Download</button><button type="button" class="btn">Print</button></div>'),
  ('Signed copy',True,drop+inp('Signed on','')+sel('Kept as','Paper original · Producer')),
  ('Notes',False,'')],
 '<button type="button" class="btn">Not needed</button><button type="button" class="btn" style="margin-left: auto">Delete</button>'),460,960)
# ---------- 50 Clearances
PER=['To do','Planned','Cleared']; SWP=PER
CC=[0,150,150,150,170,100]; CH=['Item','In','Plan','Status','Owner','Paper']
g=group('From Script Desk','3 to review','',[0,200,220,150],['Item','Flagged as','In',''],[
 ['<b>Cider jug labels</b>','Brands &amp; Logos','Day 2 · Sc 8','<span style="display: block; text-align: right"><button type="button" class="btn s o">Add</button> <button type="button" class="btn s">Ignore</button></span>'],
 ['<b>Newspaper on the porch</b>','Printed &amp; On Screen','Day 4 · Sc 14','<span style="display: block; text-align: right"><button type="button" class="btn s o">Add</button> <button type="button" class="btn s">Ignore</button></span>'],
 ['<b>Photo of June’s mother</b>','Names &amp; Likenesses','Day 4 · Sc 6','<span style="display: block; text-align: right"><button type="button" class="btn s o">Add</button> <button type="button" class="btn s">Ignore</button></span>']],True)
g+=group('Music','2',tg('1'),CC,CH,[
 ['<b>Radio song in the kitchen</b>'+tg('SHOOTS TODAY'),'Day 3 · Sc 10','License',lad(2,PER),'Producer',''],
 ['<b>June’s lullaby (hummed)</b>','Day 4 · Sc 6','Original',lad(3,PER),'Director',pdf]],True,'Add an item')
g+=group('Brands &amp; Logos','3','',CC,CH,[
 ['<b>Feed bags in the barn</b>','Day 2 · Sc 8','Replace',lad(3,SWP),'Production Designer',''],
 ['<b>Coffee can label</b>','Day 3 · Sc 10','Replace',lad(3,SWP),'Prop Master',''],
 ['<b>Truck badge and plates</b>','Day 5 · Sc 12','Keep out of frame',lad(2,SWP),'DP','']],True,'Add an item')
g+=group('Artwork &amp; Photos','2','',CC,CH,[
 ['<b>Family photos, kitchen wall</b>','Day 3 · Sc 10, 4, 3','Permission',lad(3,PER),'Production Designer',pdf],
 ['<b>Landscape painting, June’s room</b>','Day 4 · Sc 6','Remove',lad(3,SWP),'Production Designer','']],False,'Add an item')
g+=group('Names &amp; Likenesses','2',tg('1'),CC,CH,[
 ['<b>Buyer’s company on the envelope</b>','Day 3 · Sc 3','Original',lad(3,SWP),'Prop Master',''],
 ['<b>Farm stand’s own sign</b>'+tg('SHOT DAY 2'),'Days 2, 5 · Sc 5, 11','Permission',lad(2,PER),'Producer','']],False,'Add an item')
g+=group('Printed &amp; On Screen','1','',CC,CH,[
 ['<b>Sale papers</b>','Days 3, 4 · Sc 10, 6','Original',lad(3,SWP),'Prop Master','']],False,'Add an item')
body=top('Clearances',['All','Still open','Problems'],'<button type="button" class="btn">Print log</button><button type="button" class="btn o">+ Item</button>','Search clearances')
body+=summ([('10','items',0),('7','cleared',0),('2','problems',1)])+f'<div style="display: flex; flex-direction: column; gap: 8px">{g}</div>'
out['Clearances']=(page('Clearances','Clearances',1040,body),1360,1040)
# ---------- 50a clearance panel
out['ClearancePanel']=(panel('Radio song in the kitchen','',['To do','Planned','Cleared','Not cleared'],1,['Day 3 · Sc 10'],'SHOOTS TODAY',
 sel('Kind','Music')+sel('Plan','License')+sel('Owner','Producer')+inp('Asked on','Mar 3'),
 [('Who to ask',True,inp('Rights holder','[PUBLISHER]')+inp('Contact','[NAME · EMAIL]')+inp('Second side','[LABEL · MASTER]',True)),
  ('What it covers',True,sel('Use','Background · on the radio')+inp('Length','20 sec')+sel('Where it can show','Festivals only')+inp('Until','')),
  ('If it doesn’t clear',True,sel('Then','Replace')+inp('With','Original cue')),
  ('Paper',False,drop),
  ('Money',False,inp('Fee','',num=True)+sel('Account','Choose')),
  ('Notes',False,'')],
 '<button type="button" class="btn">Not needed</button><button type="button" class="btn">Duplicate</button><button type="button" class="btn" style="margin-left: auto">Delete</button>'),460,960)
# ---------- 51 Forms
nyu='<span class="chip c">NYU</span>'
fl=lambda n:f'<a href="FormFields.dc.html" style="font-weight: 700">{n} placed</a>'
g=group('Blank forms','5','',[0,240,130,110,170],['Form','Used for','Fields','Pages',''],[
 [f'<b>NYU Media Release</b> {nyu}','Cast · Day Players · Background',fl(4),'1','<span style="display: block; text-align: right"><button type="button" class="btn s">Replace file</button></span>'],
 [f'<b>NYU Media Release for Minors</b> {nyu}','Minors',fl(5),'1','<span style="display: block; text-align: right"><button type="button" class="btn s">Replace file</button></span>'],
 ['<b>Crowd Notice</b>','Posted on set',fl(2),'1','<span style="display: block; text-align: right"><button type="button" class="btn s">Replace file</button></span>'],
 ['<b>Location Agreement</b>','Locked locations',fl(7),'2','<span style="display: block; text-align: right"><button type="button" class="btn s">Replace file</button></span>'],
 [f'<b>NYU Crew Deal Memo</b> {nyu}','Crew',fl(6),'2','<span style="display: block; text-align: right"><button type="button" class="btn s">Replace file</button></span>']],True)
days='<div class="tog" role="group" aria-label="Day"><button type="button">Day 3</button><button type="button">Day 4</button><button type="button" class="on">Day 5</button></div>'
cp=lambda v:f'<input class="fld num" aria-label="Copies" value="{v}" style="width: 64px">'
g+=group('Blank forms to bring','Day 5 · Farm Stand',days+'<a href="OnSetPacket.dc.html" style="font-weight: 700">Day 5 packet ↗</a>',[0,240,150],['Form','For','Copies'],[
 ['<b>NYU Media Release</b>','5 not signed',cp(8)],
 ['<b>NYU Media Release for Minors</b>','1 not signed',cp(2)],
 ['<b>Crowd Notice</b>','Farm Stand',cp(2)],
 ['<b>Location Agreement</b>','Route 94 farm stand',cp(2)]],True)
body=f'<div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap"><h1 style="font-family: \'EB Garamond\', serif; font-size: 34px; margin: 0">Forms</h1><div style="margin-left: auto; display: flex; gap: 8px"><button type="button" class="btn o">+ Form</button></div></div><div style="display: flex; flex-direction: column; gap: 8px">{g}</div>'
out['Forms']=(page('Forms','Forms',860,body),1360,860)
# ---------- 51a Form fields
bars=lambda n,last=60:''.join(f'<div class="bar" style="width: {100 if i<n-1 else last}%"></div>' for i in range(n))
pf=lambda l,v,x,y,w:f'<div class="pf" style="left: {x}px; top: {y}px; width: {w}px"><small>{l}</small>{v}</div>'
pagebox=f'''<div class="pg" style="width: 620px; height: 802px; flex: none; box-sizing: border-box; padding: 56px 60px">
<div class="bar" style="width: 46%; height: 16px; background: #111; margin-bottom: 30px"></div>
<div style="height: 30px; margin-bottom: 22px"></div>
{bars(4,40)}<div style="height: 62px"></div>{bars(7,72)}<div style="height: 14px"></div>{bars(6,35)}<div style="height: 14px"></div>{bars(4,55)}
<div style="position: absolute; left: 60px; right: 60px; bottom: 70px; display: grid; grid-template-columns: 1.6fr 1fr; gap: 26px"><div><div class="ln"></div><div class="lbl" style="margin-top: 4px">Signature</div></div><div><div class="ln"></div><div class="lbl" style="margin-top: 4px">Date</div></div></div>
{pf('Production','Orchard Hours',60,104,190)}{pf('Shoot dates','Mar 9, Mar 12',300,104,170)}{pf('Name','Luz Cardenas',60,252,220)}{pf('Role','MARISOL',320,252,150)}
</div>'''
def fgrp(n,items): return f'<div><div class="lbl" style="margin-bottom: 7px">{n}</div>'+''.join(f'<button type="button" class="fc{" on" if o else ""}">{t}</button>' for t,o in items)+'</div>'
rail=f'''<div class="card" style="flex: 1; min-width: 260px; padding: 18px; display: flex; flex-direction: column; gap: 18px">
{fgrp('Person',[('Name',1),('Role',1),('Address',0),('Phone',0),('Email',0),('Guardian',0),('Union',0)])}
{fgrp('Production',[('Production',1),('Company',0),('Producer',0),('Director',0),('Shoot dates',1),('Today’s date',0)])}
{fgrp('Location',[('Location',0),('Address',0),('Owner',0),('Dates',0),('Fee',0)])}
<button type="button" class="btn" style="align-self: flex-start">+ Your own field</button>
</div>'''
body=f'''<div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap"><a href="Forms.dc.html" style="font-weight: 900">‹ Forms</a><h1 style="font-family: 'EB Garamond', serif; font-size: 34px; margin: 0">NYU Media Release</h1><div class="tog" role="group" aria-label="View"><button type="button" class="on">Fields</button><button type="button">Blank</button></div>
<div style="margin-left: auto; display: flex; gap: 8px; align-items: center"><label style="display: flex; gap: 8px; align-items: center"><span class="lbl">Show as</span><select class="fld" style="width: 170px"><option>Luz Cardenas</option></select></label><button type="button" class="btn">Print</button></div></div>
<div style="display: flex; gap: 24px; align-items: flex-start; flex-wrap: wrap">{pagebox}{rail}</div>'''
out['FormFields']=(page('A form, opened','Forms',1040,body),1360,1040)

# ---------- 52 People · Info Forms
phdr=hdr.replace('Clearances &amp; Releases','People')
def ppage(title,h,body):
    tabs=[('Roster','ProdPeople.dc.html'),('Contact List','ProdPeople.dc.html'),('Info Forms','InfoForms.dc.html')]
    nv='<nav style="display: flex; align-items: stretch; background: #fff; border-bottom: 1px solid #ddd6c9; padding: 0 20px; flex-wrap: wrap">'+''.join(f'<a href="{f}" style="display: flex; align-items: center; gap: 7px; padding: 11px 15px; color: #111; font-weight: {900 if n=="Info Forms" else 700}; border-bottom: 3px solid {"#bd5103" if n=="Info Forms" else "transparent"}">{n}</a>' for n,f in tabs)+'</nav>'
    return HEAD('People · '+title)+f'<div style="min-height: {h}px; background: #fbf9f5; font-family: Lato, sans-serif; color: #111; font-size: 13px; display: flex; flex-direction: column">\n{phdr}\n{nv}\n<main style="max-width: 1080px; width: 100%; margin: 0 auto; box-sizing: border-box; padding: 22px 24px 60px; display: flex; flex-direction: column; gap: 14px">\n{body}\n</main>\n</div>'+FOOT(1360,h)
ck=lambda on,l:f'<input type="checkbox" class="ck" aria-label="{l}"{" checked" if on else ""}>'
def q(inc,f,t,req,opt=''): return [ck(inc,'Include'),f'<b>{f}</b>',t,opt,ck(req,'Required')]
QC=[44,0,130,330,90]; QH=['','Question','Answer','Options','Required']
def ihead(view):
    return f'<div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap"><h1 style="font-family: \'EB Garamond\', serif; font-size: 34px; margin: 0">Info Forms</h1><div class="tog" role="group" aria-label="Form"><button type="button" class="on">Cast</button><button type="button">Crew</button></div><div class="tog" role="group" aria-label="View"><button type="button"{" class=\"on\"" if view==0 else ""}>Questions</button><button type="button"{" class=\"on\"" if view==1 else ""}>Sent &amp; Returned</button></div><div style="margin-left: auto; display: flex; gap: 8px"><button type="button" class="btn">Preview</button><button type="button" class="btn o">Download PDF</button></div></div>'
g=group('Contact','7','',QC,QH,[q(1,'Full legal name','Short text',1),q(1,'Preferred name','Short text',0),q(1,'Pronouns','Short text',0),q(1,'Character','Short text',1),q(1,'Phone','Phone',1),q(1,'Email','Email',1),q(1,'Address (For Transportation Planning)','Long text',1)],True,'Add a question')
g+=group('Emergency Contact','3','',QC,QH,[q(1,'Name','Short text',1),q(1,'Relationship','Short text',1),q(1,'Phone','Phone',1)],False,'Add a question')
g+=group('Representation and Union','2','',QC,QH,[q(1,'Agent or manager (name, phone, email)','Long text',0),q(1,'Union status','Choose one',1,'SAG-AFTRA · SAG-AFTRA eligible · Non-union · Other')],True,'Add a question')
g+=group('Minors','3','',QC,QH,[q(1,'Will you be under 18 on any shoot date?','Yes/No',1),q(1,'Parent or guardian name','Short text',0),q(1,'Parent or guardian phone and email','Short text',0)],False,'Add a question')
for n,c in [('Wardrobe','5'),('Hair and Makeup','6'),('Skills','2'),('Logistics','3')]:
    g+=group(n,c,'',QC,QH,[q(1,'Height','Short text',0)],False,'Add a question')
g+=group('Credits and Promo','1 of 2','',QC,QH,[q(1,'Name as it should appear in the credits','Short text',1),q(0,'Social handles or website','Short text',0)],False,'Add a question')
g+=group('Signature','2','',QC,QH,[q(1,'Signature','Signature',1),q(1,'Date','Date',1)],False,'Add a question')
body=ihead(0)+f'<div style="display: flex; flex-direction: column; gap: 8px">{g}<button type="button" class="btn" style="align-self: flex-start">+ Section</button></div>'
out['InfoForms']=(ppage('Info Forms',1280,body),1360,1280)
IR=['Not sent','Sent','Returned']
g=group('Cast','3','',[0,170,130,130,220],['Name','As','Sent','Status',''],[
 ['<b>Tess Albright</b>','JUNE','Feb 24',rs(3,IR),''],
 ['<b>Harold Brenner</b>','WALT','Feb 24',rs(3,IR),'<span style="display: block; text-align: right"><button type="button" class="btn s o">Review 4 answers</button></span>'],
 ['<b>Luz Cardenas</b>','MARISOL','Mar 1',rs(2,IR),'<span style="display: block; text-align: right"><button type="button" class="btn s">Upload filled PDF</button></span>']],True)
g+=group('Background','6','',[0,170,130,130,220],['Name','As','Sent','Status',''],[
 ['<b>Ana Reyes</b>','Customer','',rs(1,IR),'<span style="display: block; text-align: right"><button type="button" class="btn s">Upload filled PDF</button></span>']],False)
body=ihead(1)+f'<div style="display: flex; flex-direction: column; gap: 8px">{g}</div>'
out['InfoFormsReturned']=(ppage('Info Forms · Sent & Returned',520,body),1360,520)
for k,(s,w,h) in out.items():
    open(f'/home/claude/canvas/root/project/{k}.dc.html','w').write(s); print(k,len(s))
