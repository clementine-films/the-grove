# Stage page icons v6: cut-out silhouettes after her references. Static mock only.
# Each icon is drawn in a 100 x 100 box with --ink (the cut-out), --pap (the tile), --acc (orange detail).
import math, json
SAGE,MUST,BLUE,BRICK='#8fa37a','#d8a63c','#6f93b0','#b5412c'
CREAM,DK='#f3e7d2','#111'
def dollar(cx,cy,s,col,w):
    p=lambda x,y:f'{cx+x*s:.1f} {cy+y*s:.1f}'
    return (f'<path d="M{p(9,-9)}C{p(4,-17)} {p(-10,-15)} {p(-10,-6)}C{p(-10,3)} {p(10,-1)} {p(10,8)}C{p(10,17)} {p(-5,18)} {p(-10,10)}" fill="none" stroke="{col}" stroke-width="{w}"/>'
            f'<path d="M{p(0,-20)}V{cy+20*s:.1f}" stroke="{col}" stroke-width="{w*0.8:.1f}"/>')
def perfs(x,y0,n,step,w=4.5,h=5.5,col='var(--pap)'):
    return ''.join(f'<rect x="{x}" y="{y0+i*step:.1f}" width="{w}" height="{h}" rx="1" fill="{col}"/>' for i in range(n))
# "Body" icons: the object is always dark with a cream edge and cream linework, so on a black tile it reads as
# linework instead of a cream slab (her 3:05 AM note). B = that fill + edge.
B=f'fill="{DK}" stroke="{CREAM}" stroke-width="1.300" stroke-linejoin="round"'
def people():
    return f'''<g {B}><polygon points="10,41 46,37 47,55 11,59"/><polygon points="8,68 50,65 51,72 9,75"/>
<polygon points="56,15 66,12 61,3 50,8"/><polygon points="56,33 66,36 60,46 49,40"/><polygon points="55,16 55,32 45,37 45,11"/><polygon points="60,13 84,16 86,31 60,35"/>
<rect x="70.500" y="56" width="7" height="7"/></g><rect x="91" y="93" width="6" height="3.500" rx="1" fill="var(--ink)"/>
<g fill="none" stroke="var(--ink)" stroke-linecap="round"><path d="M11 38 13 69M46 35 48 67" stroke-width="2.600"/><path d="M11 75 48 95M49 73 12 95" stroke-width="3"/>
<path d="M7 95h10M43 95h10M7 62 15 61M44 59 53 58" stroke-width="2.400"/><path d="M74 33V56M74 63V79M74 79 62 95M74 79 86 95M74 79V95" stroke-width="2.400"/>
<path d="M86 26C95 30 93 48 85 55S90 72 94 78 86 90 93 94" stroke-width="1.300"/></g>
<polygon fill="{CREAM}" points="28.500,40.500 30.300,45.300 35.400,45.500 31.400,48.700 32.800,53.600 28.500,50.800 24.200,53.600 25.600,48.700 21.600,45.500 26.700,45.300"/>
<circle cx="62" cy="24" r="8.500" fill="var(--acc)"/><circle cx="62" cy="24" r="5" fill="none" stroke="{CREAM}" stroke-width=".9"/>
<circle cx="79" cy="24" r="1.800" fill="{CREAM}"/><path d="M70 18.500v11M73.500 19v10" stroke="{CREAM}" stroke-width=".9"/>'''
def dpr():
    s=f'<path {B} d="M12 18a4 4 0 0 1 4-4h68a4 4 0 0 1 4 4v12H12z"/>'
    for i,c in enumerate([SAGE,MUST,BLUE,BRICK]):
        a=30+i*7; s+=f'<polygon fill="{c}" points="{a},14.700 {a+7},14.700 {a+11.500},22 {a+7},29.300 {a},29.300 {a+4.500},22"/>'
    for a in (63,75): s+=f'<polygon fill="{CREAM}" points="{a},14.700 {a+6},14.700 {a+10.500},22 {a+6},29.300 {a},29.300 {a+4.500},22"/>'
    s+=f'<path d="M12 22h76" stroke="{DK}" stroke-width=".7"/><circle cx="17" cy="18" r="1.300" fill="{CREAM}"/><circle cx="17" cy="26" r="1.300" fill="{CREAM}"/><circle cx="24" cy="26" r="1.300" fill="{CREAM}"/>'
    s+=f'<path {B} d="M12 31.500h76V86a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5z"/><rect x="16" y="35.500" width="68" height="18" fill="none" stroke="{CREAM}" stroke-width=".8"/>'
    x=18.3
    for g in range(4):
        for d in range(2):
            s+=f'<path d="M{x:.1f} 39.500h4.800v5h-4.800zM{x:.1f} 44.500h4.800v5h-4.800z" fill="none" stroke="var(--led)" stroke-width="1.300"/>'; x+=6.9
        if g<3: s+=f'<rect x="{x-0.3:.1f}" y="41.500" width="1.400" height="1.400" fill="var(--led)"/><rect x="{x-0.3:.1f}" y="46.500" width="1.400" height="1.400" fill="var(--led)"/>'; x+=3.1
    s+=f'<path d="M16 57h68v30H16zM16 67.500h68M16 75h68M16 81.500h68M38.500 57v10.500M61.500 57v10.500M50 75v12" stroke="{CREAM}" stroke-width=".8" fill="none"/>'
    for (lx,ly,w) in [(18,59,5),(40.5,59,6),(63.5,59,5),(18,69.5,5),(18,76.900,4),(52,76.900,4),(18,83.300,5),(52,83.300,5)]: s+=f'<rect x="{lx}" y="{ly}" width="{w}" height="1.300" fill="{CREAM}"/>'
    return s
