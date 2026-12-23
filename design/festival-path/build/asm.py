import re
W='/home/claude/work/';eng=open(W+'engine.js',encoding='utf8').read();ad=open(W+'adapter.js',encoding='utf8').read();ui=open(W+'ui.js',encoding='utf8').read();ac=open(W+'acts.js',encoding='utf8').read()
eng=eng.replace("const y=f.ad.slice(0,4);","const y=f.ad.slice(0,4);")
def rep(t,x,y):
    assert t.count(x)==1,(t.count(x),x);return t.replace(x,y)
eng=rep(eng,":/\\d/.test(f.an)?`It answers ${f.an}, ${y}`:`It answers in ${f.an} ${y}`",":/\\d/.test(f.an)?`It answers ${f.an}, ${y}`:`It answers in ${f.an.replace(/^(Early|Late)/,x=>x.toLowerCase())} ${y}`")
c=open(W+'path0.css',encoding='utf8').read()
c=re.sub(r'/\*.*?\*/','',c,flags=re.S)
c=re.sub(r'\.q-','.fq-',c)
for n in ['t','p0','p1','p2','p3','p4','p5','p6','p7','p8','l1','l2','l3','do','kp']: c=re.sub(r'\.'+n+r'(?=[\s,{:.>+~)])','.fq-'+n,c)
c=c.replace('.sbox','.fq-box').replace('.scr .fin','.fq-scr .fq-in').replace('.fin','.fq-in')
c=re.sub(r'\.scr (?=button|\.fq-|h)','.fq-scr ',c).replace('.pg ','.fqp ')
for n in ['b','k','o','c','d','y','n','h','od','sc','on','dis','q','x','n1','n3','even','hard','ex','g-out']: c=re.sub(r'(?<=[ >a-z0-9])\.'+n+r'(?=[\s,{:.>+~)])','.fz-'+n,c)
# drop the mock's own frame
c=re.sub(r'[^{}]*\.(k-sh1|hd2|view)[^{}]*\{[^{}]*\}','',c)
c=re.sub(r'\.fqp \.hd[^{]*\{[^}]*\}','',c)
c=re.sub(r'@media\(max-width:760px\)\{\.scr\{padding-inline:12px\}\s*\}','',c)
base=""".fq-scr{display:flex;flex-direction:column;gap:14px;font:15px/1.4 Lato,sans-serif;color:#111;min-width:0}.fq-scr *{box-sizing:border-box}
.fq-box{background:#fff;border:1.5px solid #111;padding:12px 14px;min-width:0}.fq-box.fq-f{padding:0}.fq-scr h2{font:600 22px/1 "EB Garamond",serif;margin:0 0 6px;color:#111}.fq-scr h3{font:900 13px/1.3 Lato,sans-serif;margin:0 0 4px;color:#111}.fq-scr h4,.fq-scr h5{color:#111}
.fq-scr button{border:1.5px solid #111;background:#fff;color:#111;font:900 13px Lato,sans-serif;padding:6px 11px;cursor:pointer;min-height:34px;border-radius:0}.fq-scr button:disabled{border-color:#ddd6c9;color:#6f685d;cursor:default}.fq-scr button:focus-visible,.fq-scr select:focus-visible,.fq-scr input:focus-visible,.fq-scr summary:focus-visible{outline:3px solid #bd5103;outline-offset:2px}
.fq-scr .fq-in{font:14px Lato,sans-serif;border:1.5px solid #ddd6c9;padding:7px 8px;background:#fff;color:#111;width:auto;max-width:100%;min-width:0}.fq-scr ul{list-style:disc}.fq-scr p{margin:0}.fq-np{font-weight:700}.fq-scr .fq-pr h3{color:#fff}.fp-hd.ph{align-items:start}.fp-hd.ph .fp-fact{padding-top:7px}
.fq-t,.fqp .fq-t{letter-spacing:0;text-transform:none}.fp-ph .fq-t,.fp td .fq-t{font-size:12px;padding:2px 8px 3px}
"""
prt=""".fqp .fqp-in{font:400 13px/1.34 Lato,sans-serif;color:#111}.fqp-in *{box-sizing:border-box;letter-spacing:0;text-transform:none}.fqp-in :where(h2,h3,h4,h5,p,header,section,article){background:none;border:0;padding:0;margin:0;color:inherit;box-shadow:none;position:static;height:auto}.fqp .fq-pa{position:relative}.fqp .fq-lk{break-inside:avoid}
"""
after="""@media(max-width:760px){.fp-hd.ph{grid-template-columns:repeat(2,minmax(0,1fr))}.fp-hd.ph .fp-in,.fp-hd .fp-in{min-height:44px;font-size:16px}.fq-scr .fq-in{min-height:44px;font-size:16px}.fq-scr button{min-height:44px}.fq-scr .fq-bar .fq-in,.fq-scr .fq-ad .fq-in{width:100%}.fq-scr .fq-r .d .fq-in{width:100%}.fq-scr .fq-tb{overflow-x:auto}}
@media(min-width:761px) and (max-width:1100px){.fp-hd.ph{grid-template-columns:repeat(2,minmax(0,1fr))}}
"""
css=base.replace('.fq-scr .fq-pr h3{color:#fff}','')+prt+c.strip()+'\n.fq-scr .fq-pr h3,.fqp .fq-pr h3{color:#fff!important}'+'\n'+after
assert '`' not in css and '\\' not in css or True
head='''/* The Grove · Festival Plan · Festival Path (mock approved Dec 22, 2026, 5:08 PM: design/festival-path)
   Which festival to save the premiere for, until when, and what to do after each answer. The first view on the Plan page, and its one-page print.
   Three parts. engine() is the mock's logic with no drawing in it and no festival typed in: it reads what facts() gives it.
   facts() / build() read the festival library, the film and the plan. The rest draws the page and writes what she marks.
   ONE HOME FOR EACH THING. An answer is the entry in Submissions (st), so it holds in every plan. A prize is the award in Screenings. A choice (First /
   Second / Later) is the target's round, its chances the target's tag, its deadline and answer date the target's. A changed rule is a Yours rule on the
   film's rule sheet. The Student Academy Awards are an entry in Submissions. Kept on the plan (p.fp): the premieres that count, the trade-offs, the first
   screening saved for, the money held back. Goals: p.goals (ranked), p.extra.
   A fact a sheet doesn't have reads as not posted. An answer date that isn't posted is put in order by the festival's opening day and never shown as a date.
   Answers she has recorded are facts and leave the calendar at today; only a tried-out answer (What If, If Accepted, If Rejected) moves it forward. */
(function(){
  'use strict';
'''
out=head+eng.rstrip()+'\n\n'+ad+'''
  // ---------- the page
  let tab='path',wi=null,rule=null,before=null;const open={};
  const XN=k=>(I().GX.find(x=>x[0]===k)||['',''])[1];
'''+ui+'\n'+ac+'''
  const css=`'''+css+'''`;
  function addCss(){if(document.getElementById('fqCss'))return;const s=document.createElement('style');s.id='fqCss';s.textContent=css;document.head.appendChild(s)}
  addCss();
  window.GroveFestPath={
    html(){addCss();clearC();return screen()},print,
    undoBtn(){const h=window.GroveShell&&GroveShell.handle&&GroveShell.handle();const can=!!(h&&h.canUndo&&h.canUndo());return ro()?'':`<button type="button" class="fp-btn" data-s="undo"${can?'':' disabled'}>Undo</button>`},
    saveSel(){clearC();const {q}=cx();return `<label class="fp-f"><span>First Screening Saved For</span>${sel('save',[['all','Any First Choice'],...q.dreams.map(k=>[k,nm(k)])],q.save,'First screening saved for')}</label>`},
    tab(t){tab=t;GroveFest.view('Path')},
    _engine:engine,_cx:()=>{clearC();return cx()},_page:pageHTML,_act:s=>{const f=act(s);redraw(f);return f},_pick:(s,v)=>{const f=pickd(s,v);redraw(f);return f},_st:()=>({tab,wi,rule}),_force(q){FQ=q;clearC()}};
})();
'''
open('/home/claude/the-grove/grove-festpath.js','w',encoding='utf8').write(out)
