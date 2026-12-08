# Canvas mocks 53-61: Casting (People) and Scouting (Locations). Dec 8, 2026.
# Reads a saved copy of Needs.dc.html (canvas slug bad2f6ff-...) for the shared head / styles / header.
# Usage: python3 cast_scout.py <saved Needs.dc.html> <root>/project   (also writes <root>/cast_scout_boards.json: w, h, title per screen)
import sys, os
ref = open(sys.argv[1]).read()
OUT = sys.argv[2]
style = ref[ref.find('<helmet>'):ref.find('</style>')]
EXTRA = '''
.sc{display:inline-block;font-size:10.5px;font-weight:900;letter-spacing:.05em;padding:2px 8px;text-transform:uppercase;white-space:nowrap}
.sc.r{background:#f8d9dc;color:#8a0010}.sc.y{background:#fbe7a1;color:#5a4200}.sc.g{background:#d3ecd2;color:#12501a}.sc.w{background:#fff;color:#111;box-shadow:inset 0 0 0 1.5px #111}
.step.r{background:#f8d9dc;color:#8a0010;font-weight:900}.step.y{background:#fbe7a1;color:#5a4200;font-weight:900}.step.g{background:#d3ecd2;color:#12501a;font-weight:900}
.tog a{font:700 12px Lato,sans-serif;padding:6px 11px;border:1.5px solid #111;background:#fff;color:#111;margin-left:-1.5px}.tog a.on{background:#111;color:#fff}
.tog.s button{padding:2px 8px;font-size:11px}
.tog.s button.on.g{background:#d3ecd2;color:#12501a}.tog.s button.on.y{background:#fbe7a1;color:#5a4200}.tog.s button.on.r{background:#f8d9dc;color:#8a0010}
.ph{border:1.5px dashed #111;background:#f4eee2;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;box-sizing:border-box}
.rc{display:block;padding:11px 14px;border:1px solid #ddd6c9;background:#fff;color:#111}
.rc.on{border:1.5px solid #111;background:#faf3e6}
.cmp{border-collapse:collapse;width:100%;font-size:13.5px;table-layout:fixed}
.cmp td,.cmp th{padding:9px 14px;border-bottom:1px solid #ece4d6;vertical-align:top;text-align:left}
.cmp th{font-size:10.5px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;width:168px}
.cmp td{border-left:1px solid #ece4d6}
.pr{border-collapse:collapse;width:100%;font-size:11px}
.pr th{background:var(--th,#bd5103);color:#fff;border:1px solid #1a1a1a;font-weight:900;padding:5px 6px;text-align:left}
.pr td{border:1px solid #1a1a1a;height:30px;padding:0 6px}
.bx{display:inline-block;width:10px;height:10px;border:1.2px solid #111;vertical-align:-1px}
textarea.fld{resize:vertical;min-height:84px;line-height:1.45}
</style>
</helmet>'''
def HEAD(t): return '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>%s</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
%s%s
''' % (t, style, EXTRA)
def FOOT(w, h): return '''
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":%d,"height":%d}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
''' % (w, h)
hdr0 = ref[ref.find('<header'):ref.find('</header>') + 9]
def hdr(tool): return hdr0.replace('Production &amp; Set Needs', tool)
G = "font-family: 'EB Garamond', serif"
def nav(tabs, on):
    o = '<nav style="display: flex; align-items: stretch; background: #fff; border-bottom: 1px solid #ddd6c9; padding: 0 20px; flex-wrap: wrap">'
    for n, f, c in tabs:
        b = '<span style="background: #b00012; color: #fff; font-size: 10.5px; font-weight: 900; padding: 1px 6px">%s</span>' % c if c else ''
        o += '<a href="%s" style="display: flex; align-items: center; gap: 7px; padding: 11px 15px; color: #111; font-weight: %d; border-bottom: 3px solid %s">%s%s</a>' % (f, 900 if n == on else 700, '#bd5103' if n == on else 'transparent', n, b)
    return o + '</nav>'
PEOPLE = [('Roster', 'ProdPeople.dc.html', 0), ('Casting', 'CastRoles.dc.html', 0), ('Contact List', '#', 0), ('Info Forms', 'InfoForms.dc.html', 0)]
LOCS = [('Shooting Locations', 'ProdLocations.dc.html', 0), ('Scouting', 'ScoutSets.dc.html', 0), ('Set Operations', '#', 0)]
def page(tool, tabs, on, title, h, body, mw=1080):
    return HEAD(tool + ' · ' + title) + '<div style="min-height: %dpx; background: #fbf9f5; font-family: Lato, sans-serif; color: #111; font-size: 13px; display: flex; flex-direction: column">\n%s\n%s\n<main style="max-width: %dpx; width: 100%%; margin: 0 auto; box-sizing: border-box; padding: 22px 24px 60px; display: flex; flex-direction: column; gap: 14px">\n%s\n</main>\n</div>' % (h, hdr(tool), nav(tabs, on), mw, body) + FOOT(1360, h)
def seg(items, on):
    return '<div class="tog" role="group" style="padding-left: 1.5px">' + ''.join('<a href="%s"%s>%s</a>' % (f, ' class="on"' if n == on else '', n) for n, f in items) + '</div>'
def tog(items, on=0, s=False, cls=''):
    return '<span class="tog%s" role="group">' % (' s' if s else '') + ''.join('<button type="button"%s>%s</button>' % (' class="on %s"' % cls if i == on else '', x) for i, x in enumerate(items)) + '</span>'
def top(h1, mid, right):
    return '<div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap"><h1 style="%s; font-size: 34px; margin: 0">%s</h1>%s<div style="margin-left: auto; display: flex; gap: 8px; align-items: center">%s</div></div>' % (G, h1, mid, right)
def summ(items): return '<div class="sum">' + ''.join('<span style="color: %s"><b>%s</b>%s</span>' % ('#b00012' if r else '#111', n, t) for n, t, r in items) + '</div>'
def lad(n, words):
    sq = ''.join('<i class="%s"></i>' % ('on' if i < n else '') for i in range(len(words)))
    return '<span class="lad%s" role="img" aria-label="Step %d of %d">%s<b>%s</b></span>' % (' done' if n == len(words) else '', n, len(words), sq, words[n - 1])
def sc(t, c): return '<span class="sc %s">%s</span>' % (c, t)
def tg(t, a=False): return '<span class="tg%s">%s</span>' % (' a' if a else '', t)
def chip(t, c=''): return '<span class="chip %s">%s</span>' % (c, t)
def group(name, cnt, right, cols, heads, rows, open_=False, add=None, minw=900):
    cg = ''.join('<col style="width: %dpx">' % c if c else '<col>' for c in cols)
    th = ''.join('<th>%s</th>' % h for h in heads)
    tr = ''.join('<tr%s>' % (' class="sel"' if r and r[0] == '*' else '') + ''.join('<td>%s</td>' % c for c in (r[1:] if r and r[0] == '*' else r)) + '</tr>' for r in rows)
    if add: tr += '<tr><td colspan="%d" style="padding: 5px 10px"><input class="fld" aria-label="%s" placeholder="%s…" style="border-color: transparent; background: transparent"></td></tr>' % (len(cols), add, add)
    return '<details class="card"%s><summary style="padding: 11px 16px; display: flex; gap: 10px; align-items: baseline"><span class="car">▸</span><b style="font-size: 14px">%s</b><span class="cnt">%s</span><span style="margin-left: auto; display: flex; gap: 10px; align-items: baseline">%s</span></summary><div class="ox"><table class="bt" style="table-layout: fixed; min-width: %dpx"><colgroup>%s</colgroup><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div></details>' % (' open' if open_ else '', name, cnt, right, minw, cg, th, tr)
def box(name, cnt, right, inner, open_=False):
    return '<details class="card"%s><summary style="padding: 11px 16px; display: flex; gap: 10px; align-items: baseline"><span class="car">▸</span><b style="font-size: 14px">%s</b><span class="cnt">%s</span><span style="margin-left: auto; display: flex; gap: 10px; align-items: baseline">%s</span></summary><div style="padding: 4px 16px 16px">%s</div></details>' % (' open' if open_ else '', name, cnt, right, inner)
def inp(l, v, full=False, w=None):
    st = 'grid-column: 1 / -1' if full else ('width: %dpx' % w if w else '')
    return '<label style="%s"><span class="lbl">%s</span><input class="fld" value="%s"></label>' % (st, l, v)
def sel(l, v, full=False, w=None):
    st = 'grid-column: 1 / -1' if full else ('width: %dpx' % w if w else '')
    return '<label style="%s"><span class="lbl">%s</span><select class="fld"><option>%s</option></select></label>' % (st, l, v)
def area(l, v, h=84):
    return '<label style="grid-column: 1 / -1"><span class="lbl">%s</span><textarea class="fld" style="min-height: %dpx">%s</textarea></label>' % (l, h, v)
def grid(inner, n=2): return '<div style="display: grid; grid-template-columns: repeat(%d, minmax(0, 1fr)); gap: 12px">%s</div>' % (n, inner)
AR = '<svg aria-hidden="true" viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" style="vertical-align: -1px; margin-left: 3px"><path d="M3 9 9 3M4.5 3H9v4.5"></path></svg>'
def lk(t, f='#'): return '<a href="%s" style="font-weight: 700">%s</a>' % (f, t)
def btn(t, c='', f=None):
    if f: return '<a href="%s" class="btn %s" style="display: inline-block">%s</a>' % (f, c, t)
    return '<button type="button" class="btn %s">%s</button>' % (c, t)
def panel(title, sub, steps, chips, gridh, secs, foot, h):
    se = ''
    for name, op, inner in secs:
        se += '<details%s style="border-top: 1px solid #ddd6c9; padding-top: 12px"><summary style="display: flex; gap: 6px; align-items: baseline"><span class="car">▸</span><b style="font-size: 14px">%s</b></summary><div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 12px">%s</div></details>' % (' open' if op else '', name, inner)
    return HEAD(title) + '''<div style="width: 460px; height: %dpx; box-sizing: border-box; padding: 22px; background: #fff; border-left: 1.5px solid #111; font-family: Lato, sans-serif; color: #111; font-size: 13.5px; display: flex; flex-direction: column; gap: 16px">