def deliv():
    s='<rect x="7" y="10" width="86" height="80" rx="2" fill="var(--ink)"/>'+perfs(10,13.5,7,10.8,5.5,7)+perfs(84.5,13.5,7,10.8,5.5,7)
    s+=f'<rect x="19" y="14" width="62" height="72" fill="{SAGE}"/><path d="M50 50 50 21A29 29 0 0 0 39.500 23z" fill="{DK}"/>'
    s+=f'<circle cx="50" cy="50" r="29" fill="none" stroke="{CREAM}" stroke-width="1.300"/><circle cx="50" cy="50" r="24" fill="none" stroke="{CREAM}" stroke-width="1.300"/>'
    s+=f'<path d="M19 50h62M50 14v72" stroke="{DK}" stroke-width=".9"/><path d="M40 39C45 31 58 31 59 40 59 47 53 49.500 48 49.500 55 49.500 62 52 62 59.500 61 70 45 71 39 62" fill="none" stroke="{DK}" stroke-width="7.500"/>'
    return s
def sched():
    s=f'<rect x="7" y="9" width="86" height="82" rx="2" {B}/>'
    for x,w in [(13,6),(24,14),(52,8),(64,5),(73,5),(81,5)]: s+=f'<rect x="{x}" y="14.500" width="{w}" height="1.800" fill="{CREAM}"/>'
    s+=f'<path d="M10 19.500h80" stroke="{CREAM}" stroke-width=".9"/>'
    rows=['W',MUST,MUST,BLUE,'D',SAGE,'W',MUST,BLUE,BLUE,'D','W',SAGE]
    y=22
    for n,c in enumerate(rows):
        if c=='D':
            s+=f'<rect x="10.500" y="{y}" width="79" height="3.800" fill="{CREAM}"/><rect x="36" y="{y+1.200:.1f}" width="28" height="1.400" fill="{DK}"/>'; y+=5.2
        else:
            t=CREAM if c=='W' else DK
            if c!='W': s+=f'<rect x="10.500" y="{y}" width="79" height="4.300" fill="{c}"/>'
            s+=f'<path d="M21 {y}v4.300M62 {y}v4.300M71 {y}v4.300M79 {y}v4.300" stroke="{t}" stroke-width=".5"/><rect x="13" y="{y+1.500:.1f}" width="5" height="1.300" fill="{t}"/><rect x="24" y="{y+1.500:.1f}" width="{14+(n*7)%15}" height="1.300" fill="{t}"/><rect x="64" y="{y+1.500:.1f}" width="4" height="1.300" fill="{t}"/><rect x="82" y="{y+1.500:.1f}" width="4" height="1.300" fill="{t}"/>'
            if c=='W': s+=f'<path d="M10.500 {y+4.800:.1f}h79" stroke="{CREAM}" stroke-width=".35"/>'
            y+=5.3
    return s
def seq():
    s=f'<rect x="5" y="13" width="90" height="74" rx="4" {B}/>'
    s+=f'<g fill="none" stroke="{CREAM}"><path d="M16 33V25h10M74 25h10v8M84 65v8H74M26 73H16v-8" stroke-width="1.800"/><path d="M38.700 25v48M61.300 25v48M16 41h68M16 57h68" stroke-width=".5"/>'
    s+='<circle cx="50" cy="49" r="9" stroke-width="1.300"/><path d="M50 36v7M50 55v7M37 49h7M56 49h7" stroke-width="1.300"/><rect x="74" y="16.500" width="9" height="4.500" stroke-width="1"/><path d="M84.500 18v1.500" stroke-width="1.400"/></g>'
    s+=f'<circle cx="19" cy="19" r="2.200" fill="var(--acc)"/><rect x="23.500" y="18" width="8" height="2" fill="{CREAM}"/><rect x="75.500" y="17.800" width="4.500" height="2" fill="{CREAM}"/>'
    for i in range(13):
        x=20+i*5; h=4 if i%3==0 else 2.2
        s+=f'<rect x="{x}" y="{82-h}" width="1" height="{h}" fill="{CREAM}"/>'
    s+='<polygon points="48.500,76 52.500,76 50.500,79.500" fill="var(--acc)"/><circle cx="50" cy="49" r="1.600" fill="var(--acc)"/>'
    return s
