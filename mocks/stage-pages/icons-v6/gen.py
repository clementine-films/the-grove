# Icon style test v6: cut-out silhouettes after her references. Static mock only.
SAGE,MUST,BLUE,BRICK='#8fa37a','#d8a63c','#6f93b0','#b5412c'
CREAM='#f3e7d2'
def people():
    return '''
<g fill="var(--ink)" stroke="none">
 <polygon points="10,41 46,37 47,55 11,59"/>
 <polygon points="8,68 50,65 51,72 9,75"/>
 <polygon points="56,15 66,12 61,3 50,8"/><polygon points="56,33 66,36 60,46 49,40"/>
 <polygon points="55,16 55,32 45,37 45,11"/>
 <polygon points="60,13 84,16 86,31 60,35"/>
 <rect x="70.500" y="56" width="7" height="7"/>
 <rect x="91" y="93" width="6" height="3.500" rx="1"/>
</g>
<g fill="none" stroke="var(--ink)" stroke-linecap="round">
 <path d="M11 38 13 69M46 35 48 67" stroke-width="2.600"/>
 <path d="M11 75 48 95M49 73 12 95" stroke-width="3"/>
 <path d="M7 95h10M43 95h10M7 62 15 61M44 59 53 58" stroke-width="2.400"/>
 <path d="M74 33V79M74 79 62 95M74 79 86 95M74 79V95" stroke-width="2.400"/>
 <path d="M86 26C95 30 93 48 85 55S90 72 94 78 86 90 93 94" stroke-width="1.300"/>
</g>
<polygon fill="var(--pap)" points="28.500,40.500 30.300,45.300 35.400,45.500 31.400,48.700 32.800,53.600 28.500,50.800 24.200,53.600 25.600,48.700 21.600,45.500 26.700,45.300"/>
<circle cx="30" cy="84.500" r="1.500" fill="var(--pap)"/>
<circle cx="62" cy="24" r="8.500" fill="var(--acc)"/><circle cx="62" cy="24" r="5" fill="none" stroke="var(--pap)" stroke-width=".9"/>
<circle cx="79" cy="24" r="1.800" fill="var(--pap)"/><path d="M70 18.500v11M73.500 19v10" stroke="var(--pap)" stroke-width=".9"/>'''
def slate():
    s='<path fill="var(--ink)" d="M12 18a4 4 0 0 1 4-4h68a4 4 0 0 1 4 4v12H12z"/>'
    for i,c in enumerate([SAGE,MUST,BLUE,BRICK]):
        a=30+i*7; s+=f'<polygon fill="{c}" points="{a},14 {a+7},14 {a+12},22 {a+7},30 {a},30 {a+5},22"/>'
    for a in (63,75):
        s+=f'<polygon fill="var(--pap)" points="{a},14 {a+6},14 {a+11},22 {a+6},30 {a},30 {a+5},22"/>'
    s+='<path d="M12 22h76" stroke="var(--pap)" stroke-width=".7"/><circle cx="17" cy="18" r="1.300" fill="var(--pap)"/><circle cx="17" cy="26" r="1.300" fill="var(--pap)"/><circle cx="24" cy="26" r="1.300" fill="var(--pap)"/>'
    s+='<path fill="var(--ink)" d="M12 31.500h76V86a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5z"/>'
    s+=f'<rect x="15.500" y="35" width="69" height="19" fill="#111" stroke="{CREAM}" stroke-width=".7"/>'
    x=18.3
    for g in range(4):
        for d in range(2):
            s+=f'<path d="M{x} 39.500h4.800v5h-4.800zM{x} 44.500h4.800v5h-4.800z" fill="none" stroke="var(--led)" stroke-width="1.300"/>'; x+=6.9
        if g<3:
            s+=f'<rect x="{x-0.3}" y="41.500" width="1.400" height="1.400" fill="var(--led)"/><rect x="{x-0.3}" y="46.500" width="1.400" height="1.400" fill="var(--led)"/>'; x+=3.1
    s+=f'<rect x="15.500" y="56.500" width="69" height="31" fill="{CREAM}"/>'
    s+='<path d="M15.500 67.500h69M15.500 75h69M15.500 81.500h69M38.500 56.500v11M61.500 56.500v11M50 75v12.500" stroke="#111" stroke-width=".9" fill="none"/>'
    for (lx,ly,w) in [(17.5,58.5,5),(40.5,58.5,6),(63.5,58.5,5),(17.5,69.3,5),(17.5,76.7,4),(52,76.7,4),(17.5,83,5),(52,83,5)]:
        s+=f'<rect x="{lx}" y="{ly}" width="{w}" height="1.300" fill="#111"/>'
    return s
