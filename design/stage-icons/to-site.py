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

# Shot Plot tile: CF over a floor plan seen from above (walls, a camera with its field of view, two lights)
cf = re.match(r'<path [^>]*/>', I['sd']).group(0)
I['sp'] = cf + (
    '<rect x="22" y="40" width="56" height="54" fill="var(--ink)"/>'
    '<path d="M28 46h44v42h-16M46 88h-18z" fill="none" stroke="var(--pap)" stroke-width="1.6"/>'
    '<path d="M56 88a10 10 0 0 0 -10 -10" fill="none" stroke="var(--pap)" stroke-width="1"/>'
    '<path d="M50 78L33 55M50 78L67 55" fill="none" stroke="var(--acc)" stroke-width="1.6" stroke-dasharray="3 2"/>'
    '<rect x="44.500" y="78" width="11" height="7" fill="var(--pap)"/><polygon points="47,78 53,78 55,73 45,73" fill="var(--pap)"/>'
    '<circle cx="34" cy="51" r="3.200" fill="var(--acc)"/><path d="M36.500 53.500l4 4" stroke="var(--acc)" stroke-width="1.600"/>'
    '<circle cx="66" cy="51" r="3.200" fill="var(--acc)"/><path d="M63.500 53.500l-4 4" stroke="var(--acc)" stroke-width="1.600"/>'
    '<path d="M46.500 60l7 6M53.500 60l-7 6" stroke="var(--pap)" stroke-width="1.800"/>')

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