def loc():
    s='<circle cx="60" cy="50" r="27" fill="var(--acc)"/><path d="M30 60h62M30 66.500h62M30 73h62M30 79h62" stroke="var(--pap)" stroke-width="1.700"/>'
    s+=f'<g {B}><rect x="35.500" y="30" width="5.500" height="14"/><path d="M8 85V50L28 30 48 50V85z"/><rect x="48" y="63" width="13" height="22"/><polygon points="46,63 63,63 61,58.500 48,58.500"/></g>'
    s+=f'<g fill="{CREAM}"><rect x="14.500" y="55" width="8" height="10"/><rect x="33.500" y="55" width="8" height="10"/><circle cx="28" cy="43.500" r="3"/><rect x="24" y="70" width="8" height="15"/><rect x="51.500" y="68" width="6" height="7"/></g>'
    s+=f'<path d="M18.500 55v10M37.500 55v10" stroke="{DK}" stroke-width=".8"/>'
    s+='<path d="M81 66 72 87M81 66 90 87M81 66V87" stroke="var(--ink)" stroke-width="2.200" stroke-linecap="round" fill="none"/>'
    s+=f'<g {B}><circle cx="77" cy="51.500" r="5"/><circle cx="87" cy="51.500" r="5"/><rect x="72" y="56" width="19" height="10.500" rx="1"/><rect x="65.500" y="58.500" width="6.500" height="5.500"/></g><circle cx="77" cy="51.500" r="1.300" fill="{CREAM}"/><circle cx="87" cy="51.500" r="1.300" fill="{CREAM}"/>'
    s+='<rect x="0" y="85" width="100" height="3" fill="var(--ink)"/>'
    return s
def needs():
    # open road case from above: dark foam, the pieces themselves in cream so each one reads on either tile
    s=f'<rect x="4" y="11" width="92" height="78" rx="4" {B}/><rect x="9" y="16" width="82" height="64" rx="1.500" fill="none" stroke="{CREAM}" stroke-width=".6" stroke-dasharray="1.500 1.500"/>'
    s+=f'<rect x="27" y="85.500" width="11" height="5.500" fill="var(--acc)"/><rect x="62" y="85.500" width="11" height="5.500" fill="var(--acc)"/>'
    s+=f'<g fill="{CREAM}"><rect x="38" y="33" width="30" height="25" rx="2"/><rect x="45" y="27.500" width="13" height="6"/><rect x="33" y="39" width="6" height="13"/>'
    s+='<path d="M11 35h4.500l2.500 3.500h12v14H18l-2.500 3.500H11z"/>'
    s+='<circle cx="72" cy="27" r="7.500"/><circle cx="84" cy="27.500" r="6.500"/><rect x="72" y="27" width="12" height="7"/>'
    s+='<rect x="12" y="62" width="20" height="14"/><polygon points="12,62 32,62 29.500,58 14.500,58"/>'
    s+='<rect x="38" y="64" width="26" height="6.500" rx="3.200"/><rect x="44" y="70" width="4" height="6"/><rect x="54" y="70" width="4" height="6"/>'
    s+='<rect x="73" y="42" width="15" height="16" rx="1.500"/><rect x="71" y="64" width="17" height="11" rx="1.500"/></g>'
    s+=f'<rect x="11" y="36.500" width="2.800" height="17" fill="var(--acc)"/><path d="M21.500 38.500v14M25.500 38.500v14" stroke="{DK}" stroke-width="1"/>'
    s+=f'<circle cx="53" cy="45.500" r="6" fill="none" stroke="{DK}" stroke-width="1.300"/><circle cx="53" cy="45.500" r="2" fill="var(--acc)"/><circle cx="63" cy="37" r="1.300" fill="{DK}"/>'
    s+=f'<circle cx="72" cy="27" r="2.200" fill="{DK}"/><circle cx="84" cy="27.500" r="2" fill="{DK}"/><rect x="15.500" y="65" width="13" height="8" fill="{DK}"/>'
    s+=f'<path d="M76 46h9M76 50h9M76 54h9" stroke="{DK}" stroke-width="1.100"/><circle cx="79.500" cy="69.500" r="3" fill="{DK}"/>'
    return s
