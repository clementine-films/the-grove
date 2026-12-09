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
def people():
    return '''<g fill="var(--ink)"><polygon points="10,41 46,37 47,55 11,59"/><polygon points="8,68 50,65 51,72 9,75"/>
<polygon points="56,15 66,12 61,3 50,8"/><polygon points="56,33 66,36 60,46 49,40"/><polygon points="55,16 55,32 45,37 45,11"/><polygon points="60,13 84,16 86,31 60,35"/>
<rect x="70.500" y="56" width="7" height="7"/><rect x="91" y="93" width="6" height="3.500" rx="1"/></g>
<g fill="none" stroke="var(--ink)" stroke-linecap="round"><path d="M11 38 13 69M46 35 48 67" stroke-width="2.600"/><path d="M11 75 48 95M49 73 12 95" stroke-width="3"/>
<path d="M7 95h10M43 95h10M7 62 15 61M44 59 53 58" stroke-width="2.400"/><path d="M74 33V79M74 79 62 95M74 79 86 95M74 79V95" stroke-width="2.400"/>
<path d="M86 26C95 30 93 48 85 55S90 72 94 78 86 90 93 94" stroke-width="1.300"/></g>
<polygon fill="var(--pap)" points="28.500,40.500 30.300,45.300 35.400,45.500 31.400,48.700 32.800,53.600 28.500,50.800 24.200,53.600 25.600,48.700 21.600,45.500 26.700,45.300"/>
<circle cx="30" cy="84.500" r="1.500" fill="var(--pap)"/><circle cx="62" cy="24" r="8.500" fill="var(--acc)"/><circle cx="62" cy="24" r="5" fill="none" stroke="var(--pap)" stroke-width=".9"/>
<circle cx="79" cy="24" r="1.800" fill="var(--pap)"/><path d="M70 18.500v11M73.500 19v10" stroke="var(--pap)" stroke-width=".9"/>'''
def dpr():
    s='<path fill="var(--ink)" d="M12 18a4 4 0 0 1 4-4h68a4 4 0 0 1 4 4v12H12z"/>'
    for i,c in enumerate([SAGE,MUST,BLUE,BRICK]):
        a=30+i*7; s+=f'<polygon fill="{c}" points="{a},14 {a+7},14 {a+12},22 {a+7},30 {a},30 {a+5},22"/>'
    for a in (63,75): s+=f'<polygon fill="var(--pap)" points="{a},14 {a+6},14 {a+11},22 {a+6},30 {a},30 {a+5},22"/>'
    s+='<path d="M12 22h76" stroke="var(--pap)" stroke-width=".7"/><circle cx="17" cy="18" r="1.300" fill="var(--pap)"/><circle cx="17" cy="26" r="1.300" fill="var(--pap)"/><circle cx="24" cy="26" r="1.300" fill="var(--pap)"/>'
    s+='<path fill="var(--ink)" d="M12 31.500h76V86a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5z"/>'
    s+=f'<rect x="15.500" y="35" width="69" height="19" fill="{DK}" stroke="{CREAM}" stroke-width=".7"/>'
    x=18.3
    for g in range(4):
        for d in range(2):
            s+=f'<path d="M{x:.1f} 39.500h4.800v5h-4.800zM{x:.1f} 44.500h4.800v5h-4.800z" fill="none" stroke="var(--led)" stroke-width="1.300"/>'; x+=6.9
        if g<3: s+=f'<rect x="{x-0.3:.1f}" y="41.500" width="1.400" height="1.400" fill="var(--led)"/><rect x="{x-0.3:.1f}" y="46.500" width="1.400" height="1.400" fill="var(--led)"/>'; x+=3.1
    s+=f'<rect x="15.500" y="56.500" width="69" height="31" fill="{CREAM}"/><path d="M15.500 67.500h69M15.500 75h69M15.500 81.500h69M38.500 56.500v11M61.500 56.500v11M50 75v12.500" stroke="{DK}" stroke-width=".9" fill="none"/>'
    for (lx,ly,w) in [(17.5,58.5,5),(40.5,58.5,6),(63.5,58.5,5),(17.5,69.3,5),(17.5,76.7,4),(52,76.7,4),(17.5,83,5),(52,83,5)]: s+=f'<rect x="{lx}" y="{ly}" width="{w}" height="1.300" fill="{DK}"/>'
    return s
