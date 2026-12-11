# Wrap Book mock (Dec 11): python3 design/wrap/gen.py  ->  design/wrap/mock.html
import re
s=open('design/storyboard/mock.html').read()
base=s[s.index('<style>')+7:s.index('/* storyboard */')]
css=base+r"""
.wb{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:18px;align-items:start}
.card{background:#fff;border:1px solid #ddd6c9}
.card h3{font:600 20px "EB Garamond",serif;margin:0;padding:12px 16px 6px}
.sec{border-top:1px solid #ddd6c9}.sec>summary{list-style:none;cursor:pointer;display:flex;gap:10px;align-items:baseline;padding:10px 16px;font-weight:900;font-size:13.5px}
.sec>summary::-webkit-details-marker{display:none}.sec>summary .car{display:inline-block;width:12px;transition:transform .12s}.sec[open]>summary .car{transform:rotate(90deg)}
.sec>summary .c{font-size:12px}.sec>summary .r{margin-left:auto;font-size:12px}
.row{display:grid;grid-template-columns:18px 22px minmax(0,1fr) auto 56px;gap:8px;align-items:center;padding:8px 16px;border-top:1px solid #ece4d6;font-size:13px}
.row .hd{font-weight:900;letter-spacing:-1px;cursor:grab}.row .nm b{font-weight:900}.row .nm small{display:block;font-weight:700;font-size:11.5px}
.row .pg{text-align:right;font-weight:700;font-size:12px}.row.off .nm b{font-weight:700}
.bx{width:16px;height:16px;border:1.5px solid #111;background:#fff;display:inline-block;position:relative;cursor:pointer}.bx.on{background:var(--or);border-color:var(--or)}
.bx.on:after{content:"";position:absolute;left:4px;top:0;width:4px;height:9px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}
.tg{display:inline-block;font-size:9.5px;font-weight:900;letter-spacing:.05em;padding:2px 6px;margin-left:4px;white-space:nowrap}.tg.g{background:#d6ecd9;color:#1f5a28}.tg.r{background:#f8d9dc;color:#8a0010}
.sig{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:6px 16px 14px}
.sig>div{border:1.5px solid #111;padding:8px 10px;min-height:92px;display:flex;flex-direction:column;gap:4px}.sig b{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase}
.sig .ink{font:italic 600 26px "EB Garamond",serif;color:#1f3863;line-height:1}.sig small{font-weight:700;font-size:11.5px}.sig .b{align-self:flex-start;margin-top:auto}
.st{padding:0 16px 12px;font-weight:700}.st b{font:600 22px "EB Garamond",serif;margin-right:6px}
.rc{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:9px 16px;border-top:1px solid #ece4d6;font-size:13px}
.rc b{display:block}.rc small{font-weight:700;font-size:11.5px}.rc .snt{display:inline-flex;gap:6px;align-items:center;font-weight:700;font-size:12px}
.rc.on{background:var(--tint);box-shadow:inset 4px 0 0 var(--or)}
.add{padding:9px 16px;border-top:1px solid #ece4d6;font-style:italic}
.dl{display:flex;gap:8px;padding:12px 16px;border-top:1px solid #ddd6c9;flex-wrap:wrap}
.chg{background:#fff;border:1.5px solid #111;border-left:6px solid var(--or);padding:10px 14px;margin-bottom:14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.chg .r{margin-left:auto;display:flex;gap:8px}
.drag{outline:2px dashed var(--or);outline-offset:-2px;background:#fff8f1}
.mkn{font-weight:700;font-size:12px;margin:0 0 10px;padding:0 16px}
.mnav{position:sticky;top:0}
"""
APP_TOP='''<div class="app">
 <div class="top"><span class="mk"><i></i>The Grove</span><span class="crumb">Sample · Orchard Hours<span>/</span>Wrap</span><span class="r"><button>Script Desk</button><button>Shot Plot</button><button>Settings</button><button class="sh">Share</button></span></div>
 <div class="stg"><span>Development ✓</span><span>● Pre-Production</span><span class="on">● Physical Production</span><span>Post-Production</span><span>Distribution</span></div>
 <div class="tools"><span>Call Sheets</span><span>Day Tracker (LIVE)</span><span>DPRs</span><span>On-Set Paperwork</span><span class="on">Wrap</span><span>Schedule</span><span>Shot List Sequencer</span><span>People</span><span>Locations</span><span>Clearances &amp; Releases</span><span>Production &amp; Set Needs</span></div>
 <div class="body"><div class="side"><h4>Wrap</h4><a>Close-Out</a><a>Union</a><a class="on">Wrap Book</a></div>
 <div class="main">'''