def clear():
    s='<path d="M30 0 47 27M70 0 53 27" stroke="var(--ink)" stroke-width="4" fill="none"/><rect x="44" y="24" width="12" height="9" rx="1.500" fill="var(--ink)"/>'
    s+='<rect x="24" y="31" width="52" height="64" rx="4" fill="var(--ink)"/><rect x="41" y="35.500" width="18" height="3.500" rx="1.700" fill="var(--pap)"/>'
    s+='<rect x="30" y="45" width="19" height="22" fill="var(--pap)"/><circle cx="39.500" cy="52.500" r="4" fill="var(--ink)"/><path d="M31.500 67c0-7 4-9 8-9s8 2 8 9z" fill="var(--ink)"/>'
    s+='<path d="M54 47h16M54 52h16M54 57h11M54 62h14" stroke="var(--pap)" stroke-width="1.600"/>'
    s+='<rect x="24" y="73" width="52" height="13" fill="var(--acc)"/><path d="M42 79.500 47.500 84 58 75" fill="none" stroke="var(--pap)" stroke-width="2.600"/>'
    return s
def call():
    s='<g fill="var(--ink)"><polygon points="15,43 76,17 76,83 15,57"/><rect x="6" y="42" width="11" height="16" rx="2.500"/><ellipse cx="78" cy="50" rx="8" ry="34"/></g>'
    s+='<ellipse cx="79" cy="50" rx="4.500" ry="28" fill="var(--pap)"/><ellipse cx="80" cy="50" rx="2.300" ry="20" fill="var(--ink)"/>'
    s+='<polygon points="30,36.600 38,33.200 38,66.800 30,63.400" fill="var(--acc)"/><path d="M56 25.500v49" stroke="var(--pap)" stroke-width="1.300"/>'
    s+='<path d="M33 65C33 82 50 84 52 72" fill="none" stroke="var(--ink)" stroke-width="3.400" stroke-linecap="round"/>'
    s+='<path d="M91 30 97 26M92 50h7M91 70 97 74" stroke="var(--acc)" stroke-width="2.400" stroke-linecap="round"/>'
    return s
def onset():
    s='<g fill="var(--ink)" stroke="var(--pap)" stroke-width="1"><rect x="30" y="6" width="52" height="70" transform="rotate(9 56 41)"/><rect x="26" y="9" width="56" height="74" transform="rotate(-7 54 46)"/><rect x="30" y="10" width="58" height="74" transform="rotate(3 59 47)"/></g>'
    for y,c in [(22,MUST),(36,BLUE),(50,BRICK),(64,SAGE)]: s+=f'<rect x="84" y="{y}" width="11" height="8" fill="{c}" transform="rotate(-4 84 {y})"/>'
    s+=f'<rect x="38" y="4" width="8" height="12" fill="{BRICK}" transform="rotate(-7 42 10)"/><rect x="60" y="2" width="8" height="12" fill="{MUST}" transform="rotate(4 64 8)"/>'
    s+='<g transform="rotate(-4 48 54)"><rect x="12" y="16" width="72" height="78" rx="3" fill="var(--ink)" stroke="var(--pap)" stroke-width="1"/><path d="M24 16v78" stroke="var(--pap)" stroke-width="1.200"/>'
    for y in (30,55,80): s+=f'<circle cx="18" cy="{y}" r="2.600" fill="var(--pap)"/>'
    s+='<rect x="34" y="26" width="38" height="16" fill="none" stroke="var(--pap)" stroke-width="1.200"/><path d="M38 31.500h30M38 36.500h20" stroke="var(--pap)" stroke-width="1.500"/></g>'
    s+='<polygon points="6,66 10,61 8,57 13,54 90,40 93,44 91,48 95,52 92,56 14,71 10,69" fill="var(--acc)"/><path d="M24 60.500 60 54M28 65 50 61" stroke="var(--pap)" stroke-width="1.500"/>'
    return s
def wrap():
    def folder(tf,tabx):
        return f'<g transform="{tf}"><path d="M12 30h{tabx}l5-7h24l5 7h{76-tabx-34}v52H12z" fill="{MUST}" stroke="var(--ink)" stroke-width="2.200" stroke-linejoin="round"/></g>'
    s=folder('rotate(7 50 55) translate(4 -8)',34)+folder('rotate(-3 50 55) translate(0 4)',6)
    s+='<g transform="rotate(-3 50 55) translate(0 4)"><path d="M12 39h76" stroke="var(--ink)" stroke-width="1"/></g>'
    s+=f'<g transform="rotate(-15 52 62)"><rect x="25" y="51" width="54" height="21" fill="none" stroke="{BRICK}" stroke-width="2.800"/><rect x="28" y="54" width="48" height="15" fill="none" stroke="{BRICK}" stroke-width=".9"/><text x="52" y="66.500" text-anchor="middle" font-family="Lato,Arial,Helvetica,sans-serif" font-weight="900" font-size="12.500" letter-spacing="2.500" fill="{BRICK}">WRAP</text></g>'
    return s