<div style="display: flex; align-items: center; gap: 8px"><h1 style="%s; font-size: 28px; margin: 0; flex: 1">%s <span style="font-family: Lato, sans-serif; font-size: 15px; font-weight: 400">%s</span></h1><button type="button" class="btn" aria-label="Close">✕</button></div>
<div style="display: flex; padding-left: 1.5px">%s</div>
<div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center">%s</div>
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px">%s</div>
%s
<div style="display: flex; gap: 8px; margin-top: auto; border-top: 1px solid #ddd6c9; padding-top: 14px">%s</div>
</div>''' % (h, G, title, sub, steps, chips, gridh, se, foot) + FOOT(460, h)
def steps(words, on, cls=None):
    return ''.join('<button type="button" class="step %s">%s</button>' % ((cls or 'on') if i == on else ('past' if i < on and not cls else ''), s) for i, s in enumerate(words))
def paper(title, body, foot, th='#bd5103'):
    return HEAD(title) + '''<div style="--th: %s; width: 816px; height: 1056px; box-sizing: border-box; padding: 44px 48px 40px; background: #fff; font-family: Lato, sans-serif; color: #111; font-size: 11px; display: flex; flex-direction: column; gap: 12px">
%s
<div style="margin-top: auto; text-align: center; font-size: 9.5px; font-weight: 700">%s</div>
</div>''' % (th, body, foot) + FOOT(816, 1056)
out = {}

# =====================================================================  CASTING
CSEG = [('Roles', 'CastRoles.dc.html'), ('Candidates', 'CastCandidates.dc.html'), ('Sessions', 'CastSessions.dc.html'), ('Breakdown', 'CastBreakdown.dc.html')]
ROLE = ['Open', 'Auditioning', 'Offer out', 'Cast']
YMN = ['Yes', 'Maybe', 'No']
def ymn(i): return tog(YMN, i, True, 'gyr'[i] if i >= 0 else '') if i >= 0 else tog(YMN, -1, True)

# ---------- 53 Roles
dates = [('Breakdown ready', 'Mon, Jan 25', ''), ('Posted', 'Wed, Jan 27', ''), ('Auditions', 'Sat, Feb 6', ''), ('Callbacks', 'Sat, Feb 13', tg('IN 3 DAYS', True)), ('Offers accepted', 'Fri, Feb 19', ''), ('Rehearsal', 'Wed, Mar 3', '')]
dt = '<div style="display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px">' + ''.join('<label><span class="lbl">%s</span>%s<input class="fld" value="%s"></label>' % (a, c, b) for a, b, c in dates) + '</div>'
g = box('Casting dates', 'Day 1 is Mon, Mar 8', btn('6 · 5 · 4 · 3 · 2 · 1 weeks before Day 1', 's'), dt, True)
RC = [50, 0, 190, 110, 90, 70, 190, 170]; RH = ['ID', 'Character', 'Scenes', 'Works', 'Meeting', 'Yes', 'Status', 'Cast']
g += group('Cast', '3', '', RC, RH, [
    ['1', lk('JUNE', 'CastCandidates.dc.html'), '12 scenes · 9 6/8 pgs', 'Days 1–5', '6', '2', lad(4, ROLE), '<b>Tess Albright</b>'],
    ['2', lk('WALT', 'CastCandidates.dc.html'), '8 scenes · 7 pgs', 'Days 1–5', '5', '2', lad(3, ROLE), 'Harold Brenner'],
    ['3', lk('MARISOL', 'CastCandidates.dc.html'), '3 scenes · 2 4/8 pgs', 'Days 2, 5', '5', '2', lad(2, ROLE), '']], True, 'Add a role')
g += group('Day Players', '1', '', RC, RH, [
    ['', lk('REGULAR', 'CastCandidates.dc.html'), 'Sc 11 · 7/8 pg', 'Day 5', '3', '1', lad(2, ROLE), '']], True, 'Add a role')
g += group('Background', '1', '', RC, RH, [
    ['', lk('CUSTOMERS', 'CastBackground.dc.html') + ' <span class="q">× 6</span>', 'Sc 11 · 7/8 pg', 'Day 5', '', '', '<b>2 of 6</b> confirmed', '']], True, 'Add a role')
body = top('Casting', seg(CSEG, 'Roles'), '<input class="fld" aria-label="Search casting" placeholder="Search" style="width: 180px">' + btn('+ Role', 'o'))
body += summ([('5', 'roles', 0), ('1', 'cast', 0), ('1', 'offer out', 0), ('2', 'auditioning', 0)]) + '<div style="display: flex; flex-direction: column; gap: 8px">%s</div>' % g
out['CastRoles'] = (page('People', PEOPLE, 'Casting', 'Casting · Roles', 940, body), 1360, 940, '53 · Casting: Roles', True)

# ---------- 54 Candidates
def rc(i, ch, st, n, on=False):
    return '<a href="#" class="rc%s"><span style="display: flex; gap: 8px; align-items: baseline"><b style="font-size: 14px">%s · %s</b><span style="margin-left: auto">%s</span></span><span style="display: block; margin-top: 7px">%s</span></a>' % (' on' if on else '', i, ch, n, lad(st, ROLE))
bgc = lambda on: '<a href="CastBackground.dc.html" class="rc%s"><b style="font-size: 14px; display: block">BG · CUSTOMERS</b><span style="display: block; margin-top: 7px"><b>2 of 6</b> confirmed</span></a>' % (' on' if on else '')
left = '<div style="width: 196px; flex: none; display: flex; flex-direction: column; gap: 8px">' + rc('1', 'JUNE', 4, '6') + rc('2', 'WALT', 3, '5') + rc('3', 'MARISOL', 2, '5', True) + rc('DP', 'REGULAR', 2, '3') + bgc(False) + '</div>'
nw = lambda t: '<span style="white-space: nowrap">%s</span>' % t
links = lambda *a: ' · '.join(nw(lk(x + AR)) for x in a)
CC = [58, 0, 112, 116, 124, 76, 140, 92, 150]; CH = ['Choice', 'Name', 'Union', 'Home base', 'Links', 'Days 2, 5', 'Round', 'Audition', 'Callback']
res = lambda i: sc(YMN[i], 'gyr'[i])
ch = lambda n: '<select class="fld" aria-label="Choice" style="padding: 3px 4px; width: 44px"><option>%s</option></select>' % n
rows = [
    ['*', ch('1'), lk('<b>Luz Cardenas</b>', 'CastCandidatePanel.dc.html'), 'Non-Union', 'Corona, Queens', links('Headshot', 'Reel', 'Tape'), 'Free', '<b>Callback</b><br>Feb 13 · 1:00 PM', res(0), ymn(-1)],
    [ch('2'), '<b>Inés Valdez</b>', 'SAG-AFTRA Eligible', 'Jersey City, NJ', links('Headshot', 'Reel'), 'Free', '<b>Callback</b><br>Feb 13 · 1:20 PM', res(0), ymn(-1)],
    [ch('3'), '<b>Camila Rojas</b>', 'Non-Union', 'Philadelphia, PA ' + chip('TRAVELS', 'c'), links('Headshot', 'Tape'), tg('DAY 5'), '<b>Callback</b><br>Feb 13 · 1:40 PM', res(1), ymn(-1)],
    [ch('–'), '<b>Dani Soto</b><br>' + chip('ALSO REGULAR', 'c'), 'Non-Union', 'Bushwick, BK', links('Headshot'), 'Free', '<b>Audition</b><br>Feb 6 · 11:20 AM', res(2), ''],
    [ch('–'), '<b>Marta Peña</b>', 'SAG-AFTRA Member', 'Astoria, Queens', links('Headshot', 'Reel'), '', '<b>Reached out</b><br>Feb 2', '', '']]
tb = group('Meeting', '5', '', CC, CH, rows, True, 'Add a person', 1000)
tb += group('Passed &amp; released', '1', '', CC, CH, [[ch('–'), '<b>Sofia Marín</b>', 'Non-Union', 'Harlem', links('Headshot'), 'Free', '<b>Passed</b><br>Feb 4', '', '']], False, None, 1000)
right = '<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 12px"><div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap"><h2 style="%s; font-size: 26px; margin: 0">3 · Marisol</h2>%s%s%s<span style="margin-left: auto; display: flex; gap: 8px">%s%s</span></div>%s</div>' % (G, chip('DAYS 2, 5'), chip('SC 5, 8, 11'), lk('Sides · Sc 5' + AR), tog(['All', 'Yes', 'Maybe', 'No']), btn('+ Person', 'o'), tb)
body = top('Casting', seg(CSEG, 'Candidates'), '<input class="fld" aria-label="Search casting" placeholder="Search" style="width: 180px">')
body += '<div style="display: flex; gap: 18px; align-items: flex-start">%s%s</div>' % (left, right)
out['CastCandidates'] = (page('People', PEOPLE, 'Casting', 'Casting · Candidates', 800, body, 1320), 1360, 800, '54 · Casting: Candidates (Marisol open)', True)

# ---------- 54b a background role: no auditions, callbacks, offers, choice or sort
leftb = '<div style="width: 196px; flex: none; display: flex; flex-direction: column; gap: 8px">' + rc('1', 'JUNE', 4, '6') + rc('2', 'WALT', 3, '5') + rc('3', 'MARISOL', 2, '5') + rc('DP', 'REGULAR', 2, '3') + bgc(True) + '</div>'
BC = [0, 150, 190, 110, 250]; BH = ['Name', 'Cell', 'Home base', 'Day 5', '']
bst = lambda i: tog(['Reached out', 'Confirmed', 'Passed'], i, True)
tbb = group('People', '4', '', BC, BH, [
    ['<b>Ana Reyes</b>', '(917) 555-0151', 'Sunset Park, BK', 'Free', bst(1)],
    ['<b>Milo Reyes</b> ' + chip('MINOR'), '(917) 555-0151', 'Sunset Park, BK', 'Free', bst(1)],
    ['<b>Gil Ostrow</b>', '(845) 555-0177', 'Warwick, NY', 'Free', bst(0)],
    ['<b>June Park</b>', '(646) 555-0193', 'Astoria, Queens', '', bst(0)]], True, 'Add a person', 780)
rightb = '<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 12px"><div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap"><h2 style="%s; font-size: 26px; margin: 0">Customers</h2>%s%s<label style="display: inline-flex; gap: 6px; align-items: center; margin-left: 8px"><span class="lbl">Needed</span><input class="fld" aria-label="Needed" value="6" style="width: 52px; padding: 3px 6px"></label><span style="margin-left: auto">%s</span></div>%s</div>' % (G, chip('DAY 5'), chip('SC 11'), btn('+ Person', 'o'), tbb)
body = top('Casting', seg(CSEG, 'Candidates'), '<input class="fld" aria-label="Search casting" placeholder="Search" style="width: 180px">')
body += '<div style="display: flex; gap: 18px; align-items: flex-start">%s%s</div>' % (leftb, rightb)
out['CastBackground'] = (page('People', PEOPLE, 'Casting', 'Casting · Background', 640, body, 1320), 1360, 640, '54b · Casting: a Background role (no auditions or callbacks)', True)

# ---------- 54a candidate panel
url = lambda l, v: ('<label style="grid-column: 1 / -1; display: flex; gap: 8px; align-items: center"><span class="lbl" style="width: 76px; flex: none">%s</span><input class="fld" value="%s" placeholder="Paste a link"><a href="#" aria-label="Open %s" style="font-weight: 900">%s</a></label>') % (l, v, l, AR)
dayrow = lambda d, v: '<div style="grid-column: 1 / -1; display: flex; gap: 10px; align-items: center"><b style="width: 150px">%s</b>%s</div>' % (d, tog(['Free', 'Conflict', 'Not asked'], v, True))
ses = lambda a, b, c: '<div style="grid-column: 1 / -1; display: flex; gap: 10px; align-items: center; border-bottom: 1px solid #ece4d6; padding-bottom: 8px"><b style="width: 66px">%s</b><span style="flex: 1">%s</span><span>%s</span></div>' % (a, b, c)
out['CastCandidatePanel'] = (panel('Luz Cardenas', '3 · MARISOL', steps(['Reached out', 'Audition', 'Callback', 'Offer', 'Confirmed'], 2),
    '<span class="lbl">Choice</span>' + tog(['1', '2', '3', '–'], 0, True),
    inp('Cell', '(347) 555-0102') + inp('Email', 'luz.cardenas@email.com') + sel('Union', 'Non-Union') + inp('Agent / manager', '') + inp('Home base', 'Corona, Queens') + sel('Hire', 'Local') + sel('Also reading for', '–', True),
    [('Links', True, url('Headshot', 'drive.google.com/…/luz-headshot') + url('Résumé', 'drive.google.com/…/luz-resume') + url('Reel', 'vimeo.com/…') + url('Self-tape', 'drive.google.com/…/marisol-sc5')),
     ('Shoot days', True, dayrow('Day 2 · Tue, Mar 9', 0) + dayrow('Day 5 · Fri, Mar 12', 0)),
     ('Sessions', True, ses('Audition', 'Sat, Feb 6 · 10:40 AM<br>In 10:36 AM · Out 10:52 AM', ymn(0)) + ses('Callback', 'Sat, Feb 13 · 1:00 PM<br>with Tess Albright', ymn(-1)) + '<input class="fld" aria-label="Note on the pair" placeholder="Note on the pair" style="grid-column: 1 / -1">'),
     ('Private notes', True, area('Private notes', 'Took the adjustment right away: second read was drier, funnier. Listens. Ask about the Saturday market job on Day 5.', 92).replace('<span class="lbl">Private notes</span>', '')),
     ('Offer', False, ''),
     ('Info form', False, '')],
    btn('Passed') + btn('Released') + '<button type="button" class="btn" style="margin-left: auto">Delete</button>', 1200), 460, 1200, '54a · A candidate, opened (slides in from the right)', False)

# ---------- 55 Sessions
def scard(kind, when, where, n, on=False):
    return '<a href="#" class="rc%s"><b style="font-size: 14px">%s</b><span style="display: block; margin-top: 4px">%s</span><span style="display: block">%s</span><span style="display: block; margin-top: 6px; font-weight: 700">%s</span></a>' % (' on' if on else '', kind, when, where, n)
left = '<div style="width: 250px; flex: none; display: flex; flex-direction: column; gap: 8px">' + scard('Self-tapes', 'Due Fri, Feb 5', 'Link in the invite', '3 of 3 in') + scard('Auditions', 'Sat, Feb 6 · 10:00 AM – 1:00 PM', 'Ripley-Grier Studios, 4B', '14 of 18 slots · done') + scard('Callbacks', 'Sat, Feb 13 · 1:00 – 3:00 PM', 'Ripley-Grier Studios, 4B', '3 of 6 slots · 2 confirmed', True) + btn('+ Session') + '</div>'
setup = '<div class="card" style="padding: 14px 16px; display: flex; gap: 12px; flex-wrap: wrap; align-items: flex-end">' + sel('Kind', 'Callbacks', w=120) + inp('Date', 'Sat, Feb 13', w=120) + inp('Start', '1:00 PM', w=90) + inp('End', '3:00 PM', w=90) + inp('Slot', '20 min', w=78) + '<label style="flex: 1; min-width: 180px"><span class="lbl">Place</span><input class="fld" value="Ripley-Grier Studios, Room 4B · 520 8th Ave"></label>' + sel('Reader', 'Mo Diallo', w=130) + '</div>'
pair = lambda a, b: '<b>%s</b><br>with %s' % (a, b)
io = lambda v: '<input class="fld" aria-label="Time" value="%s" style="padding: 3px 6px">' % v
SC = [92, 0, 84, 70, 112, 66, 66, 170, 150]; SH = ['Time', 'Actor', 'Role', 'Sides', 'Invite', 'In', 'Out', 'Pair', '']
pn = '<input class="fld" aria-label="Note on the pair" placeholder="Note on the pair" style="padding: 3px 6px">'
empty = lambda t: ['<b>%s</b>' % t, '<input class="fld" aria-label="Add to this slot" placeholder="Add a candidate…" style="border-style: dashed; border-color: #111">', '', '', '', '', '', '', '']
slots = group('Slots', '3 of 6', btn('Copy invite', 's') + btn('Print room schedule', 's') + btn('Print sign-in', 's', 'CastSignIn.dc.html'), SC, SH, [
    ['<b>1:00 PM</b>', pair('Luz Cardenas', 'Tess Albright'), 'MARISOL<br>JUNE', nw(lk('Sc 5' + AR)), sc('Confirmed', 'g'), io(''), io(''), pn, ymn(-1)],
    ['<b>1:20 PM</b>', pair('Inés Valdez', 'Tess Albright'), 'MARISOL<br>JUNE', nw(lk('Sc 5' + AR)), sc('Confirmed', 'g'), io(''), io(''), pn, ymn(-1)],
    ['<b>1:40 PM</b>', pair('Camila Rojas', 'Tess Albright'), 'MARISOL<br>JUNE', nw(lk('Sc 5' + AR)), sc('Invited', 'y'), io(''), io(''), pn, ymn(-1)],
    empty('2:00 PM'), empty('2:20 PM'), empty('2:40 PM')], True, None, 860)
tray = '<div class="card" style="padding: 12px 16px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap"><b style="font-size: 14px; margin-right: 6px">Not placed</b>%s%s</div>' % ('<span class="chip" style="padding: 4px 9px; font-size: 12px; cursor: grab">Marta Peña · MARISOL</span>', '<span class="chip" style="padding: 4px 9px; font-size: 12px; cursor: grab">Frank Doyle · WALT</span>')
body = top('Casting', seg(CSEG, 'Sessions'), '')
body += '<div style="display: flex; gap: 18px; align-items: flex-start">%s<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 10px">%s%s%s</div></div>' % (left, setup, slots, tray)
out['CastSessions'] = (page('People', PEOPLE, 'Casting', 'Casting · Sessions', 800, body, 1320), 1360, 800, '55 · Casting: Sessions (callbacks open)', True)

# ---------- 55a sign-in printout
rowsx = ''.join('<tr>' + '<td></td>' * 7 + '</tr>' for i in range(28))
body = '''<div style="display: flex; align-items: flex-end; gap: 16px; border-bottom: 2px solid var(--th, #111); padding-bottom: 8px"><div><div style="%s; font-size: 26px; font-weight: 600; line-height: 1.1; color: var(--th, #111)">Orchard Hours</div><div style="font-weight: 900; font-size: 13px; letter-spacing: .05em; text-transform: uppercase; margin-top: 3px">Audition Sign-In</div></div><div style="margin-left: auto; text-align: right; font-size: 11.5px; line-height: 1.5"><b>Sat, Feb 13, 2027 · Callbacks</b><br>Ripley-Grier Studios, Room 4B · 520 8th Ave<br>Director Max Reyes · Producer Arsh</div></div>
<table class="pr"><colgroup><col style="width: 21%%"><col style="width: 12%%"><col style="width: 9%%"><col style="width: 9%%"><col style="width: 17%%"><col style="width: 19%%"><col style="width: 13%%"></colgroup><thead><tr><th>Name</th><th>Role</th><th>Time in</th><th>Time out</th><th>Union status / Agent</th><th>Email</th><th>Mobile</th></tr></thead><tbody>%s</tbody></table>''' % (G, rowsx)
out['CastSignIn'] = (paper('Audition Sign-In', body, 'ORCHARD HOURS · Audition Sign-In · Feb 13, 2027'), 816, 1056, '55a · Sign-in sheet (portrait)', False)
out['CastSignInAlt'] = (paper('Audition Sign-In', body, 'ORCHARD HOURS · Audition Sign-In · Feb 13, 2027', '#1f4e3d'), 816, 1056, '55c · The same sheet in another theme color', False)
# ---------- 55b print look
pk = lambda l, on: '<label style="display: flex; gap: 10px; align-items: center; padding: 7px 0; border-bottom: 1px solid #ece4d6"><input type="checkbox" class="ck"%s><b>%s</b></label>' % (' checked' if on else '', l)
sw = ''.join('<button type="button" aria-label="%s" style="width: 30px; height: 30px; background: %s; border: %s; cursor: pointer; padding: 0"></button>' % (n, c, '3px solid #111' if c == '#1f4e3d' else '1.5px solid #111') for n, c in [('Burnt Orange', '#bd5103'), ('Slate', '#3c4650'), ('Forest', '#1f4e3d'), ('Wine', '#5b2a3c'), ('Navy', '#2b3a67'), ('Umber', '#6b4f1d'), ('Black', '#111111')])
look = '''<div style="width: 460px; height: 560px; box-sizing: border-box; padding: 22px; background: #fff; border: 1.5px solid #111; font-family: Lato, sans-serif; color: #111; font-size: 13.5px; display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; align-items: center; gap: 8px"><h1 style="%s; font-size: 28px; margin: 0; flex: 1">Print</h1><button type="button" class="btn" aria-label="Close">✕</button></div>
<div>%s</div>
<details open style="border-top: 1px solid #ddd6c9; padding-top: 12px"><summary style="display: flex; gap: 6px; align-items: baseline"><span class="car">▸</span><b style="font-size: 14px">Look</b></summary>
<div style="display: flex; flex-direction: column; gap: 12px; margin-top: 12px"><span class="lbl">Theme color</span><div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap">%s<input class="fld" aria-label="Theme color code" value="#1f4e3d" style="width: 96px; margin-left: 6px"></div>
<label style="display: flex; gap: 8px; align-items: center"><input type="checkbox" class="ck"> <b>Printing in B&amp;W</b></label>
<label style="display: flex; gap: 8px; align-items: center"><input type="checkbox" class="ck" checked> <b>Use this look for all of this production’s sheets</b></label></div></details>
<div style="display: flex; gap: 8px; margin-top: auto; border-top: 1px solid #ddd6c9; padding-top: 14px"><button type="button" class="btn" style="margin-left: auto">Preview</button><button type="button" class="btn o">Print</button></div>
</div>''' % (G, pk('Room schedule', True) + pk('Sign-in sheet', True) + pk('Breakdown', False) + pk('Candidate list · Marisol', False), sw)
out['PrintLook'] = (HEAD('Print') + look + FOOT(460, 560), 460, 560, '55b · Print: what to print and its look (same panel in Scouting)', True)

# ---------- 56 Breakdown
proj = grid(inp('Title', 'Orchard Hours') + sel('Format', 'Short film · NYU graduate') + inp('Producer', 'Arsh') + inp('Director', 'Max Reyes') + inp('Genre', 'Drama') + sel('Union status', 'SAG-AFTRA Student Film Agreement') + area('Logline', 'After six years away, June comes home to help her father sell the family orchard, and decides to keep it.', 58) + inp('Shoot dates', 'Mar 8 – 12, 2027') + inp('Shoots in', 'Warwick, NY') + inp('Pay &amp; perks', 'Deferred · travel and meals provided · copy of the film', True) + inp('How to submit', 'Headshot, résumé and reel link to casting@orchardhours.film', True) + inp('Submit by', 'Wed, Feb 3'))
def role(i, n, op, inner=''):
    return '<details%s style="border-top: 1px solid #ddd6c9; padding: 10px 0"><summary style="display: flex; gap: 8px; align-items: baseline"><span class="car">▸</span><b style="font-size: 14px">%s · %s</b></summary><div style="margin-top: 12px">%s</div></details>' % (' open' if op else '', i, n, inner)
mar = grid(sel('Size of role', 'Supporting') + inp('Days on set', '2') + inp('Gender', 'Female') + inp('Age range', '25 – 35') + area('Description', 'Runs the family farm stand like she owns it. Quick, warm, unsentimental about money.', 58) + inp('Special requirements', 'Comfortable driving a pickup', True) + '<div style="grid-column: 1 / -1; display: flex; gap: 10px; align-items: center"><span class="lbl">Sides</span>' + chip('SC 5') + lk('Open in Script Desk' + AR) + '</div>')
rolesb = role('1', 'JUNE', False) + role('2', 'WALT', False) + role('3', 'MARISOL', True, mar) + role('DP', 'REGULAR', False) + role('BG', 'CUSTOMERS', False)
leftc = '<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px">' + box('Project', '', '', proj, True) + box('Roles', '5', '', rolesb, True) + '</div>'
P = lambda t: '<p style="margin: 0 0 10px">%s</p>' % t
txt = P('<b>ORCHARD HOURS</b><br>Short film · NYU graduate · Drama<br>SAG-AFTRA Student Film Agreement') + P('Producer: Arsh<br>Director: Max Reyes') + P('After six years away, June comes home to help her father sell the family orchard, and decides to keep it.') + P('Shoots Mar 8 – 12, 2027 in Warwick, NY.<br>Deferred · travel and meals provided · copy of the film.') + P('<b>JUNE</b> · Lead · Female, 28 – 35 · 5 days<br>Left the orchard six years ago and has not been back. Guarded, practical, funnier than she lets on.') + P('<b>WALT</b> · Lead · Male, 60 – 70 · 5 days<br>June’s father. Has run the orchard alone since she left. Says little and means all of it.') + P('<b>MARISOL</b> · Supporting · Female, 25 – 35 · 2 days<br>Runs the family farm stand like she owns it. Quick, warm, unsentimental about money. Comfortable driving a pickup.') + P('<b>REGULAR</b> · Day Player · Any gender, 50 – 70 · 1 day<br>Has bought apples here every Saturday for thirty years and says so.') + P('<b>CUSTOMERS</b> · Background · 6 people · 1 day') + '<p style="margin: 0">To submit: headshot, résumé and reel link to casting@orchardhours.film by Wed, Feb 3.</p>'
rightc = '<div class="card" style="width: 470px; flex: none; padding: 16px 18px; box-sizing: border-box"><div style="display: flex; gap: 8px; align-items: center; margin-bottom: 12px"><b style="font-size: 14px; flex: 1">Breakdown</b>%s%s</div><div style="border: 1px solid #ddd6c9; background: #fbf9f5; padding: 16px 18px; font-size: 13.5px; line-height: 1.5">%s</div></div>' % (btn('Copy text', 'o'), btn('Print'), txt)
body = top('Casting', seg(CSEG, 'Breakdown'), '')
body += '<div style="display: flex; gap: 18px; align-items: flex-start">%s%s</div>' % (leftc, rightc)
out['CastBreakdown'] = (page('People', PEOPLE, 'Casting', 'Casting · Breakdown', 1340, body, 1320), 1360, 1340, '56 · Casting: Breakdown', True)

# =====================================================================  SCOUTING
SSEG = [('Sets to Find', 'ScoutSets.dc.html'), ('Tech Scouts', 'ScoutTech.dc.html'), ('Fix List', 'ScoutFix.dc.html')]
STG = ['To find', 'Scouting', 'On Hold', 'Locked']
GROUPS = ['Look &amp; story', 'Frame', 'Sound', 'Around it', 'Light &amp; weather', 'Power', 'Space &amp; holding', 'Parking &amp; load-in', 'Safety &amp; facilities', 'Paperwork']

# ---------- 57 Sets to Find
SCc = [0, 100, 120, 70, 90, 100, 150, 190]; SHh = ['Set', 'I/E · D/N', 'Scenes', 'Pages', 'Days', 'Candidates', 'Stage', 'Location']
fh = lk('Hollow Creek farmhouse', 'ScoutReport.dc.html')
g = group('Still open', '4', '', SCc, SHh, [
    [lk('<b>FARMHOUSE – KITCHEN</b>', 'ScoutCompare.dc.html'), 'INT · D, N', 'Sc 3, 4, 10', '2 5/8', 'Day 3', lk('3', 'ScoutCompare.dc.html'), lad(3, STG), fh],
    [lk('<b>FARMHOUSE – JUNE’S ROOM</b>', 'ScoutCompare.dc.html'), 'INT · N', 'Sc 6', '4/8', 'Day 4', lk('3', 'ScoutCompare.dc.html'), lad(3, STG), fh],
    [lk('<b>FARMHOUSE – PORCH</b>', 'ScoutCompare.dc.html'), 'INT · N', 'Sc 14', '1', 'Day 4', lk('2', 'ScoutCompare.dc.html'), lad(3, STG), fh],
    ['<b>TRUCK – MOVING</b>', 'INT · D', 'Sc 12', '4/8', 'Day 5', '0', lad(1, STG), '']], True)
oc = lk('Hollow Creek Orchard')
g += group('Locked', '5', '', SCc, SHh, [
    ['<b>ORCHARD – ROWS</b>', 'EXT · D', 'Sc 1, 2, 9', '2 3/8', 'Day 1', '2', lad(4, STG), oc],
    ['<b>ORCHARD – HILLTOP</b>', 'EXT · DAWN', 'Sc 13', '6/8', 'Day 1', '2', lad(4, STG), oc],
    ['<b>ORCHARD – BARN</b>', 'EXT · DUSK', 'Sc 7', '1', 'Day 2', '2', lad(4, STG), oc],
    ['<b>BARN</b>', 'INT · D', 'Sc 8', '7/8', 'Day 2', '2', lad(4, STG), oc],
    ['<b>FARM STAND</b>', 'EXT · D', 'Sc 5, 11', '1 5/8', 'Days 2, 5', '3', lad(4, STG), lk('Route 94 farm stand')]], True)
body = top('Scouting', seg(SSEG, 'Sets to Find'), '<input class="fld" aria-label="Search scouting" placeholder="Search" style="width: 180px">' + btn('Print blank', '', 'ScoutBlank.dc.html') + btn('+ Candidate', 'o'))
body += summ([('9', 'sets', 0), ('5', 'locked', 0), ('3', 'on hold', 0), ('1', 'to find', 0)]) + '<div style="display: flex; flex-direction: column; gap: 8px">%s</div>' % g
out['ScoutSets'] = (page('Locations', LOCS, 'Scouting', 'Scouting · Sets to Find', 890, body), 1360, 890, '57 · Scouting: Sets to Find', True)

# ---------- 58 Compare
def ph(t, h=132): return '<div class="ph" style="height: %dpx">%s</div>' % (h, t)
def colhead(name, stage, photos):
    return '<td>%s<div style="margin-top: 10px; display: flex; align-items: baseline; gap: 8px"><b style="%s; font-size: 22px; font-weight: 600">%s</b></div><div style="display: flex; padding-left: 1.5px; margin-top: 8px">%s</div></td>' % (ph(photos), G, name, steps(['Scouting', 'On Hold', 'Locked', 'Dropped'], stage, 'on'))
ok = sc('OK', 'g'); nc = sc('Not checked', 'w')
pb = lambda n: sc('%d problem%s' % (n, '' if n == 1 else 's'), 'r')
cmprows = [
    ('', [colhead('Hollow Creek farmhouse', 1, '14 photos'), colhead('Pine Hill house', 0, '9 photos'), colhead('Applewood guesthouse', 3, '+ Photo')]),
    ('Address', ['Hollow Creek Rd, Warwick, NY', '41 Pine Hill Rd, Chester, NY', '8 Mill St, Florida, NY']),
    ('Sets it covers', ['Kitchen · June’s Room · Porch', 'Kitchen · June’s Room · Porch', 'Kitchen · June’s Room ' + tg('NO PORCH')]),
    ('Free Days 3, 4', ['Yes', 'Yes', 'Day 3 only ' + tg('DAY 4')]),
    ('From the Crew Meet', ['1 hr 35 min', '1 hr 20 min', '1 hr 30 min']),
    ('To the Orchard', ['On the same property', '25 min', '15 min']),
    ('Scouted', ['Sat, Jan 16 · 6:30 PM<br>Arsh, Max Reyes, Priya Kaur', 'Sun, Jan 17 · 2:00 PM<br>Arsh, Max Reyes', 'Sun, Jan 17 · 4:15 PM<br>Arsh']),
    ('Owner', ['Dale H. · (845) 555-0141', 'Ruth P. · (845) 555-0166', 'Front desk · (845) 555-0120']),
]
gr = [(ok, ok, pb(1)), (ok, pb(1), ok), (pb(1), ok, pb(2)), (ok, ok, nc), (pb(1), nc, nc), (pb(1), ok, nc), (ok, pb(1), nc), (ok, ok, ok), (ok, ok, ok), (ok, nc, nc)]
for n, v in zip(GROUPS, gr): cmprows.append((n, list(v)))
cmprows.append(('', ['<div style="display: flex; gap: 8px">%s%s</div>' % (btn('Open report', '', 'ScoutReport.dc.html'), btn('Lock', 'o', 'ScoutLock.dc.html')), '<div style="display: flex; gap: 8px">%s%s</div>' % (btn('Open report'), btn('Lock', 'o')), '<div style="display: flex; gap: 8px">%s</div>' % btn('Open report')]))
t = '<div class="card ox"><table class="cmp" style="min-width: 980px">' + ''.join('<tr><th>%s</th>%s</tr>' % (l, ''.join(c if c.startswith('<td>') else '<td>%s</td>' % c for c in cs)) for l, cs in cmprows) + '</table></div>'
body = '<a href="ScoutSets.dc.html" style="font-weight: 700">‹ Sets to Find</a>'
body += top('Farmhouse', chip('INT KITCHEN · SC 3, 4, 10 · DAY 3') + chip('INT JUNE’S ROOM · SC 6 · DAY 4') + chip('INT PORCH · SC 14 · DAY 4'), btn('+ Candidate', 'o'))
body += t
out['ScoutCompare'] = (page('Locations', LOCS, 'Scouting', 'Scouting · Farmhouse', 1180, body, 1240), 1360, 1180, '58 · Scouting: a set’s candidates, side by side', True)

# ---------- 59 Scout report
def st3(v): return {'ok': ok, 'p': sc('Problem', 'r'), 'n': nc}[v]
def note(v): return '<input class="fld" aria-label="Note" value="%s" style="border-color: transparent; background: transparent; padding: 3px 0">' % v
def pho(n): return lk('%d' % n + AR) if n else '<button type="button" class="btn s" aria-label="Add a photo">+</button>'
LC = [250, 130, 0, 70]; LH = ['', 'Status', 'Note', 'Photos']
def lines(name, rows, op=False, extra=''):
    np = sum(1 for r in rows if r[1] == 'p'); nn = sum(1 for r in rows if r[1] == 'n')
    right = (tg('%d PROBLEM%s' % (np, '' if np == 1 else 'S')) if np else '') + ('<span class="cnt">%d not checked</span>' % nn if nn else '')
    tr = ''.join('<tr><td><b>%s</b></td><td>%s</td><td>%s</td><td>%s</td></tr>' % (a, st3(b), note(c), pho(d)) for a, b, c, d in rows)
    tr += '<tr><td colspan="4" style="padding: 5px 10px"><input class="fld" aria-label="Add a line" placeholder="Add a line…" style="border-color: transparent; background: transparent"></td></tr>'
    cg = ''.join('<col style="width: %dpx">' % c if c else '<col>' for c in LC)
    return '<details class="card"%s><summary style="padding: 11px 16px; display: flex; gap: 10px; align-items: baseline"><span class="car">▸</span><b style="font-size: 14px">%s</b><span class="cnt">%d</span><span style="margin-left: auto; display: flex; gap: 10px; align-items: baseline">%s</span></summary><div class="ox"><table class="bt" style="table-layout: fixed; min-width: 860px"><colgroup>%s</colgroup><thead><tr>%s</tr></thead><tbody>%s</tbody></table>%s</div></details>' % (' open' if op else '', name, len(rows), right, cg, ''.join('<th>%s</th>' % h for h in LH), tr, extra)
R = {}
R[0] = [('Matches the script', 'ok', 'Kitchen is the script’s kitchen', 4), ('What gets dressed', 'ok', 'Clear the counters, swap the curtains', 2), ('What gets hidden', 'ok', 'Microwave, smart thermostat', 1), ('Sets that double here', 'ok', 'June’s Room = back bedroom', 2)]
R[1] = [('Room for camera', 'ok', 'Kitchen 14 × 16 ft', 3), ('Widest shot', 'ok', 'From the hallway door', 1), ('Ceiling', 'ok', '8 ft, beams', 0), ('Windows &amp; mirrors', 'ok', 'Two windows over the sink', 1), ('Background we can’t control', 'ok', '', 0)]
R[2] = [('Road &amp; aircraft', 'ok', 'Quiet road, a car every few minutes', 0), ('Refrigerator &amp; heat', 'ok', 'Both shut off at the unit · tested', 0), ('Neighbors &amp; animals', 'p', 'Dog next door barks at dusk', 0), ('Echo', 'ok', 'Soft: rugs and curtains', 0), ('At the hour we shoot', 'ok', 'Scouted 6:30 PM', 0)]
R[3] = [('Neighbors told', 'ok', 'Dale will tell them', 0), ('Work nearby', 'ok', 'None', 0), ('People passing', 'ok', '', 0), ('Cell signal', 'ok', 'Two bars · wifi in the house', 0)]
R[4] = [('Sun at the hour we shoot', 'ok', 'Kitchen windows face west', 1), ('Blackout', 'p', 'Sink windows face the road: headlights at night', 2), ('Rain plan', 'ok', 'Porch is covered', 0), ('Night exterior spill', 'n', '', 0)]
R[5] = [('Breaker box', 'ok', 'Basement stairs, labeled', 1), ('Outlets tested', 'ok', '', 0), ('Shared circuits', 'p', 'Porch circuit shares with the well pump', 0), ('Outside source allowed', 'ok', 'Generator can sit behind the barn', 1)]
R[6] = [('Cast holding', 'ok', 'Front parlor', 1), ('Hair, makeup &amp; wardrobe', 'ok', 'Upstairs bedroom', 0), ('Video village', 'ok', 'Dining room', 0), ('Gear staging', 'ok', 'Mudroom', 1), ('Meal', 'ok', 'Barn, tables for 24', 0)]
R[7] = [('Vehicles', 'ok', 'Field lot by the barn', 1), ('Load-in path', 'ok', 'Side door, three steps', 1), ('Stairs &amp; doors', 'ok', '', 0), ('Transit', 'n', '', 0)]
R[8] = [('Bathrooms', 'ok', 'Two: downstairs and upstairs', 0), ('Nearest hospital', 'ok', 'St. Anthony Community Hospital, Warwick', 0), ('Exits', 'ok', 'Front, side, porch', 0), ('First aid', 'ok', 'Mudroom shelf', 0), ('Hazards', 'ok', 'Steep basement stairs', 1)]
R[9] = [('Owner signs', 'ok', 'Dale H.', 0), ('Agreement', 'ok', 'NYU Location Agreement', 0), ('Permit', 'ok', 'Town of Warwick', 0), ('Insurance certificate', 'n', '', 0), ('House rules', 'ok', 'Shoes off upstairs · quiet after 10:00 PM', 0)]
PC = [0, 150, 90, 90, 60]
circ = '<div style="padding: 4px 16px 14px"><table class="bt" style="table-layout: fixed"><colgroup>%s</colgroup><thead><tr><th>Power source</th><th>Kind</th><th>Amps</th><th>Volts</th><th></th></tr></thead><tbody>%s<tr><td colspan="5" style="padding: 5px 10px"><input class="fld" aria-label="Add a power source" placeholder="Add a power source…" style="border-color: transparent; background: transparent"></td></tr></tbody></table></div>' % (
    ''.join('<col style="width: %dpx">' % c if c else '<col>' for c in PC),
    ''.join('<tr><td><b>%s</b></td><td>%s</td><td>%s</td><td>%s</td><td style="text-align: right"><button type="button" class="btn s" aria-label="Remove">✕</button></td></tr>' % r for r in [
        ('Kitchen counter circuit', 'House circuit', '20', '120'), ('Upstairs circuit', 'House circuit', '15', '120'), ('Porch circuit', 'House circuit', '15', '120'), ('Generator behind the barn', 'External', '', '')]))
gs = ''.join(lines(GROUPS[i], R[i], i in (2, 5), circ if i == 5 else '') for i in range(10))
tot = sum(len(R[i]) for i in range(10)); npb = sum(1 for i in range(10) for r in R[i] if r[1] == 'p'); nnc = sum(1 for i in range(10) for r in R[i] if r[1] == 'n')
meta = '<div class="card" style="padding: 14px 16px; display: flex; gap: 12px; flex-wrap: wrap; align-items: flex-end">' + inp('Scouted on', 'Sat, Jan 16', w=120) + inp('At', '6:30 PM', w=90) + '<label style="flex: 1; min-width: 200px"><span class="lbl">Who came</span><input class="fld" value="Arsh · Max Reyes · Priya Kaur"></label>' + '<label style="flex: 1; min-width: 200px"><span class="lbl">Address</span><input class="fld" value="Hollow Creek Rd, Warwick, NY"></label>' + inp('Owner', 'Dale H. · (845) 555-0141', w=190) + '</div>'
body = '<a href="ScoutCompare.dc.html" style="font-weight: 700">‹ Farmhouse</a>'
body += top('Hollow Creek farmhouse', '<span style="display: flex; padding-left: 1.5px; width: 330px">%s</span>' % steps(['Scouting', 'On Hold', 'Locked', 'Dropped'], 1, 'on'), btn('Photos · 14') + btn('Print report') + btn('Lock', 'o', 'ScoutLock.dc.html'))
body += '<div style="display: flex; gap: 6px; flex-wrap: wrap">%s%s%s</div>' % (chip('INT KITCHEN · SC 3, 4, 10 · DAY 3'), chip('INT JUNE’S ROOM · SC 6 · DAY 4'), chip('INT PORCH · SC 14 · DAY 4'))
body += meta + '<div style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap">%s<span style="margin-left: auto">%s</span></div>' % (summ([(str(tot), 'lines', 0), (str(tot - npb - nnc), 'OK', 0), (str(npb), 'problems', 1), (str(nnc), 'not checked', 0)]), tog(['All', 'Problems', 'Not checked']))
body += '<div style="display: flex; flex-direction: column; gap: 8px">%s</div>' % gs
out['ScoutReport'] = (page('Locations', LOCS, 'Scouting', 'Scouting · Hollow Creek farmhouse', 1730, body), 1360, 1730, '59 · Scouting: a candidate’s scout report', True)

# ---------- 59a blank scout sheet
def blk(i):
    ls = ''.join('<div style="display: flex; gap: 6px; align-items: flex-end; height: 19px"><span class="bx"></span><span class="bx"></span><span style="white-space: nowrap">%s</span><span style="flex: 1; border-bottom: 1px solid #111"></span></div>' % r[0] for r in R[i])
    return '<div style="break-inside: avoid; margin-bottom: 10px"><div style="background: var(--th, #bd5103); color: #fff; border: 1px solid #1a1a1a; font-weight: 900; padding: 3px 6px; display: flex"><span>%s</span><span style="margin-left: auto; font-size: 8.5px; letter-spacing: .04em">OK · PROBLEM</span></div>%s<div style="height: 19px; border-bottom: 1px solid #111"></div></div>' % (GROUPS[i].upper(), ls)
fl = lambda l, w: '<span style="display: flex; gap: 6px; align-items: flex-end; flex: %s"><b>%s</b><span style="flex: 1; border-bottom: 1px solid #111; height: 16px"></span></span>' % (w, l)
body = '''<div style="display: flex; align-items: flex-end; gap: 16px; border-bottom: 2px solid var(--th, #111); padding-bottom: 8px"><div><div style="%s; font-size: 26px; font-weight: 600; line-height: 1.1; color: var(--th, #111)">Orchard Hours</div><div style="font-weight: 900; font-size: 13px; letter-spacing: .05em; text-transform: uppercase; margin-top: 3px">Location Scout</div></div><div style="margin-left: auto; text-align: right; font-size: 11.5px; line-height: 1.5"><b>Farmhouse</b><br>INT KITCHEN · Sc 3, 4, 10 · Day 3 (D, N)<br>INT JUNE’S ROOM · Sc 6 · Day 4 (N) · INT PORCH · Sc 14 · Day 4 (N)</div></div>
<div style="display: flex; gap: 14px">%s%s</div><div style="display: flex; gap: 14px">%s%s%s</div><div style="display: flex; gap: 14px">%s%s</div>
<div style="columns: 2; column-gap: 18px; margin-top: 4px">%s<div style="break-inside: avoid"><div style="background: var(--th, #bd5103); color: #fff; border: 1px solid #1a1a1a; font-weight: 900; padding: 3px 6px">POWER SOURCES · WHERE · AMPS</div>%s</div></div>''' % (
    G, fl('Location', 2), fl('Address', 3), fl('Date', 1), fl('Time', 1), fl('Who came', 2), fl('Owner / contact', 2), fl('Phone', 1),
    ''.join(blk(i) for i in range(10)), '<div style="height: 19px; border-bottom: 1px solid #111"></div>' * 4)
out['ScoutBlank'] = (paper('Location Scout · blank', body, 'ORCHARD HOURS · Location Scout · Farmhouse'), 816, 1056, '59a · Blank scout sheet (portrait)', False)

# ---------- 60 Tech Scouts
def tcard(loc, when, n, on=False):
    return '<a href="#" class="rc%s"><b style="font-size: 14px">%s</b><span style="display: block; margin-top: 4px">%s</span><span style="display: block; margin-top: 6px; font-weight: 700">%s</span></a>' % (' on' if on else '', loc, when, n)
left = '<div style="width: 250px; flex: none; display: flex; flex-direction: column; gap: 8px">' + tcard('Hollow Creek Orchard', 'Sat, Feb 6 · 7:00 AM', '9 notes · 3 fixes', True) + tcard('Route 94 farm stand', 'Sat, Feb 6 · 11:30 AM', '4 notes · 1 fix') + tcard('Hollow Creek farmhouse', 'Sat, Feb 20 · 5:30 PM', 'Planned') + btn('+ Tech scout') + '</div>'
who = ''.join('<label style="display: inline-flex; gap: 6px; align-items: center; margin: 0 14px 6px 0"><input type="checkbox" class="ck"%s> %s</label>' % (' checked' if c else '', n) for n, c in [('Max Reyes · Director', 1), ('Arsh · Producer', 1), ('Leo Marsh · 1st AD', 1), ('Priya Kaur · DP', 1), ('Jo Kim · Gaffer', 1), ('Sal Romero · Key Grip', 1), ('Omar Haddad · Sound Mixer', 0), ('Ada Quinn · Production Designer', 1)])
setup = '<div class="card" style="padding: 14px 16px; display: flex; flex-direction: column; gap: 12px"><div style="display: flex; gap: 12px; flex-wrap: wrap; align-items: flex-end">' + sel('Location', 'Hollow Creek Orchard', w=220) + inp('Date', 'Sat, Feb 6', w=120) + inp('Start', '7:00 AM', w=90) + '<span style="margin-left: auto; display: flex; gap: 8px">%s%s</span></div><div><span class="lbl" style="display: block; margin-bottom: 6px">Who came</span>%s<button type="button" class="btn s">+ Person</button></div></div>' % (btn('Scout report'), btn('Print notes'), who)
NC = [0, 120, 150, 70]; NH = ['Note', 'Set', 'Fix', 'Photos']
fx = lambda o: '<label style="display: inline-flex; gap: 6px; align-items: center"><input type="checkbox" class="ck"%s> %s</label>' % ((' checked', o) if o else ('', ''))
def dept(n, rows, op=True):
    nf = sum(1 for r in rows if r[2])
    return group(n, str(len(rows)), tg('%d FIX%s' % (nf, '' if nf == 1 else 'ES'), True) if nf else '', NC, NH, [[note(a), b, fx(c), pho(d)] for a, b, c, d in rows], op, 'Add a note', 760)
dp = dept('Camera', [('Dawn on the hilltop: sun clears the ridge at 6:52 AM, be built by 6:15 AM', 'HILLTOP', '', 2), ('Rows run north–south: shoot Sc 1 looking south before noon', 'ROWS', '', 1), ('Dolly track won’t hold on the slope by row 9: bring wedges or go handheld', 'ROWS', 'Sal Romero', 1)])
dp += dept('Electric', [('Barn has one 20 A circuit: carry the generator for Sc 8', 'BARN', 'Jo Kim', 0), ('Dusk argument: bounce only, no units outside', 'BARN (EXT)', '', 0)])
dp += dept('Sound', [('Route 94 is audible from the lower rows: stay above row 6', 'ROWS', '', 0)])
dp += dept('Art', [('Barn door sticks: Dale to fix before Day 2', 'BARN', 'Ada Quinn', 1), ('Cider press needs cleaning, not restoring', 'BARN', '', 2)], False)
dp += dept('Production', [('Company move to the farm stand: 12 min by van, field gate must be open', 'ALL', '', 0)], False)
body = top('Scouting', seg(SSEG, 'Tech Scouts'), '')
body += '<div style="display: flex; gap: 18px; align-items: flex-start">%s<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px">%s%s</div></div>' % (left, setup, dp)
out['ScoutTech'] = (page('Locations', LOCS, 'Scouting', 'Scouting · Tech Scouts', 1140, body, 1320), 1360, 1140, '60 · Scouting: Tech Scouts (the Orchard open)', True)

# ---------- 60a Fix List
FC = [44, 0, 180, 190, 150, 100]; FH = ['', 'Fix', 'Location', 'From', 'Owner', 'By']
ck = lambda c=False: '<input type="checkbox" class="ck" aria-label="Done"%s>' % (' checked' if c else '')
ow = lambda v: '<select class="fld" aria-label="Owner" style="padding: 3px 6px"><option>%s</option></select>' % v
by = lambda v, t='': '<input class="fld" aria-label="By" value="%s" style="padding: 3px 6px">' % v
g = group('To do', '3', '', FC, FH, [
    [ck(), '<b>Barn has one 20 A circuit: carry the generator for Sc 8</b>', 'Hollow Creek Orchard', 'Tech scout · Electric', ow('Jo Kim'), by('Day 2')],
    [ck(), '<b>Barn door sticks: Dale to fix before Day 2</b>', 'Hollow Creek Orchard', 'Tech scout · Art', ow('Ada Quinn'), by('Mar 5')],
    [ck(), '<b>Dolly track won’t hold on the slope by row 9</b>', 'Hollow Creek Orchard', 'Tech scout · Camera', ow('Sal Romero'), by('Day 1')]], True, 'Add a fix')
g += group('Done', '2', '', FC, FH, [
    [ck(True), 'Stand owner’s sign stays up: permission in Clearances', 'Route 94 farm stand', 'Tech scout · Art', ow('Arsh'), by('Feb 8')],
    [ck(True), 'Field gate key for the company move', 'Hollow Creek Orchard', 'Tech scout · Production', ow('Leo Marsh'), by('Feb 9')]], True)
body = top('Scouting', seg(SSEG, 'Fix List'), btn('Print'))
body += summ([('5', 'fixes', 0), ('3', 'to do', 0), ('2', 'done', 0)]) + '<div style="display: flex; flex-direction: column; gap: 8px">%s</div>' % g
out['ScoutFix'] = (page('Locations', LOCS, 'Scouting', 'Scouting · Fix List', 720, body), 1360, 720, '60a · Scouting: Fix List', True)

# ---------- 61 Lock
cl = lambda l, v: '<label style="display: flex; gap: 10px; align-items: baseline; padding: 7px 0; border-bottom: 1px solid #ece4d6"><input type="checkbox" class="ck" checked style="align-self: center"><b style="width: 136px; flex: none">%s</b><span>%s</span></label>' % (l, v)
sec = lambda t, r='': '<div style="display: flex; align-items: baseline; gap: 8px; margin-top: 6px"><span class="lbl">%s</span><span style="margin-left: auto">%s</span></div>' % (t, r)
other = lambda n: '<div style="display: flex; gap: 10px; align-items: center; padding: 6px 0"><b style="flex: 1">%s</b>%s</div>' % (n, tog(['On Hold', 'Dropped'], 1, True))
lockb = '''<div style="width: 560px; height: 690px; box-sizing: border-box; padding: 24px; background: #fff; border: 1.5px solid #111; font-family: Lato, sans-serif; color: #111; font-size: 13.5px; display: flex; flex-direction: column; gap: 8px">
<div style="display: flex; align-items: center; gap: 8px"><h1 style="%s; font-size: 28px; margin: 0; flex: 1">Lock Hollow Creek farmhouse</h1><button type="button" class="btn" aria-label="Close">✕</button></div>
%s<div style="display: flex; gap: 6px; flex-wrap: wrap">%s</div>
%s<div>%s</div>
%s<div>%s</div>
%s<div>%s</div>
<div style="display: flex; gap: 8px; margin-top: auto; border-top: 1px solid #ddd6c9; padding-top: 14px"><span style="align-self: center">%s</span><button type="button" class="btn" style="margin-left: auto">Cancel</button><button type="button" class="btn o">Lock</button></div>
</div>''' % (G, sec('Sets'), ''.join('<label class="chip" style="padding: 4px 9px; font-size: 12px; display: inline-flex; gap: 6px; align-items: center"><input type="checkbox" class="ck" checked> %s</label>' % s for s in ['KITCHEN', 'JUNE’S ROOM', 'PORCH']),
    sec('To Shooting Locations'), cl('Address', 'Hollow Creek Rd, Warwick, NY') + cl('Owner / contact', 'Dale H. · (845) 555-0141') + cl('Holding', 'Front parlor') + cl('Bathroom', 'Downstairs and upstairs') + cl('Nearest hospital', 'St. Anthony Community Hospital, Warwick') + cl('Parking / Transit', 'Field lot by the barn') + cl('Internal notes', 'Shoes off upstairs · quiet after 10:00 PM · dog next door barks at dusk'),
    sec('To the Lighting Plan', lk('Sequencer')), cl('Power sources', 'Kitchen counter 20 A · Upstairs 15 A · Porch 15 A · Generator (external)'),
    sec('Other candidates'), other('Pine Hill house'), tg('3 PROBLEMS GO TO THE FIX LIST', True))
out['ScoutLock'] = (HEAD('Lock a location') + lockb + FOOT(560, 690), 560, 690, '61 · Locking a location', True)

os.makedirs(OUT, exist_ok=True)
for k, v in out.items():
    open(os.path.join(OUT, k + '.dc.html'), 'w').write(v[0])
import json
json.dump({k + '.dc.html': {'w': v[1], 'h': v[2], 'title': v[3], 'page': v[4]} for k, v in out.items()}, open(os.path.join(OUT, '..', 'cast_scout_boards.json'), 'w'), indent=1)
print(len(out), 'files')