def deliv():
    s='<rect x="7" y="10" width="86" height="80" rx="2" fill="var(--ink)"/>'+perfs(10,13.5,7,10.8,5.5,7)+perfs(84.5,13.5,7,10.8,5.5,7)
    s+=f'<rect x="19" y="14" width="62" height="72" fill="{SAGE}"/><path d="M50 50 50 21A29 29 0 0 0 39.500 23z" fill="{DK}"/>'
    s+=f'<circle cx="50" cy="50" r="29" fill="none" stroke="{CREAM}" stroke-width="1.300"/><circle cx="50" cy="50" r="24" fill="none" stroke="{CREAM}" stroke-width="1.300"/>'
    s+=f'<path d="M19 50h62M50 14v72" stroke="{DK}" stroke-width=".9"/><path d="M40 39C45 31 58 31 59 40 59 47 53 49.500 48 49.500 55 49.500 62 52 62 59.500 61 70 45 71 39 62" fill="none" stroke="{DK}" stroke-width="7.500"/>'
    return s
def sched():
    s='<rect x="7" y="9" width="86" height="82" rx="2" fill="var(--ink)"/><rect x="11" y="13" width="78" height="7" fill="var(--pap)"/>'
    for x,w in [(13,6),(24,14),(52,8),(64,5),(73,5),(81,5)]: s+=f'<rect x="{x}" y="15.700" width="{w}" height="1.600" fill="var(--ink)"/>'
    rows=[CREAM,MUST,MUST,BLUE,'D',SAGE,CREAM,MUST,BLUE,BLUE,'D',CREAM,SAGE]
    y=22.5
    for c in rows:
        if c=='D':
            s+=f'<rect x="11" y="{y}" width="78" height="4" fill="{DK}"/><rect x="34" y="{y+1.300:.1f}" width="32" height="1.400" fill="{CREAM}"/>'; y+=5
        else:
            s+=f'<rect x="11" y="{y}" width="78" height="4.300" fill="{c}"/><path d="M21 {y}v4.300M50 {y}v4.300M62 {y}v4.300M71 {y}v4.300M79 {y}v4.300" stroke="{DK}" stroke-width=".6"/><rect x="13" y="{y+1.500:.1f}" width="5" height="1.300" fill="{DK}"/><rect x="24" y="{y+1.500:.1f}" width="{12+(int(y*7)%11)}" height="1.300" fill="{DK}"/>'; y+=5.3
    return s
def seq():
    s='<rect x="5" y="13" width="90" height="74" rx="4" fill="var(--ink)"/>'
    s+='<g fill="none" stroke="var(--pap)"><path d="M16 33V25h10M74 25h10v8M84 65v8H74M26 73H16v-8" stroke-width="1.800"/><path d="M38.700 25v48M61.300 25v48M16 41h68M16 57h68" stroke-width=".5"/>'
    s+='<circle cx="50" cy="49" r="9" stroke-width="1.300"/><path d="M50 36v7M50 55v7M37 49h7M56 49h7" stroke-width="1.300"/><rect x="74" y="16.500" width="9" height="4.500" stroke-width="1"/><path d="M84.500 18v1.500" stroke-width="1.400"/></g>'
    s+='<circle cx="19" cy="19" r="2.200" fill="var(--acc)"/><rect x="23.500" y="18" width="8" height="2" fill="var(--pap)"/><rect x="75.500" y="17.800" width="4.500" height="2" fill="var(--pap)"/>'
    for i in range(13):
        x=20+i*5; h=4 if i%3==0 else 2.2
        s+=f'<rect x="{x}" y="{82-h}" width="1" height="{h}" fill="var(--pap)"/>'
    s+='<polygon points="48.500,76 52.500,76 50.500,79.500" fill="var(--acc)"/><circle cx="50" cy="49" r="1.600" fill="var(--acc)"/>'
    return s