def fin():
    s='<g transform="rotate(-9 50 50)"><rect x="24" y="-4" width="52" height="108" fill="var(--ink)"/>'+perfs(27,-1,11,10,4.5,6)+perfs(68.5,-1,11,10,4.5,6)
    s+='<rect x="35" y="-4" width="30" height="20" fill="var(--pap)"/><rect x="35" y="84" width="30" height="20" fill="var(--pap)"/><rect x="35" y="20" width="30" height="60" fill="var(--pap)"/>'
    s+=dollar(50,50,1.05,'var(--acc)',6)+'</g>'
    return s
def budget():
    cx,cy=36,45; P=lambda r,a:f'{cx+r*math.cos(math.radians(a)):.1f} {cy+r*math.sin(math.radians(a)):.1f}'
    s='<path d="M36 77C44 95 60 97 72 88" fill="none" stroke="var(--ink)" stroke-width="2.400"/>'
    s+=f'<circle cx="{cx}" cy="{cy}" r="32" fill="var(--ink)"/>'
    for k in range(5):
        a=-90+k*72; s+=f'<path d="M{P(27,a-25)}A27 27 0 0 1 {P(27,a+25)}L{P(12.500,a+21)}A12.500 12.500 0 0 0 {P(12.500,a-21)}Z" fill="var(--pap)"/>'
        s+=f'<circle cx="{cx+8.500*math.cos(math.radians(a+36)):.1f}" cy="{cy+8.500*math.sin(math.radians(a+36)):.1f}" r="1.300" fill="var(--pap)"/>'
    s+=f'<circle cx="{cx}" cy="{cy}" r="4.200" fill="var(--pap)"/><circle cx="{cx}" cy="{cy}" r="1.700" fill="var(--acc)"/>'
    s+='<rect x="71" y="0" width="26" height="100" fill="var(--ink)"/>'+perfs(72.3,2,14,7,2.4,3.6)+perfs(93.3,2,14,7,2.4,3.6)
    for i in range(4):
        y=6+i*23.5; s+=f'<rect x="76.300" y="{y}" width="15.400" height="19" fill="var(--pap)"/>'+dollar(84,y+9.5,.33,'var(--acc)',2.3)
    return s
def rights():
    P=f'fill="{DK}" stroke="{CREAM}" stroke-width="1.200"'
    s=f'<rect x="26" y="8" width="56" height="82" {P} transform="rotate(6 54 49)"/><rect x="18" y="8" width="58" height="84" {P} transform="rotate(-2 47 50)"/>'
    s+='<g transform="rotate(-2 47 50)">'
    for y in (20,50,80): s+=f'<circle cx="24.500" cy="{y}" r="2.800" fill="{CREAM}"/><circle cx="24.500" cy="{y}" r="1.200" fill="var(--acc)"/>'
    s+=f'<path d="M38 24h22M44 30h10M47 35h4" stroke="{CREAM}" stroke-width="1.700"/><path d="M33 47h36M33 52h30M33 57h36M33 62h18M33 72h12M33 77h9" stroke="{CREAM}" stroke-width="1.100"/></g>'
    s+=f'<circle cx="66" cy="66" r="19" fill="var(--acc)" stroke="var(--acc)" stroke-width="4" stroke-dasharray="3 2.200"/><circle cx="66" cy="66" r="14.500" fill="none" stroke="{CREAM}" stroke-width="1.100"/>'
    pts=[]
    for k in range(10):
        a=math.radians(-90+k*36); r=9 if k%2==0 else 3.8; pts.append(f'{66+r*math.cos(a):.1f},{66+r*math.sin(a):.1f}')
    s+=f'<polygon points="{" ".join(pts)}" fill="{CREAM}"/>'
    return s
def postsch():
    s=f'<g {B}><polygon points="42,78 58,78 61,88 39,88"/><rect x="30" y="87.500" width="40" height="4.500" rx="2"/><rect x="4" y="10" width="92" height="68" rx="3.500"/></g>'
    for r in range(2):
        for c in range(3): s+=f'<rect x="{9+c*8.8:.1f}" y="{15.5+r*8.8:.1f}" width="6.500" height="6.500" fill="{CREAM}"/>'
    s+=f'<rect x="38" y="15" width="53" height="24" fill="none" stroke="{CREAM}" stroke-width="1.100"/><polygon points="60,21 60,33 71,27" fill="{CREAM}"/>'
    s+=f'<path d="M9 43h82" stroke="{CREAM}" stroke-width=".7"/><path d="M10 47h7M10 54.500h5M10 62h7M10 69.500h4" stroke="{CREAM}" stroke-width="1.500"/>'
    for (x,y,w,c) in [(22,45,20,CREAM),(44,45,26,SAGE),(72,45,16,CREAM),(28,52.5,30,'var(--acc)'),(60,52.5,12,CREAM),(74,52.5,16,BLUE),(22,60,14,BLUE),(38,60,22,CREAM),(64,60,24,MUST),(22,67.5,40,CREAM),(66,67.5,18,CREAM)]:
        s+=f'<rect x="{x}" y="{y}" width="{w}" height="5" fill="{c}"/>'
    s+=f'<path d="M57 42.500V74" stroke="{BRICK}" stroke-width="1.300"/><polygon points="54,41 60,41 57,45.500" fill="{BRICK}"/>'
    return s