APP_END='</div></div></div>'
B=lambda on=True:f'<span class="bx{" on" if on else ""}"></span>'
MONEY='<span class="tg r">MONEY</span>';CONT='<span class="tg r">CONTACTS</span>';SIGN='<span class="tg g">SIGNED COPIES</span>'
secs=[('Front',[('Contents','Made from what is ticked','1'),('Close-Out','Wrap · what was still open when it was finalized','1')]),
 ('Schedule &amp; days',[('Final stripboard','Schedule','2'),('Master call sheets · Days 1–5','Call Sheets · the version sent','10'),('DPRs · Days 1–5','DPRs · front and back','10'),('Script progress','DPRs','1')]),
 ('On set',[('Continuity reports','On-Set Paperwork','14'),('Camera reports','On-Set Paperwork','6'),('Sound reports','On-Set Paperwork','5'),('Equipment checklists · loss &amp; damage','On-Set Paperwork','5'),('Location condition · before and after','On-Set Paperwork · with photos','6'),('Incident reports','On-Set Paperwork','1')]),
 ('Paperwork',[('Releases log','Clearances &amp; Releases','2'),('Signed releases','Clearances &amp; Releases · uploaded copies','18',SIGN),('Crew deal memos','Clearances &amp; Releases · uploaded copies','12',SIGN),('Location agreements','Locations · uploaded copies','6',SIGN),('Clearances log','Clearances &amp; Releases','1')]),
 ('Union',[('Cast list','Wrap · Union','1'),('Time record','Wrap · Union · from the DPRs','3'),('SAG-AFTRA forms','Clearances &amp; Releases · uploaded copies','4',SIGN)]),
 ('Money',[('Final budget · top sheet','Budget &amp; Books','1',MONEY),('Cost report','Budget &amp; Books','3',MONEY),('Expenses ledger','Budget &amp; Books','4',MONEY),('Receipts','Budget &amp; Books · photos','9',MONEY+SIGN),('Kept items','Wrap · Close-Out','1')]),
 ('People',[('Cast &amp; crew contact list','People','2',CONT)])]
def row(x,on,drag):
    n,src,pg=x[0],x[1],x[2];tags=x[3] if len(x)>3 else ''
    return f'<div class="row{"" if on else " off"}{" drag" if drag else ""}"><span class="hd">⋮⋮</span>{B(on)}<span class="nm"><b>{n}</b><small>{src}</small></span><span>{tags}</span><span class="pg">{pg if on else ""}</span></div>'
def sections(off=(),drag=None,opened=('Schedule &amp; days','On set')):
    tot=sum(int(x[2]) for g,L in secs for x in L if x[0] not in off)
    h=f'<div class="card"><h3>Sections</h3><div class="mkn">In the order of the shoot · drag to reorder · {tot} pages</div>'
    for g,L in secs:
        on=[x for x in L if x[0] not in off];pg=sum(int(x[2]) for x in on)
        h+=f'<details class="sec"{" open" if g in opened else ""}><summary><span class="car">▸</span>{g}<span class="c">{len(on)} of {len(L)}</span><span class="r">{pg} pages</span></summary>'
        h+=''.join(row(x,x[0] not in off,drag==x[0]) for x in L)+'</details>'
    return h+'</div>'
def finalize(state):
    if state=='draft':
        p='<div><b>Producer</b><small>Arsh</small><button class="b or">Sign</button></div>';d='<div><b>Director</b><small>Max Reyes</small><small>Not signed yet</small></div>';st='<div class="st"><b>Draft</b>Final once both sign</div>'
    else:
        p='<div><b>Producer</b><span class="ink">Arsh</span><small>Mon, Dec 28</small></div>';d='<div><b>Director</b><span class="ink">M. Reyes</span><small>Mon, Dec 28</small></div>';st='<div class="st"><b>Final · v1</b>Mon, Dec 28</div>'
    return f'<div class="card"><h3>Finalize</h3>{st}<div class="sig">{p}{d}</div></div>'
def recips(sel=None):
    R=[('NYU Production Office','Whole book',True),('Editor','5 sections · 36 pages',False),('Production Designer · Ada Quinn','3 sections · 9 pages',False),('Producer · Arsh','Whole book',False)]
    h='<div class="card"><h3>Recipients</h3>'+''.join(f'<div class="rc{" on" if sel==n else ""}"><span><b>{n}</b><small>{s}</small></span><span class="snt">{B(snt)} Sent</span><span class="b">PDF</span></div>' for n,s,snt in R)
    return h+'<div class="add">Add a recipient…</div><div class="dl"><span class="b or">Download PDF</span><span class="b">Download ZIP</span><span class="b">Preview</span></div></div>'