def loc():
    s='<polygon points="22,80 78,80 96,93 4,93" fill="var(--acc)"/>'
    s+='<g fill="var(--ink)"><polygon points="22,24 78,24 78,80 22,80"/><polygon points="6,13 21,23.500 21,80 6,92"/><polygon points="79,23.500 94,13 94,92 79,80"/></g>'
    s+='<rect x="29" y="48" width="15" height="32" fill="var(--pap)"/><circle cx="41" cy="65" r="1.200" fill="var(--ink)"/><rect x="53" y="36" width="19" height="20" fill="var(--pap)"/><path d="M62.500 36v20M53 46h19" stroke="var(--ink)" stroke-width="1.400"/>'
    s+='<path d="M22 31h56" stroke="var(--pap)" stroke-width=".8"/><rect x="30" y="35" width="9" height="7" fill="none" stroke="var(--pap)" stroke-width="1"/>'
    s+='<polygon points="9,36 18,40 18,62 9,61" fill="var(--pap)"/><path d="M13.500 38v24" stroke="var(--ink)" stroke-width="1"/>'
    s+='<g stroke="var(--ink)" stroke-width="1.800" stroke-linecap="round" fill="none"><path d="M94 20 99 60M6 20 1 60"/></g>'
    s+='<g fill="var(--ink)"><rect x="24" y="14" width="3" height="10"/><rect x="48.500" y="14" width="3" height="10"/><rect x="73" y="14" width="3" height="10"/><rect x="20" y="11" width="60" height="3.500"/></g>'
    s+='<polygon points="46,14.500 54,14.500 57,21 43,21" fill="var(--acc)"/>'
    return s
def needs():
    s='<g fill="var(--ink)"><rect x="35" y="37" width="34" height="29" rx="2"/><circle cx="17" cy="51" r="13"/><circle cx="45" cy="17" r="10"/><circle cx="63" cy="17" r="10"/><rect x="45" y="15" width="18" height="12"/>'
    s+='<rect x="7" y="74" width="24" height="17"/><rect x="37" y="75" width="30" height="6.500" rx="3"/><rect x="42" y="85" width="20" height="5" rx="1"/><rect x="76" y="37" width="16" height="24" rx="1.500"/><rect x="74" y="70" width="14" height="9"/><circle cx="90" cy="74.500" r="5.500"/><rect x="76" y="85" width="18" height="6" rx="3"/></g>'
    s+='<circle cx="84" cy="19" r="8" fill="none" stroke="var(--ink)" stroke-width="4" stroke-dasharray="2.300 2"/><circle cx="84" cy="19" r="3.500" fill="var(--ink)"/>'
    s+='<circle cx="17" cy="51" r="8.500" fill="none" stroke="var(--pap)" stroke-width="1.200"/><circle cx="17" cy="51" r="4.500" fill="var(--acc)"/>'
    s+='<circle cx="45" cy="17" r="2.500" fill="var(--pap)"/><circle cx="63" cy="17" r="2.500" fill="var(--pap)"/><circle cx="45" cy="51.500" r="6" fill="var(--pap)"/><circle cx="45" cy="51.500" r="3" fill="var(--ink)"/>'
    s+='<path d="M55 43h10M55 47h10M55 60h6" stroke="var(--pap)" stroke-width="1.200"/><circle cx="62" cy="54" r="1.800" fill="var(--acc)"/><rect x="11" y="78" width="16" height="9" fill="var(--pap)"/>'
    s+='<path d="M79 43h10M79 47h10M79 51h10" stroke="var(--pap)" stroke-width="1.200"/><circle cx="90" cy="74.500" r="2.500" fill="var(--pap)"/>'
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
    s=''
    for cx in (28,72):
        s+=f'<circle cx="{cx}" cy="34" r="24" fill="var(--ink)"/>'
        for k in range(5):
            a=math.radians(-90+k*72); s+=f'<circle cx="{cx+13.5*math.cos(a):.1f}" cy="{34+13.5*math.sin(a):.1f}" r="5.400" fill="var(--pap)"/>'
        s+=f'<circle cx="{cx}" cy="34" r="2.600" fill="var(--acc)"/>'
    s+='<path d="M4.500 34V70M95.500 34V70" stroke="var(--ink)" stroke-width="2.200"/><rect x="2" y="66" width="96" height="28" fill="var(--ink)"/>'
    for i in range(12): s+=f'<rect x="{4.5+i*8:.1f}" y="68" width="4" height="3" fill="var(--pap)"/><rect x="{4.5+i*8:.1f}" y="89" width="4" height="3" fill="var(--pap)"/>'
    for i in range(4):
        x=5+i*23.3; s+=f'<rect x="{x:.1f}" y="73.500" width="20" height="13" fill="var(--pap)"/>'+dollar(x+10,80,.27,'var(--acc)',2.2)
    return s