def credits():
    # a silent-film title card
    s=f'<rect x="7" y="11" width="86" height="78" {B}/><rect x="12" y="16" width="76" height="68" fill="none" stroke="{CREAM}" stroke-width=".8"/>'
    for (x,y,sx,sy) in [(12,16,1,1),(88,16,-1,1),(12,84,1,-1),(88,84,-1,-1)]:
        s+=f'<g transform="translate({x} {y}) scale({sx} {sy})"><path d="M0 11C6 11 11 6 11 0" fill="none" stroke="{CREAM}" stroke-width=".9"/><path d="M0 6.500C3.500 6.500 6.500 3.500 6.500 0" fill="none" stroke="{CREAM}" stroke-width=".9"/><circle cx="13.500" cy="13.500" r="1.300" fill="{CREAM}"/></g>'
    s+=f'<rect x="41" y="27" width="18" height="1.800" fill="{CREAM}"/><rect x="26" y="34" width="48" height="6.500" fill="{CREAM}"/><rect x="32" y="44" width="36" height="3.200" fill="{CREAM}"/>'
    s+=f'<path d="M24 55.500h20M56 55.500h20" stroke="var(--acc)" stroke-width="1.300"/><polygon points="50,51.500 54,55.500 50,59.500 46,55.500" fill="var(--acc)"/>'
    s+=f'<rect x="44" y="64" width="12" height="1.600" fill="{CREAM}"/><rect x="33" y="69" width="34" height="3.200" fill="{CREAM}"/><rect x="40" y="75.500" width="20" height="1.600" fill="{CREAM}"/>'
    return s
def fest():
    s=''
    leaf=lambda x,y,rot,L=15,w=4.6:f'<path d="M0 0Q{L*.45} {-w} {L} 0Q{L*.45} {w} 0 0z" fill="var(--ink)" transform="translate({x:.1f} {y:.1f}) rotate({rot:.0f})"/>'
    for side in (-1,1):
        pts=[]
        for a in range(98,262,23):
            r=math.radians(a); px=50-side*35*math.cos(r); py=54+35*math.sin(r); pts.append((px,py))
            tx=side*math.sin(r); ty=math.cos(r); base=math.degrees(math.atan2(ty,tx))
            s+=leaf(px,py,base-side*38)+leaf(px,py,base+side*30,13,4.2)
        s+='<path d="M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'" fill="none" stroke="var(--ink)" stroke-width="1.800" stroke-linejoin="round"/>'
    pts=[]
    for k in range(10):
        a=math.radians(-90+k*36); r=11 if k%2==0 else 4.6; pts.append(f'{50+r*math.cos(a):.1f},{41+r*math.sin(a):.1f}')
    s+=f'<polygon points="{" ".join(pts)}" fill="var(--acc)"/><path d="M36 60h28M40 66.500h20M45 73h10" stroke="var(--ink)" stroke-width="3"/>'
    return s
def sd():
    s='<text x="50" y="25" text-anchor="middle" font-family="EB Garamond,Garamond,Georgia,serif" font-style="italic" font-weight="700" font-size="27" fill="var(--acc)">CF</text>'
    s+='<rect x="26" y="45" width="48" height="51" fill="var(--ink)"/><g transform="rotate(-9 26 40)"><rect x="24" y="32" width="52" height="9" fill="var(--ink)"/>'
    for x in (30,41,52,63): s+=f'<polygon points="{x},32 {x+5},32 {x+9},41 {x+4},41" fill="var(--pap)"/>'
    s+='</g><rect x="26" y="42.500" width="48" height="1.200" fill="var(--pap)"/>'
    s+='<path d="M40 54h20M45 59h10" stroke="var(--pap)" stroke-width="1.800"/><path d="M33 68h34M33 73h28M33 78h34M33 83h20M33 88h30" stroke="var(--pap)" stroke-width="1.200"/><path d="M29 66v24" stroke="var(--acc)" stroke-width="1.500"/>'
    return s
