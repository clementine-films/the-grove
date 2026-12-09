"""Stage page icons for the site.
gen.py (the approved drawings, Dec 9) writes icons.js; this turns it into ../../grove-icons.js:
  - live text ("CF", "WRAP") becomes outlines, so the icons never depend on a font being loaded
  - adds the Shot Plot tile (same treatment as the Script Desk tile)
usage: python3 gen.py && python3 to-site.py
"""
import json, re, subprocess, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, '..', '..', 'vendor', 'fonts')
FACE = {'EB Garamond': 'EBGaramond-SemiBoldItalic.ttf', 'Lato': 'Lato-Bold.ttf'}

def outline(family, text, x, y, size, anchor, spacing, fill):
    f = TTFont(os.path.join(FONTS, FACE[family]))
    gs, cmap, hmtx = f.getGlyphSet(), f.getBestCmap(), f['hmtx']
    k = size / f['head'].unitsPerEm
    adv = [hmtx[cmap[ord(c)]][0] * k + spacing for c in text]
    cx = x - (sum(adv) / 2 if anchor == 'middle' else 0)
    d = []
    for c, a in zip(text, adv):
        pen = SVGPathPen(gs, ntos=lambda v: ('%.2f' % v).rstrip('0').rstrip('.'))
        gs[cmap[ord(c)]].draw(TransformPen(pen, (k, 0, 0, -k, cx, y)))
        d.append(pen.getCommands())
        cx += a
    return '<path d="%s" fill="%s"/>' % (''.join(d), fill)

def untext(svg):
    def rep(m):
        a = dict(re.findall(r'([\w-]+)="([^"]*)"', m.group(1)))
        return outline(a['font-family'].split(',')[0], m.group(2), float(a['x']), float(a['y']), float(a['font-size']),
                       a.get('text-anchor', 'start'), float(a.get('letter-spacing', 0)), a['fill'])
    return re.sub(r'<text ([^>]*)>([^<]*)</text>', rep, svg)

src = subprocess.run(['node', '-e', "global.window={};require(process.argv[1]);console.log(JSON.stringify(window))",
                      os.path.join(HERE, 'icons.js')], capture_output=True, text=True, check=True).stdout
W = json.loads(src)
I = {k: untext(v) for k, v in W['SPI'].items()}

# Shot Plot tile: its own logo (CF over a camera on sticks with its field of view) redrawn as a cut-out
cf = re.match(r'<path [^>]*/>', I['sd']).group(0)
I['sp'] = cf + (
    '<rect x="27" y="42" width="13" height="5" fill="var(--ink)"/>'
    '<rect x="20" y="46" width="27" height="17" rx="2.500" fill="var(--ink)"/>'
    '<rect x="23.500" y="50" width="9" height="6" fill="var(--pap)"/>'
    '<rect x="47" y="49" width="10" height="11" fill="var(--ink)"/>'
    '<path d="M49.500 49v11M52 49v11M54.500 49v11" stroke="var(--pap)" stroke-width="1"/>'
    '<polygon points="57,50.500 65,45 65,64 57,58.500" fill="var(--ink)"/>'
    '<path d="M68 45.500L86 37M68 63.500L86 72" fill="none" stroke="var(--acc)" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="4.500 3.500"/>'
    '<rect x="29" y="63" width="9" height="4" fill="var(--ink)"/>'
    '<path d="M31 65L17 69.500" stroke="var(--ink)" stroke-width="2.800" stroke-linecap="round"/>'
    '<path d="M33.500 67L23 93M33.500 67V93M33.500 67L44 93M27.500 82H39.500" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>')

# Clean edges (her note, Dec 9): the cut-out filter no longer pushes the edges around, which read as crooked lines and
# glitches. Straight lines stay straight; the print grain (small specks) stays, so the drawings keep their feel.
W['SPF'] = ('<svg width="0" height="0" style="position:absolute"><filter id="spcut" x="-5%" y="-5%" width="110%" height="110%">'
            '<feTurbulence type="fractalNoise" baseFrequency="1.300" numOctaves="1" seed="9" result="g"/>'
            '<feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -30 8.300" result="sp"/>'
            '<feComposite in="SourceGraphic" in2="sp" operator="out"/></filter></svg>')
assert not any('<text' in v for v in I.values())
out = ('/* The Grove · stage page icons (cut-out drawings, approved Dec 9). Generated: design/stage-icons/to-site.py. Do not edit by hand. */\n'
       '(function(){\'use strict\';\n'
       'const I=%s;\nconst V=%s;\nconst O=%s;\nconst F=%s;\n'
       '// svg(key, onBlack): the drawing in the tile\'s colors. F holds the rough-edge filter (#spcut); it goes on the page once.\n'
       'function svg(k,black){if(!I[k])return \'\';return `<svg viewBox="0 0 100 100" aria-hidden="true" style="overflow:hidden;${V[black?\'black\':O.includes(k)?\'creamO\':\'cream\']}"><g filter="url(#spcut)">${I[k]}</g></svg>`}\n'
       'function ensure(){if(document.getElementById(\'spcut\'))return;const d=document.createElement(\'div\');d.innerHTML=F;document.body.appendChild(d.firstChild)}\n'
       'window.GroveIcons={svg,ensure,has:k=>!!I[k]};\n})();\n') % (json.dumps(I), json.dumps(W['SPV']), json.dumps(W['SPO']), json.dumps(W['SPF']))
open(os.path.join(HERE, '..', '..', 'grove-icons.js'), 'w').write(out)
print('grove-icons.js', len(out), 'bytes;', len(I), 'icons')