def rights():
    s='<rect x="26" y="8" width="56" height="82" fill="var(--ink)" stroke="var(--pap)" stroke-width="1" transform="rotate(6 54 49)"/><rect x="18" y="8" width="58" height="84" fill="var(--ink)" stroke="var(--pap)" stroke-width="1" transform="rotate(-2 47 50)"/>'
    s+='<g transform="rotate(-2 47 50)">'
    for y in (20,50,80): s+=f'<circle cx="24.500" cy="{y}" r="2.800" fill="var(--pap)"/><circle cx="24.500" cy="{y}" r="1.200" fill="var(--acc)"/>'
    s+='<path d="M38 24h22M44 30h10M47 35h4" stroke="var(--pap)" stroke-width="1.700"/><path d="M33 47h36M33 52h30M33 57h36M33 62h18M33 72h12M33 77h9" stroke="var(--pap)" stroke-width="1.100"/></g>'
    s+='<circle cx="66" cy="66" r="19" fill="var(--acc)" stroke="var(--acc)" stroke-width="4" stroke-dasharray="3 2.200"/><circle cx="66" cy="66" r="14.500" fill="none" stroke="var(--pap)" stroke-width="1.100"/>'
    pts=[];
    for k in range(10):
        a=math.radians(-90+k*36); r=9 if k%2==0 else 3.8; pts.append(f'{66+r*math.cos(a):.1f},{66+r*math.sin(a):.1f}')
    s+=f'<polygon points="{" ".join(pts)}" fill="var(--pap)"/>'
    return s
def postsch():
    s='<g fill="var(--ink)"><rect x="4" y="10" width="92" height="68" rx="3.500"/><polygon points="42,78 58,78 61,88 39,88"/><rect x="30" y="87.500" width="40" height="4.500" rx="2"/></g>'
    for r in range(2):
        for c in range(3): s+=f'<rect x="{9+c*8.8:.1f}" y="{15.5+r*8.8:.1f}" width="6.500" height="6.500" fill="var(--pap)"/>'
    s+='<rect x="38" y="15" width="53" height="24" fill="var(--pap)"/><polygon points="60,21 60,33 71,27" fill="var(--ink)"/>'
    s+='<path d="M9 43h82" stroke="var(--pap)" stroke-width=".7"/><path d="M10 47h7M10 54.500h5M10 62h7M10 69.500h4" stroke="var(--pap)" stroke-width="1.500"/>'
    for (x,y,w,c) in [(22,45,20,'var(--pap)'),(44,45,26,SAGE),(72,45,16,'var(--pap)'),(28,52.5,30,'var(--acc)'),(60,52.5,12,'var(--pap)'),(74,52.5,16,BLUE),(22,60,14,BLUE),(38,60,22,'var(--pap)'),(64,60,24,MUST),(22,67.5,40,'var(--pap)'),(66,67.5,18,'var(--pap)')]:
        s+=f'<rect x="{x}" y="{y}" width="{w}" height="5" fill="{c}"/>'
    s+=f'<path d="M57 42.500V74" stroke="{BRICK}" stroke-width="1.300"/><polygon points="54,41 60,41 57,45.500" fill="{BRICK}"/>'
    return s