def live():
    # Day Tracker (LIVE): stopwatch over a film strip, the finished frames ticked (her pick, Dec 10)
    import math
    s='<rect x="3" y="63" width="94" height="27" fill="var(--ink)"/>'
    for i in range(12):
        x=6+i*7.8; s+=f'<rect x="{x:.1f}" y="65" width="3.6" height="3" rx=".6" fill="var(--pap)"/><rect x="{x:.1f}" y="85" width="3.6" height="3" rx=".6" fill="var(--pap)"/>'
    for i,x in enumerate((8,31,54,77)):
        s+=f'<rect x="{x}" y="70.5" width="16" height="12.5" fill="var(--pap)"/>'
        if i<3: s+=f'<path d="M{x+3.5} 77l3.6 3.4 6-6.8" fill="none" stroke="var(--acc)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
    s+='<rect x="44" y="3" width="12" height="6" rx="1.5" fill="var(--ink)"/><rect x="47.5" y="8" width="5" height="6" fill="var(--ink)"/>'
    s+='<rect x="68" y="12" width="7" height="5" rx="1" fill="var(--ink)" transform="rotate(42 71.5 14.5)"/>'
    s+='<circle cx="50" cy="37" r="24" fill="var(--ink)"/><circle cx="50" cy="37" r="19" fill="var(--pap)"/><path d="M50 37L50 18A19 19 0 0 1 66.5 46.5Z" fill="var(--acc)"/>'
    for i in range(12):
        a=i*math.pi/6; r1=16 if i%3 else 14.2; r2=18.2
        s+=f'<path d="M{50+math.sin(a)*r1:.2f} {37-math.cos(a)*r1:.2f}L{50+math.sin(a)*r2:.2f} {37-math.cos(a)*r2:.2f}" stroke="var(--ink)" stroke-width="{1.1 if i%3 else 2}"/>'
    s+='<path d="M50 37L66.5 46.5" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/><circle cx="50" cy="37" r="2.6" fill="var(--ink)"/>'
    return s
def tl():
    # Production Timeline (Dec 11): a production-office wall roadmap. A long ruler with week ticks, dated pennants on poles
    # (orange = firm), a diamond milestone row underneath, and a pushpin holding the strip.
    s='<rect x="6" y="54" width="88" height="11" fill="var(--ink)"/>'
    for i in range(12):
        x=10+i*7.4; h=5 if i%4==0 else 2.6
        s+=f'<rect x="{x:.1f}" y="{65-h:.1f}" width="1.3" height="{h}" fill="var(--pap)"/>'
    s+='<path d="M94 50.500L99 59.500L94 68.500Z" fill="var(--ink)"/>'
    for x,top,c in [(17,14,'var(--acc)'),(41,26,'var(--ink)'),(63,8,'var(--acc)'),(83,30,'var(--ink)')]:
        s+=f'<rect x="{x}" y="{top}" width="2.200" height="{54-top}" fill="var(--ink)"/>'
        s+=f'<path d="M{x+2.200} {top}L{x+17} {top+5.500}L{x+2.200} {top+11}Z" fill="{c}"/>'
    for x,c in [(14,'var(--ink)'),(31,'var(--acc)'),(52,'var(--ink)'),(70,'var(--ink)'),(88,'var(--acc)')]:
        s+=f'<path d="M{x} 72L{x+5} 77L{x} 82L{x-5} 77Z" fill="{c}"/>'
    s+='<path d="M10 77H90" stroke="var(--ink)" stroke-width="1.100" stroke-dasharray="2 2.600"/>'
    for x in (14,52,70): s+=f'<path d="M{x} 72L{x+5} 77L{x} 82L{x-5} 77Z" fill="var(--ink)"/>'
    s+='<rect x="38" y="86" width="24" height="6" fill="var(--ink)"/><rect x="41" y="88.300" width="18" height="1.400" fill="var(--pap)"/>'
    s+='<circle cx="8" cy="59.500" r="4.200" fill="var(--acc)"/><circle cx="8" cy="59.500" r="1.500" fill="var(--pap)"/>'
    return s
def sb():
    # Storyboard (Dec 11): three stacked panels, a rough sketch in the front one, a pencil across the corner (black tile, cream drawing)
    s=''
    for x,y in ((34,8),(22,20)):
        s+=f'<rect x="{x}" y="{y}" width="58" height="40" fill="var(--pap)" stroke="var(--ink)" stroke-width="4"/>'
    s+='<rect x="10" y="32" width="58" height="40" fill="var(--pap)" stroke="var(--ink)" stroke-width="4.500"/>'
    s+='<path d="M14 60C26 57 44 58 64 55" fill="none" stroke="var(--ink)" stroke-width="2"/>'
    s+='<path d="M20 60L33 42L45 58" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>'
    s+='<circle cx="53" cy="43" r="3.200" fill="var(--ink)"/><path d="M53 46.500V54M53 54L49.500 60M53 54L56.500 60M48.500 49.500H57.500" stroke="var(--ink)" stroke-width="2" stroke-linecap="round"/>'
    s+='<path d="M24 52L38 49" stroke="var(--acc)" stroke-width="2.400" stroke-linecap="round"/><path d="M38 49L34.500 46.300M38 49L35 52.300" stroke="var(--acc)" stroke-width="2.400" stroke-linecap="round"/>'
    s+='<g transform="rotate(-42 72 78)"><rect x="50" y="72.500" width="38" height="11" fill="var(--ink)"/><rect x="50" y="76.900" width="38" height="2.200" fill="var(--pap)"/>'
    s+='<rect x="88" y="72.500" width="6" height="11" fill="var(--acc)"/><path d="M50 72.500L38 78L50 83.500Z" fill="var(--ink)"/><path d="M42.500 76L38 78L42.500 80Z" fill="var(--acc)"/></g>'
    return s
