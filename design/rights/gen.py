# Rights & Chain of Title mock (Dec 12): python3 design/rights/gen.py  ->  design/rights/mock.html
# Chrome and styles from the Credits mock (which carries the live Clearances css). Sample: Orchard Hours.
# Agreed Dec 8 (7:28 PM) + Dec 12 (1:45-1:46 PM): tabs Owner & Sources · Chain · Registrations; Pocket Lawyer additions 7-14.
s=open('design/credits/mock.html').read()
base=s[s.index('<style>')+7:s.index('</style>')]
def e(t):return str(t).replace('&','&amp;').replace('<','&lt;')
def fold(t,cnt,body,open_=True,extra='',cls=''):
    return f'<details class="cl-g {cls}"{" open" if open_ else ""}><summary><span class="car">›</span><b>{t}</b><span class="cnt">{cnt}</span>{extra}</summary>{body}</details>'
TAG={'ok':'<span class="cl-sc s3">Signed</span>','sent':'<span class="cl-sc s2">Sent</span>','ns':'<span class="cl-sc s1">Not sent</span>',
     'cl':'<span class="cl-sc s3">Cleared</span>','pl':'<span class="cl-sc s2">Planned</span>','todo':'<span class="cl-sc s1">To do</span>',
     'none':'<span class="cl-sc s3">No paper needed</span>','post':'<span class="cl-sc s3">Notice posted</span>'}

def SIDE(pg):return ''.join(f'<a class="{"on" if t==pg else ""}">{t}</a>' for t in ['Owner & Sources','Chain','Registrations'])
def APP(pg):
    return f'''<div class="app"><div class="top"><span class="mk"><i></i>The Grove</span><span class="crumb">Sample · Orchard Hours<span>/</span>Rights &amp; Chain of Title</span><span class="r"><button>Script Desk</button><button>Shot Plot</button><button>Settings</button></span></div>
<div class="stg"><span>Development ✓</span><span>Pre-Production ✓</span><span>Physical Production ✓</span><span class="on">● Post-Production</span><span>Distribution</span></div>
<div class="tools"><span>Post Schedule</span><span>Credits</span><span>Clearances &amp; Releases</span><span class="on">Rights &amp; Chain of Title</span><span>Budget &amp; Books</span><span>Production Timeline</span><span>People</span></div>
<div class="body"><div class="side"><h4>Rights</h4>{SIDE(pg)}<h4>Share</h4><a class="{"on" if pg=="Print" else ""}">Print</a></div><div class="main"><div class="cl">'''
END='</div></div></div></div>'
def top(h1,btns=''):return f'<div class="cl-top"><h1>{h1}</h1><div class="sp">{btns}</div></div>'

# ---------- the chain, in order. Each link: (what, who / detail, tag, where it lives, gap reason or '')
LINKS=[
 ('Sources','Original',[('Original story','Max Reyes','none','',''),]),
 ('Script','1 writer · the owner',[('Written by','Max Reyes · White draft Oct 20 → Blue draft Nov 18','none','Script Desk',''),]),
 ('Cast','5 of 6 signed',[('June','Tess Albright · NYU Media Release','ok','Releases',''),('Walt','Harold Brenner · NYU Media Release','ok','Releases',''),
   ('Marisol','Luz Cardenas · NYU Media Release','sent','Releases','Sent Dec 3 · not signed back'),('Regular','Gil Ostrow · NYU Media Release','ok','Releases',''),
   ('Day player · Farmhand','Rob Esposito · NYU Media Release','ok','Releases',''),('Background · Day 2 market','6 people · crowd notice','post','Releases','')]),
 ('Music','3 pieces · 1 open',[('Orchard Hours (Main Theme)','Original score · Theo Lang','none','Music',''),
   ('Night Swim · Sync','Low Tide Songs (publisher) · Festivals and online','ok','Clearances',''),
   ('Night Swim · Master','Low Tide Records (label)','pl','Clearances','Planned · no signed license yet'),
   ('Hush, Little Baby','Public domain · arr. Theo Lang','none','Music','')]),
 ('On screen','4 items · 1 open',[('Cereal box','Brands & Logos · Keep out of frame','cl','Clearances',''),('“Harvest” painting','Artwork & Photos · Permission','pl','Clearances','Planned · permission not in hand'),
   ('Warwick Gazette','Printed & On Screen · Replace (prop paper)','cl','Clearances',''),('Stand sign “Route 94 Farm Stand”','Names & Likenesses · Permission · All media','cl','Clearances','')]),
 ('Locations','2 of 2 signed',[('Hollow Creek Orchard','Location agreement','ok','Locations',''),('The Reyes house','Location agreement','ok','Locations','')]),
]
def lrow(w,d,t,home,gap,openwhy=False):
    bad=' bad' if gap else ''
    r=f'<tr class="cr-r"><td class="cr-e{bad}"></td><td><b>{e(w)}</b></td><td>{e(d)}</td><td class="rt-tg">{TAG[t]}</td><td class="rt-h">{f"<a class=cl-a>{home}</a>" if home else ""}</td></tr>'
    if gap and openwhy:
        act='Open in Releases' if home=='Releases' else 'Open in Clearances'
        r+=f'<tr class="cr-why"><td colspan="5"><b>Missing link</b><span>{e(gap)}</span><button class="cl-btn">{act}</button></td></tr>'
    return r