def credits():
    s='<rect x="8" y="6" width="84" height="88" rx="2" fill="var(--ink)"/>'
    y=14
    for a,b in [(10,26),(8,20),(12,30),(9,22)]:
        s+=f'<rect x="{50-a/2}" y="{y}" width="{a}" height="1.500" fill="var(--acc)"/><rect x="{50-b/2}" y="{y+3.500}" width="{b}" height="2.400" fill="var(--pap)"/>'; y+=11
    s+='<path d="M16 60h68" stroke="var(--pap)" stroke-width=".7"/>'
    # three invented marks, the way distributor logos line up at the end of a credit roll
    s+='<circle cx="27" cy="76" r="9" fill="none" stroke="var(--pap)" stroke-width="1.600"/><circle cx="27" cy="76" r="5" fill="none" stroke="var(--pap)" stroke-width="1"/><circle cx="27" cy="76" r="1.800" fill="var(--pap)"/>'
    s+='<path d="M41 67h18v9c0 6-4 9-9 11-5-2-9-5-9-11z" fill="var(--acc)"/><path d="M45 73 50 78 55 73M45 78.500 50 83.500 55 78.500" fill="none" stroke="var(--pap)" stroke-width="1.800"/>'
    s+='<path d="M64 82a9 9 0 0 1 18 0z" fill="var(--pap)"/><path d="M73 69v-3M64.500 72.500l-2-2M81.500 72.500l2-2M61 80h-2.500M85 80h2.500" stroke="var(--pap)" stroke-width="1.400"/><rect x="62" y="84" width="22" height="1.800" fill="var(--pap)"/>'
    return s
def fest():
    s=''
    for side in (-1,1):
        pts=[]
        for n,a in enumerate(range(100,262,18)):
            r=math.radians(a); px=50-side*36*math.cos(r); py=53+36*math.sin(r); pts.append((px,py))
            tx=side*math.sin(r); ty=math.cos(r)            # along the branch, toward the top
            for off in (-34,34):
                o=math.radians(off); dx=tx*math.cos(o)-ty*math.sin(o); dy=tx*math.sin(o)+ty*math.cos(o)
                cx=px+dx*6.5; cy=py+dy*6.5; rot=math.degrees(math.atan2(dy,dx))
                s+=f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="7" ry="2.900" fill="var(--ink)" transform="rotate({rot:.0f} {cx:.1f} {cy:.1f})"/>'
        s+='<path d="M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'" fill="none" stroke="var(--ink)" stroke-width="1.500"/>'
    s+='<circle cx="50" cy="43" r="10" fill="var(--acc)"/><path d="M37 61h26M41 67h18M45 73h10" stroke="var(--ink)" stroke-width="2.600"/>'
    return s
def sd():
    s='<text x="50" y="25" text-anchor="middle" font-family="EB Garamond,Garamond,Georgia,serif" font-style="italic" font-weight="700" font-size="27" fill="var(--acc)">CF</text>'
    s+='<rect x="26" y="45" width="48" height="51" fill="var(--ink)"/><g transform="rotate(-9 26 40)"><rect x="24" y="32" width="52" height="9" fill="var(--ink)"/>'
    for x in (30,41,52,63): s+=f'<polygon points="{x},32 {x+5},32 {x+9},41 {x+4},41" fill="var(--pap)"/>'
    s+='</g><rect x="26" y="42.500" width="48" height="1.200" fill="var(--pap)"/>'
    s+='<path d="M40 54h20M45 59h10" stroke="var(--pap)" stroke-width="1.800"/><path d="M33 68h34M33 73h28M33 78h34M33 83h20M33 88h30" stroke="var(--pap)" stroke-width="1.200"/><path d="M29 66v24" stroke="var(--acc)" stroke-width="1.500"/>'
    return s
ICONS={'sd':('Script Desk',sd()),'fin':('Financing Plan',fin()),'rights':('Rights & Chain of Title',rights()),'sched':('Schedule',sched()),'seq':('Shot List Sequencer',seq()),'people':('People',people()),
 'loc':('Locations',loc()),'needs':('Production & Set Needs',needs()),'clear':('Clearances & Releases',clear()),'call':('Call Sheets',call()),'onset':('On-Set Paperwork',onset()),'dpr':('DPRs',dpr()),'wrap':('Wrap',wrap()),
 'postsch':('Post Schedule',postsch()),'credits':('Credits',credits()),'deliv':('Delivery Checklist',deliv()),'fest':('Festival Plan',fest()),'budget':('Budget & Books',budget())}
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