ICONS={'sd':('Script Desk',sd()),'fin':('Financing Plan',fin()),'rights':('Rights & Chain of Title',rights()),'sched':('Schedule',sched()),'seq':('Shot List Sequencer',seq()),'people':('People',people()),
 'loc':('Locations',loc()),'needs':('Production & Set Needs',needs()),'clear':('Clearances & Releases',clear()),'call':('Call Sheets',call()),'onset':('On-Set Paperwork',onset()),'live':('Day Tracker (LIVE)',live()),'dpr':('DPRs',dpr()),'wrap':('Wrap',wrap()),
 'postsch':('Post Schedule',postsch()),'credits':('Credits',credits()),'deliv':('Delivery Checklist',deliv()),'fest':('Festival Plan',fest()),'budget':('Budget & Books',budget()),'tl':('Production Timeline',tl()),'sb':('Storyboard',sb())}
ORANGE_ON_CREAM={'call','fest','fin','budget'}   # cream tile: orange cut-out, black detail (her "some can be orange where it makes sense")
FILT='''<svg width="0" height="0" style="position:absolute"><filter id="spcut" x="-5%" y="-5%" width="110%" height="110%">
<feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.200" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency="1.300" numOctaves="1" seed="9" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -30 8.300" result="sp"/>
<feComposite in="d" in2="sp" operator="out"/></filter></svg>'''
VARS={'cream':'--ink:#111;--pap:#f3e7d2;--acc:#bd5103;--led:#d9401f','creamO':'--ink:#bd5103;--pap:#f3e7d2;--acc:#111;--led:#f3e7d2','black':'--ink:#f3e7d2;--pap:#111;--acc:#e0752a;--led:#e0752a'}
open('icons.js','w').write('// generated by gen.py\nwindow.SPI='+json.dumps({k:v[1] for k,v in ICONS.items()})+';\nwindow.SPO='+json.dumps(sorted(ORANGE_ON_CREAM))+';\nwindow.SPV='+json.dumps(VARS)+';\nwindow.SPF='+json.dumps(FILT)+';\n')
def svg(body,px): return f'<svg viewBox="0 0 100 100" width="{px}" height="{px}" style="overflow:hidden"><g filter="url(#spcut)">{body}</g></svg>'
def tile(k,black,w,h,px):
    n,b=ICONS[k]; v='black' if black else ('creamO' if k in ORANGE_ON_CREAM else 'cream')
    return f'<div class="t" style="width:{w}px"><div class="i" style="width:{w}px;height:{h}px;background:{"#111" if black else CREAM};{VARS[v]}">{svg(b,px)}</div>{n}</div>'
h=f'''<!doctype html><meta charset="utf-8"><style>
@font-face{{font-family:Lato;font-weight:900;src:url(../../../../the-grove/vendor/fonts/Lato-Bold.ttf)}}@font-face{{font-family:"EB Garamond";font-style:italic;font-weight:700;src:url(../../../../the-grove/vendor/fonts/EBGaramond-SemiBoldItalic.ttf)}}
body{{margin:0;padding:26px 28px;background:#fbf9f5;font:900 13px/1.3 Lato,"Helvetica Neue",Arial,sans-serif;color:#111;width:1310px}}
h1{{font:600 30px "EB Garamond",Garamond,Georgia,serif;margin:0 0 14px}}
.r{{display:grid;grid-template-columns:repeat(6,1fr);gap:20px 14px}}.t{{text-align:center}}.i{{border:1.500px solid #111;display:flex;align-items:center;justify-content:center;margin-bottom:7px;box-sizing:border-box}}
</style>{FILT}<h1>All icons, large</h1><div class="r">'''
for k in ICONS: h+=tile(k,False,206,180,160)
h+='</div><h1 style="margin-top:30px">On the black tile</h1><div class="r">'
for k in ICONS:
    if k not in('sd','budget'): h+=tile(k,True,206,180,160)
open('icons.html','w').write(h+'</div>')