def chain(openwhy=(),folded_ok=True):
    out='<div class="rt-ch">'
    for k,(g,cnt,rows) in enumerate(LINKS,1):
        gaps=sum(1 for r in rows if r[4])
        body=f'<table class="cl-t"><colgroup><col style="width:8px"><col style="width:26%"><col><col style="width:150px"><col style="width:96px"></colgroup><tbody>{"".join(lrow(*r,openwhy=(g in openwhy)) for r in rows)}</tbody></table>'
        node=f'<span class="rt-n{" bad" if gaps else ""}">{k}</span>'
        out+=f'<div class="rt-lk">{node}{fold(g,cnt,body,open_=(gaps>0 or not folded_ok))}</div>'
    out+=f'<div class="rt-lk end"><span class="rt-n own">✓</span><div class="rt-own"><span>Owner</span><b>Max Reyes</b><em>Director</em></div></div></div>'
    return out
CLEARED='<div class="rt-cf"><span class="rt-cfl">Cleared for</span><b>Festivals and online</b><span class="rt-op">3 items open</span><span class="rt-lim">Narrowest: <a class="cl-a">Night Swim · Sync</a></span></div>'
BTN='<button class="cl-btn">Print ▾</button><button class="cl-btn o">Chain binder</button>'
S1=APP('Chain')+top('Chain of Title',BTN)+CLEARED+chain()+END
S2=APP('Chain')+top('Chain of Title',BTN)+CLEARED+chain(openwhy=('Cast','Music'))+END

# ---------- Owner & Sources
OWN='''<div class="rt-card"><div class="rt-ck"><span>Owner</span><b>Max Reyes</b><em>Director · from People</em></div><div class="rt-ca"><select class="rt-sel"><option>Max Reyes · Director</option><option>A person…</option><option>A company…</option></select></div></div>'''
WR='<table class="cl-t"><colgroup><col style="width:8px"><col style="width:22%"><col><col style="width:210px"><col style="width:34px"></colgroup><thead><tr><th></th><th>Writer</th><th>Drafts</th><th>Paper</th><th></th></tr></thead><tbody>'+\
   '<tr class="cr-r"><td class="cr-e"></td><td><b>Max Reyes</b></td><td>White Oct 20 · Blue Nov 18</td><td>'+TAG['none']+'</td><td class="cr-x">✕</td></tr>'+\
   '<tr class="cr-r"><td class="cr-e bad"></td><td><b>Nell Park</b></td><td>Blue Nov 18</td><td><select class="rt-sel"><option>Certificate of authorship</option><option>Collaboration agreement</option><option>Assignment</option></select> <button class="cl-btn s">Upload signed</button></td><td class="cr-x">✕</td></tr>'+\
   '<tr><td></td><td colspan="4"><input class="cl-add" placeholder="+ Writer"></td></tr></tbody></table>'