def countdown():
    s='<rect x="7" y="10" width="86" height="80" rx="2" fill="var(--ink)"/>'
    for i in range(7):
        y=13.5+i*10.8
        s+=f'<rect x="10" y="{y}" width="5.500" height="7" rx="1.200" fill="var(--pap)"/><rect x="84.500" y="{y}" width="5.500" height="7" rx="1.200" fill="var(--pap)"/>'
    s+=f'<rect x="19" y="14" width="62" height="72" fill="{SAGE}"/>'
    s+='<path d="M50 50 50 21A29 29 0 0 0 39.500 23z" fill="#111"/>'
    s+=f'<circle cx="50" cy="50" r="29" fill="none" stroke="{CREAM}" stroke-width="1.300"/><circle cx="50" cy="50" r="24" fill="none" stroke="{CREAM}" stroke-width="1.300"/>'
    s+='<path d="M19 50h62M50 14v72" stroke="#111" stroke-width=".9"/>'
    s+='<path d="M40 39C45 31 58 31 59 40 59 47 53 49.500 48 49.500 55 49.500 62 52 62 59.500 61 70 45 71 39 62" fill="none" stroke="#111" stroke-width="7.500"/>'
    return s
ICONS=[('People',people()),('DPRs',slate()),('Delivery Checklist',countdown())]
FILT='''<svg width="0" height="0" style="position:absolute"><filter id="cut" x="-5%" y="-5%" width="110%" height="110%">
<feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.200" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency="1.300" numOctaves="1" seed="9" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -30 8.300" result="sp"/>
<feComposite in="d" in2="sp" operator="out"/></filter></svg>'''
V={'A':('Cream tile · black cut-out, orange detail',CREAM,'--ink:#111;--pap:#f3e7d2;--acc:#bd5103;--led:#d9401f'),
   'B':('Cream tile · orange cut-out (the rule agreed for v5)',CREAM,'--ink:#bd5103;--pap:#f3e7d2;--acc:#111;--led:#f3e7d2'),
   'C':('Black tile · cream cut-out, orange detail','#111','--ink:#f3e7d2;--pap:#111;--acc:#e0752a;--led:#e0752a')}
def svg(body,px,rough=True):
    f=' filter="url(#cut)"' if rough else ''
    return f'<svg viewBox="0 0 100 100" width="{px}" height="{px}"><g{f}>{body}</g></svg>'
def tile(name,body,v,w,h,px,lab=True):
    _,bg,vars_=V[v]
    return f'<div class="t" style="width:{w}px"><div class="i" style="width:{w}px;height:{h}px;background:{bg};{vars_}">{svg(body,px)}</div>{name if lab else ""}</div>'
h=f'''<!doctype html><meta charset="utf-8"><style>
body{{margin:0;padding:28px 30px;background:#fbf9f5;font:900 13px/1.3 Lato,"Helvetica Neue",Arial,sans-serif;color:#111;width:1180px}}
h1{{font:600 30px "EB Garamond",Garamond,Georgia,serif;margin:0 0 4px}}h2{{font:900 12px Lato,Arial,sans-serif;letter-spacing:.1em;margin:26px 0 10px;border-top:1.500px solid #111;padding-top:10px}}
.r{{display:flex;gap:18px;align-items:flex-start}}.t{{text-align:center}}.i{{border:1.500px solid #111;display:flex;align-items:center;justify-content:center;margin-bottom:7px;box-sizing:border-box}}
</style>{FILT}<h1>Icon style test: People, DPRs, Delivery Checklist</h1>'''
for v in 'ACB':
    h+=f'<h2>{V[v][0].upper()}</h2><div class="r">'+''.join(tile(n,b,v,250,220,190) for n,b in ICONS)+'</div>'
h+='<h2>AT TILE SIZE · TODAY\'S TILE (104 × 88)</h2><div class="r">'+''.join(tile(n,b,v,104,88,62) for v in 'AC' for n,b in ICONS)+'</div>'
h+='<h2>AT TILE SIZE · LARGER TILE (150 × 128)</h2><div class="r">'+''.join(tile(n,b,v,150,128,108) for v in 'AC' for n,b in ICONS)+'</div>'
open('icons.html','w').write(h)