Q1='''<div class="q"><b>Wrap Book · the page (draft).</b> Built only from what the tools already hold; nothing is typed here. From your Dec 8 answers: one PDF and a ZIP, several departments receive it, the producer and the director finalize it. Groups fold so the page stays short.
<ol><li><b>Finalize:</b> both the producer AND the director sign with their saved signature (like the DPR's Approval), and only then is it <b>Final</b>. Or should either one be enough?</li>
<li><b>Sections:</b> every report the tools can print, ticked, in the order of the shoot, drag to reorder. Anything to add, drop, or start unticked?</li>
<li><b>Signed copies</b> (uploaded releases, deal memos, agreements, SAG-AFTRA forms, receipt photos): as pages inside the one PDF AND as their own files in the ZIP? Or in the ZIP only?</li></ol></div>'''
Q2='''<div class="q"><b>After it's final.</b> Nothing locks (your rule: updates keep cascading). If something in the book changes in its tool afterwards, the page says what changed; Make v2 takes the changes in as a new draft and both sign again. Earlier versions stay downloadable.
<ol start="4"><li>Is that right? Or should changes after the final stay out of the book until you choose to take them in? (That's what Make v2 does here; the other way would be that the book always shows today's numbers and the final is only a saved copy.)</li></ol></div>'''
Q3='''<div class="q"><b>Recipients.</b> The Grove never sends anything; each recipient has a <b>Sent</b> tick, like the call sheets, and its own PDF.
<ol start="5"><li>Does each recipient get <b>their own selection</b> (here the editor gets the DPRs, script progress and the continuity, camera and sound reports), or does everyone get the whole book?</li>
<li>A copy for someone who can't see money or contact info in The Grove leaves those sections out by itself (the MONEY and CONTACTS tags). OK?</li></ol></div>'''
def page(state,sel=None,off=(),drag=None,top='',opened=('Schedule &amp; days','On set')):
    return APP_TOP+f'<div class="ph"><h1>Wrap Book</h1><span class="chip{" bk" if state=="final" else ""}">{"FINAL · v1" if state=="final" else "DRAFT"}</span></div>{top}<div class="wb"><div>{sections(off,drag,opened)}</div><div style="display:flex;flex-direction:column;gap:14px">{finalize(state)}{recips(sel)}</div></div>'+APP_END
ed_keep=['DPRs · Days 1–5','Script progress','Continuity reports','Camera reports','Sound reports']
ed_off=[x[0] for g,L in secs for x in L if x[0] not in ed_keep]
chg='<div class="chg"><b>Changed since final:</b> DPR · Day 3 (edited Dec 30) · Receipts (2 added)<span class="r"><span class="b or">Make v2</span><span class="b">Versions</span></span></div>'
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Grove · Wrap Book mock</title>
<meta name="claude:search" content="A clickable mock-up of the Wrap Book page for a film production planning site: choose and order sections, finalize with two signatures, recipients with their own sections, and what happens after it is final. Three screens with design questions above each.">
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Lato:wght@400;700;900&display=swap" rel="stylesheet">
<style>{css}</style></head><body>
<div class="mnav"><b>Wrap Book · mock</b><a href="#book" class="on">1 · The page</a><a href="#final">2 · After it's final</a><a href="#rcp">3 · Recipients</a></div>
<section class="scr on" id="book">{Q1}{page('draft',drag='Camera reports')}</section>
<section class="scr" id="final">{Q2}{page('final',top=chg,opened=('Schedule &amp; days',))}</section>
<section class="scr" id="rcp">{Q3}{page('draft',sel='Editor',off=ed_off,top='<div class="chg"><b>Editor</b> · the ticks below are this copy only<span class="r"><span class="b">Back to the whole book</span></span></div>',opened=('Schedule &amp; days','On set'))}</section>
<script>
const go=()=>{{const id=(location.hash||'#book').slice(1);document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));document.querySelectorAll('.mnav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+id));scrollTo(0,0)}};
addEventListener('hashchange',go);go();
document.querySelectorAll('.bx').forEach(b=>b.addEventListener('click',()=>b.classList.toggle('on')));
</script></body></html>'''
open('design/wrap/mock.html','w').write(html)