ROLES=['Producer','Co-producer','Director','1st AD','DP','Production Designer','Editor','Composer','Storyboard Artist','Sound Designer','Colorist']
PBR='<div class="rt-roles">'+''.join(f'<label class="cr-ck"><input type="checkbox"> {r}</label>' for r in ROLES)+'</div>'
MKT='<table class="cl-t"><tbody><tr><td><input class="cl-add" placeholder="+ Person (poster, trailer, website…)"></td></tr></tbody></table>'
TTL='<div class="g2 rt-g"><label><span>Searched by</span><input placeholder=""></label><label><span>Date</span><input type="date"></label><label><span>Result</span><select class="rt-sel"><option></option><option>Clear</option><option>Similar titles found</option></select></label><label><span>Report</span><button class="cl-btn s">Upload</button></label></div>'
SRC_OPEN='<div class="rt-src"><div class="g2 rt-g"><label><span>Based on</span><select class="rt-sel"><option>Original</option><option>A book or story</option><option>An article</option><option>A real person’s life</option><option>An earlier script</option><option>Other</option></select></label></div></div>'
S3=APP('Owner & Sources')+top('Owner & Sources')+OWN+fold('Sources','Original',SRC_OPEN,open_=False)+fold('Script','2 writers · 1 needs a paper',WR)+\
   fold('Papers by role','none',PBR,open_=False)+fold('Marketing','none',MKT,open_=False)+fold('Title search','',TTL,open_=False)+END

# ---------- Registrations: empty, then adding
REG_E='<div class="rt-empty">No registrations.</div><div class="rt-add"><button class="cl-btn">+ Registration</button><button class="cl-btn">+ Recorded document</button></div>'
REG='<table class="cl-t"><colgroup><col style="width:170px"><col><col style="width:150px"><col style="width:120px"><col style="width:120px"><col style="width:34px"></colgroup><thead><tr><th>Kind</th><th>What</th><th>Number</th><th>Date</th><th>Fee</th><th></th></tr></thead><tbody>'+\
    '<tr class="cr-r"><td>Copyright · registration</td><td><b>Orchard Hours</b> · motion picture</td><td><input value="PAu 4-512-118"></td><td><input value="2027-03-02" type="date"></td><td><input value="$85"></td><td class="cr-x">✕</td></tr>'+\
    '<tr class="cr-r"><td>Copyright · recorded document</td><td><b>Distribution agreement</b> · Low Tide Releasing</td><td><input value="V15012 D417"></td><td><input value="2027-05-10" type="date"></td><td><input value="$215"></td><td class="cr-x">✕</td></tr></tbody></table>'+\
    '<div class="rt-add"><button class="cl-btn">+ Registration</button><button class="cl-btn">+ Recorded document</button></div>'
S4=APP('Registrations')+top('Registrations')+fold('Registrations','0',REG_E)+'<div class="rt-sep">Later, on a film that registers (example)</div>'+fold('Registrations','2',REG)+END

# ---------- Print (per-row format buttons, like Credits)
PRN=[('Chain summary','One page: every link, its paper, the gaps, and what the film is cleared for','PDF'),
     ('Document index','Every paper in the chain, where it lives, signed date','PDF'),
     ('Chain binder','The index plus every linked paper, ready to hand over','ZIP')]
S5=APP('Print')+top('Print')+'<table class="cl-t rt-pr"><tbody>'+''.join(f'<tr><td><b>{a}</b><div class="rt-d">{b}</div></td><td class="rt-fb">{"".join(f"<button class=cl-btn>{x}</button>" for x in c.split(" · "))}</td></tr>' for a,b,c in PRN)+'</tbody></table>'+\
   '''<div class="rt-paper"><div class="rp-h"><b>Orchard Hours</b><span>Chain of Title · Dec 18, 2026</span></div>
<div class="rp-o">Owner: <b>Max Reyes</b> · Cleared for: <b>Festivals and online</b> · <span class="rp-bad">3 open</span></div>
<table class="rp-t"><thead><tr><th>Link</th><th>Paper</th><th>Status</th></tr></thead><tbody>'''+\
   ''.join(f'<tr><td>{g}</td><td>{d}</td><td class="{"rp-bad" if gp else ""}">{w}</td></tr>' for g,d,w,gp in [('Sources','Original','No paper needed',0),('Script','Max Reyes (owner)','No paper needed',0),('Cast','6 releases','5 signed · 1 sent',1),('Music','Night Swim sync / master','Sync signed · master planned',1),('On screen','4 items','3 cleared · 1 planned',1),('Locations','2 agreements','Signed',0)])+\
   '</tbody></table><div class="rp-f">ORCHARD_HOURS_Chain of Title_2026-12-18.pdf</div></div>'+END

# ---------- the Music clearance panel, split into Sync + Master
S6=APP('Chain').replace('<h4>Rights</h4>'+SIDE('Chain'),'<h4>Clearances &amp; Releases</h4>'+''.join(f'<a class="{"on" if t=="Clearances" else ""}">{t}</a>' for t in ['Releases','Clearances','Music','Permits','Forms'])).replace('<span class="on">Rights &amp; Chain of Title</span>','<span>Rights &amp; Chain of Title</span>').replace('<span>Clearances &amp; Releases</span>','<span class="on">Clearances &amp; Releases</span>',1).replace('/</span>Rights &amp; Chain of Title','/</span>Clearances &amp; Releases')+\
   '<div class="rt-split"><div class="clp"><div class="hd"><input class="nm" value="Night Swim"></div><div class="chips"><span class="cl-sc s2">Planned</span><span class="rt-k">Music · Licensed</span></div>'+\
   ''.join(f'''<details open><summary>{t}</summary><div class="g2"><label><span>Rights holder</span><input value="{h}"></label><label><span>Status</span><select class="cl-scs {c}"><option>{st}</option></select></label><label><span>Where it can show</span><select><option>{w}</option></select></label><label><span>Signed copy</span>{u}</label></div></details>''' for t,h,st,c,w,u in [
     ('Sync · the song (publisher)','Low Tide Songs','Cleared','s3','Festivals and online','<a class="cl-a">Night Swim sync license.pdf</a>'),
     ('Master · the recording (label)','Low Tide Records','Planned','s2','','<button class="cl-btn s">Upload</button>')])+\
   '<details><summary>Fee</summary></details><details><summary>Notes</summary></details></div></div>'+END

# ---------- Credits legal line, reading the owner
S7=APP('Chain').replace('<h4>Rights</h4>'+SIDE('Chain'),'<h4>Credits</h4>'+''.join(f'<a class="{"on" if t=="Credit List" else ""}">{t}</a>' for t in ['Credit List','Promised','Sign-Off'])).replace('<span class="on">Rights &amp; Chain of Title</span>','<span>Rights &amp; Chain of Title</span>').replace('<span>Credits</span>','<span class="on">Credits</span>',1).replace('/</span>Rights &amp; Chain of Title','/</span>Credits')+\
   top('Credit List')+fold('Crawl · legal lines','3','<table class="cl-t"><colgroup><col style="width:8px"><col><col style="width:34px"></colgroup><tbody><tr class="cr-r"><td class="cr-e"></td><td>Filmed on location in Warwick, New York</td><td class="cr-x">✕</td></tr><tr class="cr-r rt-hl"><td class="cr-e"></td><td>© 2027 Max Reyes. All rights reserved.</td><td class="cr-x">✕</td></tr><tr class="cr-r"><td class="cr-e"></td><td>The characters and events depicted in this film are fictitious. Any similarity to actual persons, living or dead, is purely coincidental.</td><td class="cr-x">✕</td></tr></tbody></table>')+END

# ---------- phone
PH=''.join(f'<div class="ph-r{" bad" if gp else ""}"><span class="rt-n{" bad" if gp else ""}">{k}</span><div><div class="ph-ro">{g}</div><div class="ph-n">{c}</div></div></div>' for k,(g,c,gp) in enumerate([('Sources','Original',0),('Script','1 writer · the owner',0),('Cast','5 of 6 signed',1),('Music','3 pieces · 1 open',1),('On screen','4 items · 1 open',1),('Locations','2 of 2 signed',0)],1))
S8=f'''<div class="ph"><div class="top"><span class="mk"><i></i>The Grove</span></div><div class="ph-tabs"><span>Owner &amp; Sources</span><span class="on">Chain</span><span>Registrations</span><span>Print</span></div><div class="cl" style="padding:14px"><div class="rt-cf ph-cf"><span class="rt-cfl">Cleared for</span><b>Festivals and online</b><span class="rt-op">3 items open</span></div>{PH}<div class="ph-r own"><span class="rt-n own">✓</span><div><div class="ph-ro">Owner</div><div class="ph-n">Max Reyes · Director</div></div></div></div></div>'''

Q={}
Q['r1']='''<div class="q"><b>1 · Chain.</b> The links run in order, from Sources down to the Owner. Each link is a folded group: groups with nothing missing stay folded, and groups with a missing link open with a red left edge on that row. Every paper opens where it already lives (Releases, Clearances, Locations, Music). Crew don't appear, since no role is ticked under Papers by role. The <b>Cleared for</b> line at the top names the item that sets the limit.
<ol><li>Is the numbered spine (1–6 down to the owner) the right way to read it, or would you rather have plain folded groups with no spine?</li><li>Should the folded groups with nothing missing still list their rows when opened (as here), or only show a count?</li></ol></div>'''
Q['r2']='''<div class="q"><b>2 · A missing link, clicked.</b> Clicking the red edge shows what's missing and a button to the place where you fix it. Rights never changes a release or a clearance itself. Nothing to answer unless something looks wrong.</div>'''
Q['r3']='''<div class="q"><b>3 · Owner &amp; Sources.</b> The owner comes from People (the Director) and can be changed to another person or a company. Sources starts folded as Original. Script lists each writer with the drafts they worked on, taken from Script Desk. The owner needs no paper. Any other writer (here, Nell Park as an example) gets a red edge until a signed certificate of authorship, collaboration agreement or assignment is uploaded. Papers by role, Marketing and Title search all start folded and empty.
<ol><li>For another writer, are these three paper types the right choices, or should it just be one "Writer's paper" upload?</li></ol></div>'''
Q['r4']='''<div class="q"><b>4 · Registrations.</b> Empty and quiet by default. "+ Recorded document" covers a transfer or deal filed with the Copyright Office. Any fee you type goes to Budget &amp; Books through Incoming. The lower table is only an example of a film that registers later. Nothing to answer unless something looks wrong.</div>'''
Q['r5']='''<div class="q"><b>5 · Print.</b> Per-row format buttons, the same as Credits. The chain binder downloads a ZIP with the index PDF plus every linked signed paper, like the Wrap Book. Below is the one-page chain summary.
<ol><li>Should the binder also go into the Wrap Book ZIP, or stay its own download?</li></ol></div>'''
Q['r6']='''<div class="q"><b>6 · Music in Clearances, split.</b> A licensed piece gets two parts, Sync (the song, from the publisher) and Master (the recording, from the label), each with its own holder, status, scope and signed copy. On the Clearances list the piece shows the less finished of the two statuses. Original score, library and public domain pieces stay as one part.
<ol><li>Is "less finished of the two" the right status for the list row?</li></ol></div>'''
Q['r7']='''<div class="q"><b>7 · Credits legal line.</b> The © line now reads the Rights owner and the year of the first public screening you log (the current year until then). It's still editable in Credits. Nothing to answer unless something looks wrong.</div>'''
Q['r8']='''<div class="q"><b>8 · Phone.</b> The tabs become a segmented control, and the chain becomes a list of the six links with the owner at the end. Tapping a link opens its rows. Nothing to answer unless something looks wrong.</div>'''
SC=[('r1','1 · Chain',S1),('r2','2 · Missing link',S2),('r3','3 · Owner & Sources',S3),('r4','4 · Registrations',S4),('r5','5 · Print',S5),('r6','6 · Music split',S6),('r7','7 · Credits © line',S7),('r8','8 · Phone',S8)]

css=base+'''
.rt-cf{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;border:1.5px solid #111;background:#fff;padding:10px 14px}
.rt-cfl{font:900 11px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase}.rt-cf b{font:600 22px "EB Garamond",serif}
.rt-op{font-weight:900;color:#b3261e}.rt-lim{margin-left:auto;font-size:12.5px}
.rt-ch{display:flex;flex-direction:column;gap:10px;position:relative}
.rt-lk{display:grid;grid-template-columns:34px 1fr;gap:10px;align-items:start;position:relative}
.rt-lk:not(.end)::before{content:"";position:absolute;left:16px;top:30px;bottom:-12px;border-left:2px solid #111}
.rt-n{width:30px;height:30px;border-radius:50%;background:#1f7a3a;color:#fff;font:900 13px Lato,sans-serif;display:flex;align-items:center;justify-content:center;position:relative;z-index:1;margin-top:3px}
.rt-n.bad{background:#b3261e}.rt-n.own{background:#bd5103}
.rt-own{display:flex;gap:10px;align-items:baseline;border:1.5px solid #bd5103;background:#fff;padding:8px 14px}.rt-own span{font:900 11px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase}.rt-own b{font:600 22px "EB Garamond",serif}.rt-own em{font-style:normal}
.rt-tg{white-space:nowrap}.rt-h{text-align:right}
.rt-card{display:flex;align-items:center;gap:16px;border:1.5px solid #111;background:#fff;padding:12px 16px;flex-wrap:wrap}.rt-ck{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.rt-ck span{font:900 11px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase}.rt-ck b{font:600 24px "EB Garamond",serif}.rt-ck em{font-style:normal}.rt-ca{margin-left:auto}
.rt-sel{font:inherit;font-size:13px;border:1.5px solid #c9c0b0;padding:5px 6px;background:#fff}
.rt-roles{display:flex;flex-wrap:wrap;gap:8px 18px;padding:12px 16px}.rt-g{padding:12px 16px}.rt-src{padding:4px 0}
.rt-empty{padding:14px 16px;font-weight:700}.rt-add{display:flex;gap:8px;padding:10px 16px;flex-wrap:wrap}
.rt-sep{font:900 11px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase;margin-top:8px}
.rt-pr td{padding:12px 16px}.rt-d{font-size:12.5px;margin-top:2px}.rt-fb{text-align:right;white-space:nowrap}.rt-fb .cl-btn{margin-left:6px}
.rt-paper{background:#fff;border:1.5px solid #111;max-width:640px;padding:28px 32px;box-shadow:4px 4px 0 #111;font-family:Lato,sans-serif}
.rp-h{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #bd5103;padding-bottom:6px}.rp-h b{font:600 24px "EB Garamond",serif}.rp-h span{font-size:12px}
.rp-o{margin:10px 0;font-size:13px}.rp-bad{color:#b3261e;font-weight:900}
.rp-t{width:100%;border-collapse:collapse;font-size:12.5px}.rp-t th{background:#bd5103;color:#fff;text-align:left;padding:5px 8px}.rp-t td{border-bottom:1px solid #ddd;padding:5px 8px}
.rp-f{margin-top:14px;font-size:11px}
.rt-split{max-width:560px}.rt-k{font-size:12.5px;font-weight:700}
.rt-hl td{background:#fff3e8}
.ph-r{display:flex;gap:12px;align-items:center;border:1.5px solid #111;background:#fff;padding:10px 12px;margin-top:8px;position:relative}.ph-r.bad{border-left:6px solid #b3261e}
.ph-cf b{font-size:19px}
@media(max-width:700px){.rt-lim{margin-left:0}}
'''
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Grove · Rights &amp; Chain of Title mock</title>
<meta name="claude:search" content="A clickable mock-up of a Rights and Chain of Title tool for a film production site: the chain of signed papers from sources to the owner, missing links, owner and sources, registrations, print and binder, music sync and master split, the credits copyright line, and phone. Eight screens with design questions above each.">
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Lato:wght@400;700;900&display=swap" rel="stylesheet">
<style>{css}</style></head><body>
<div class="mnav"><b>Rights · mock</b>{''.join(f'<a href="#{k}">{t}</a>' for k,t,_ in SC)}</div>
{''.join(f'<section class="scr" id="{k}">{Q[k]}{h}</section>' for k,t,h in SC)}
<script>
const go=()=>{{const id=(location.hash||'#r1').slice(1);document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));document.querySelectorAll('.mnav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+id));scrollTo(0,0)}};
addEventListener('hashchange',go);go();
</script></body></html>'''
open('design/rights/mock.html','w').write(html)
print('ok',len(html))
