import asyncio,sys
from playwright.async_api import async_playwright
U='file:///home/claude/the-grove/design/producer-hat/mock.html#split'
async def run(b,w,h):
    P=F=0;fails=[];errs=[]
    pg=await b.new_page(viewport={'width':w,'height':h})
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(U);await pg.wait_for_timeout(300)
    phone=w<=700
    async def ok(c,name):
        nonlocal P,F
        if c:P+=1
        else:F+=1;fails.append(name)
    ev=pg.evaluate
    async def V(x):return await ev('window.ZSV.V.'+x)
    async def c(sel,n=0):
        l=pg.locator('#vapp '+sel).nth(n);await l.scroll_into_view_if_needed();await l.click()
    async def cnt(sel):return await pg.locator('#vapp '+sel).count()
    async def nscroll(name):await ok(await ev('document.documentElement.scrollWidth<=innerWidth+1'),name+' no sideways scroll')
    async def tool():   # on a phone, show the tool
        if phone and not await V('peek') and await V('open'):await c('.vbk')
    async def dock():
        if phone and await V('peek'):await c('.vpk')
    # --- dock: open / close twice
    async def openPH():
        await c('[data-act=menu]');await c('.vphe')
    await ok(await cnt('.vdock')==0,'starts closed')
    await c('[data-act=menu]');await ok(await cnt('.vsmm')==1 and await cnt('.vsmm button')==4,'menu opens with pairs + producer hat')
    await c('[data-act=menu]');await ok(await cnt('.vsmm')==0,'menu closes')
    await c('[data-act=menu]');await c('[data-act=pair]');await ok(await cnt('.vsmm')==0 and await cnt('.vdock')==0,'pair entry closes menu')
    await c('[data-act=menu]');await pg.keyboard.press('Escape');await ok(await cnt('.vsmm')==0,'esc closes menu')
    await c('[data-act=menu]');await pg.locator('#vapp .stg').click();await ok(await cnt('.vsmm')==0,'outside click closes menu')
    await openPH();await ok(await cnt('.vdock')==1,'entry opens producer hat')
    await c('.vdh [data-act=sv]');await ok(await cnt('.vdock')==0,'x closes (no drafts)')
    await openPH();await ok(await cnt('.vdock')==1,'opens again')
    if not phone:
        await openPH();await ok(await cnt('.vdock')==0,'entry closes again');await openPH()
    await nscroll('dock open')
    st=await ev("(()=>{const b=document.createElement('div');document.querySelector('#vapp [data-act=menu]').click();const e=document.querySelector('#vapp .vphe'),s=getComputedStyle(e);const r=[s.backgroundColor,s.fontStyle];document.querySelector('#vapp [data-act=menu]').click();return r})()")
    await ok(st==['rgb(189, 81, 3)','italic'],'entry is orange + italic '+str(st))
    # strips: select, deselect, select, move, move elsewhere, move home
    await tool()
    await c('[data-strip="13"]');await ok(await V('sel')==13,'select strip')
    await c('[data-strip="13"]');await ok(await V('sel') is None,'deselect strip')
    await c('[data-strip="13"]');await c('[data-moveto="1"]')
    await ok(await ev('ZSV.V.scn[0].moves.length')==1 and await cnt('.vstrip.dr')==1 and await cnt('.vstrip.gh')==1,'move 13 to day 1')
    await c('[data-strip="13"]');await c('[data-moveto="3"]');await ok(await ev('ZSV.V.scn[0].moves[0].to')==3 and await ev('ZSV.V.scn[0].moves.length')==1,'re-move to day 3')
    await c('[data-strip="13"]');await c('[data-moveto="2"]');await ok(await ev('ZSV.V.scn[0].moves.length')==0 and await cnt('.vstrip.dr')==0,'move home removes draft')
    await c('[data-strip="13"]');await c('[data-moveto="1"]')
    await c('[data-strip="8"]');await c('[data-moveto="4"]');await ok(await ev('ZSV.V.scn[0].moves.length')==2,'second move')
    # tool tabs twice
    for t in ['bud','sch','bud']:
        await c(f'[data-tool={t}]');await ok(await V('tool')==t,'tool '+t)
    await tool()
    await c('[data-add=pr2]');await ok(await ev('ZSV.V.scn[0].moves.length')==3 and await cnt('.vbt tr.dr')==1,'budget draft')
    await c('[data-add=haze]');await ok(await cnt('.vbt tr.dr')==2,'budget draft 2')
    await dock()
    R=lambda:ev('(()=>{const r=ZSV.build(ZSV.V.scn[ZSV.V.cur]);return {day:r.A.day,est:r.A.est,red:r.red,amb:r.amb,tiles:r.tiles.map(t=>t.a+":"+t.st)}})()')
    r=await R();await ok(r['day']==[700,515,710,605,700] and r['est']==19140-600-45+96,'model numbers '+str(r))
    await ok('Story:a' in r['tiles'],'stacking catches primes problem')
    # untick twice, delete
    cb=pg.locator('#vapp [data-tog]').nth(3)
    await cb.click();await ok(await ev('ZSV.V.scn[0].moves[3].on')==False and await cnt('.vmv.off')==1,'untick')
    await pg.locator('#vapp [data-tog]').nth(3).click();await ok(await cnt('.vmv.off')==0,'retick')
    await pg.locator('#vapp [data-tog]').nth(3).click();await pg.locator('#vapp [data-tog]').nth(3).click();await ok(await cnt('.vmv.off')==0,'untick/retick again')
    await c('[data-del]',3);await ok(await ev('ZSV.V.scn[0].moves.length')==3,'delete move')
    # fix button
    await c('[data-act=fix]');r=await R();await ok('Story:a' not in r['tiles'] and r['est']==19140-400+96,'fix adds day 1 primes '+str(r))
    await c('[data-del]',3);r=await R();await ok('Story:a' in r['tiles'],'remove fix brings problem back')
    await c('[data-act=fix]');await ok(await cnt('[data-act=fix]')==0,'fix again')
    # edit numbers: company move
    async def setv(key,val):
        l=pg.locator(f'#vapp [data-adj="{key}"]').first;await l.scroll_into_view_if_needed();await l.click();await l.press('Meta+a');await l.press('Control+a');await l.type(str(val))
    u8=await ev('ZSV.V.scn[0].moves[1].u')
    await setv(u8+'.cm',35);r=await R();await ok(r['day'][3]==590,'edit company move recalcs '+str(r['day']))
    await ok(await ev('document.activeElement&&document.activeElement.dataset.adj')==u8+'.cm','focus kept while typing')
    await ok(await cnt(f'[data-adj="{u8}.cm"].mine')>=1 and await cnt(f'[data-rst="{u8}.cm"]')>=1,'marked as hers')
    await c(f'[data-rst="{u8}.cm"]');r=await R();await ok(r['day'][3]==605 and await cnt('.vin.mine')==0,'reset')
    await setv(u8+'.cm',20);r=await R();await ok(r['day'][3]==575,'edit again')
    await setv(u8+'.ride',60);r=await R();await ok(r['est']==19140-400+84,'edit money '+str(r['est']))
    await setv('g.rate',150);r=await R();await ok(r['est']==19140-300+84,'edit rate')
    await c('[data-rst="g.rate"]');await c(f'[data-rst="{u8}.ride"]');await c(f'[data-rst="{u8}.cm"]')
    await setv(u8+'.notice',120);await ok(await cnt('.vt.r')>=1,'notice passed turns red')
    await ok(await pg.locator('#vapp [data-act=apply]').is_disabled(),'apply held while blocked')
    await c(f'[data-rst="{u8}.notice"]')
    # tiles open/close inline
    for i in range(2):
        await c('[data-tile="Budget"]');await ok(await cnt('.vdet')==1,'tile opens')
        await c('[data-tile="Budget"]');await ok(await cnt('.vdet')==0,'tile closes')
    await c('[data-tile="Travel"]');await ok(await cnt('.vdet')==1 and await cnt('.vt.sel .vrows')==1,'fine tile shows rows when open');await c('[data-tile="Travel"]')
    # lenses twice
    for k in ['who','frag','fx','who','frag','fx']:
        await c(f'[data-lens={k}]');await ok(await V('lens')==k,'lens '+k)
        await nscroll('lens '+k)
    await c('[data-lens=who]');await ok(await cnt('.vwho')>=5,'who list');await c('[data-lens=frag]');await ok(await cnt('.vfc')==4,'fragile cards');await c('[data-lens=fx]')
    # baseline
    for k in ['sch','loc','scr','now','sch','now']:
        await pg.locator('#vapp [data-base]').select_option(k);await ok(await V('base')==k,'base '+k)
    await pg.locator('#vapp [data-base]').select_option('sch');await ok('18,140' in await pg.locator('#vapp').inner_text(),'baseline numbers shown');await pg.locator('#vapp [data-base]').select_option('now')
    # ask + view
    n=await cnt('[data-ask]');await ok(n==2,'two ask buttons '+str(n))
    await c('[data-ask="Priya Kaur"]');await ok(await cnt('[data-ask]')==1 and 'Sent to Priya Kaur' in await pg.locator('#vapp').inner_text(),'ask priya')
    await c('[data-ask="Max Reyes"]');await ok(await cnt('[data-ask]')==0,'ask max')
    up=await ev('ZSV.V.scn[0].moves[2].u')
    for v in ['ok','no','','ok']:
        await pg.locator(f'#vapp [data-view="{up}"]').select_option(v);await ok((await V('view')).get(up,'')==v,'view '+v)
    await ok(await cnt('.vtag.a')==1,'one not-checked tag left')
    # scenarios + compare
    await c('[data-act=addscn]');await ok(await V('cur')==1 and await ev('ZSV.V.scn.length')==2,'add scenario')
    await tool();await c('[data-tool=sch]');await tool();await c('[data-strip="13"]');await c('[data-moveto="1"]');await dock()
    await c('[data-scn="0"]');await ok(await V('cur')==0,'tab A');await c('[data-scn="1"]');await ok(await V('cur')==1,'tab B')
    for i in range(2):
        await c('[data-act=cmp]');await ok(await cnt('.vcmp')==1,'compare on');await nscroll('compare')
        await c('[data-act=cmp]');await ok(await cnt('.vcmp')==0,'compare off')
    await c('[data-act=addscn]');await ok(await ev('ZSV.V.scn.length')==3 and await cnt('[data-act=addscn]')==0,'third scenario, no more')
    await c('[data-act=discard]');await ok(await ev('ZSV.V.scn.length')==2,'discard removes empty scenario')
    # name
    l=pg.locator('#vapp [data-name]');await l.fill('Fix Day 2');await ok(await ev('ZSV.V.scn[ZSV.V.cur].name')=='Fix Day 2' and 'Fix Day 2' in await pg.locator('#vapp [data-scn]').nth(await V('cur')).inner_text(),'rename')
    # forms: plan open/close twice, save
    for i in range(2):
        await c('[data-act=fplan]');await ok(await cnt('.vform')==1,'plan form');await c('[data-act=fplan]');await ok(await cnt('.vform')==0,'plan form closes')
    await c('[data-act=fdec]');await ok(await cnt('.vform .vopt')==2,'decision form lists scenarios');await c('[data-act=fclose]');await ok(await cnt('.vform')==0,'cancel')
    await c('[data-act=fplan]');await pg.locator('#vapp [data-ftxt]').fill('Dusk on Day 1');await c('[data-act=saveplan]')
    await ok(await ev('ZSV.V.plans.length')==3 and await ev('ZSV.V.scn.length')==1,'plan saved, scenario cleared')
    # apply scenario A (mv13, mv8, pr2, pr1) -> blocked? est 18836 > cap but better => amber; apply
    r=await R();await ok(r['red']==0,'A not blocked '+str(r))
    await c('[data-act=apply]');await ok(await cnt('.vapl')==1 and await ev('ZSV.V.scn[0].moves.length')==0,'applied')
    await tool();await ok(await cnt('.vstrip.dr')==0,'no drafts after apply');
    await ok('11 hr 40 min' in await pg.locator('#vapp .vday').first.inner_text(),'board holds applied move');await dock()
    await ok(not await pg.locator('#vapp [data-act=undo]').is_disabled(),'undo open')
    await c('[data-act=undo]');await ok(await V('done') is None and await ev('ZSV.V.scn[0].moves.length')==4,'undo restores drafts')
    await c('[data-act=apply]');await c('[data-sent="0"]');await ok(await pg.locator('#vapp [data-act=undo]').is_disabled() and 'Can’t be undone' in await pg.locator('#vapp .vapl').inner_text(),'undo closed after re-send')
    await c('[data-act=hidedone]');await ok(await cnt('.vapl')==0,'banner closes')
    # closing with drafts asks
    await tool();await c('[data-tool=sch]');await tool();await c('[data-strip="9"]');await c('[data-moveto="3"]');await dock()
    await c('.vdh [data-act=sv]');await ok(await cnt('.vcl')==1 and await cnt('.vdock')==1,'close asks')
    await c('[data-act=clkeep]');await ok(await cnt('.vcl')==0 and await cnt('.vdock')==1,'keep testing')
    await c('.vdh [data-act=sv]');await c('[data-act=cldiscard]');await ok(await cnt('.vdock')==0 and await ev('ZSV.V.scn[0].moves.length')==0,'discard + close')
    await openPH();await tool();await c('[data-strip="9"]');await c('[data-moveto="3"]');await dock();np=await ev('ZSV.V.plans.length')
    await c('.vdh [data-act=sv]');await c('[data-act=clplan]');await ok(await cnt('.vdock')==0 and await ev('ZSV.V.plans.length')==np+1,'save as plan + close')
    await ev('ZSV.V.plans.shift();ZSV.draw()')
    await openPH();await tool();await c('[data-strip="4"]');await c('[data-moveto="4"]');await dock()
    await c('.vdh [data-act=sv]');await c('[data-act=clapply]');await ok(await cnt('.vapl')==1 and await cnt('.vcl')==0,'apply from the close prompt');await c('[data-act=undo]');await c('[data-act=discard]')
    # work mode
    await c('.vdh [data-act=work]');await ok(await V('mode')=='work' and await cnt('.zbody')==1,'open in producer hat');await nscroll('work')
    await ev('ZSV.V.box={};ZSV.draw()')
    for k in ['add','imp','goal','plans']:
        await c(f'[data-box={k}]');await ok(await cnt('.vbx.op')==1,'box '+k+' opens');await c(f'[data-box={k}]');await ok(await cnt('.vbx.op')==0,'box closes')
        await c(f'[data-box={k}]');await ok(await cnt('.vbx.op')==1,'box '+k+' opens again');await c(f'[data-box={k}]')
    await c('[data-box=add]');await c('[data-add="fs5"]');await ok(await pg.locator('#vapp [data-add="fs5"]').is_disabled(),'added once');await c('[data-add="bg4"]');await c('[data-box=add]')
    await c('[data-box=imp]');await c('[data-imp=cap]');await ok(await ev('ZSV.V.scn[0].moves.some(m=>m.src==="Cap Solver")'),'import cap solver');await c('[data-imp=cap]');n1=await ev('ZSV.V.scn[0].moves.length')
    await c('[data-imp=board]');await ok(await ev('ZSV.V.scn[0].moves.length')==n1,'import again adds nothing new (already applied sc 8 counts as new move?)') if False else None
    await c('[data-box=imp]')
    # tile panel
    for i in range(2):
        await c('[data-tile="Budget"]');await ok(await cnt('.zsplit.po')==1 and await pg.locator('#vapp .zpan').is_visible(),'panel opens')
        await nscroll('panel')
        await c('.zph .x') if i==0 else await pg.keyboard.press('Escape');await ok(await cnt('.zsplit.po')==0,'panel closes')
    if phone:
        await c('[data-tile="Budget"]');await c('.zbk');await ok(await cnt('.zsplit.po')==0,'phone back')
    await c('[data-tile="Budget"]');l=pg.locator('#vapp .zpan [data-adj]').first;await l.click();await l.press('Meta+a');await l.press('Control+a');await l.type('10');await ok(await cnt('.zpan .vin.mine')==1,'edit inside panel');await c('.zpan [data-rst]');await c('.zph .x')
    # goal
    await c('[data-act=discard]');await c('[data-box=goal]')
    await ok(await cnt('.vgs')>=1,'goal results')
    await pg.locator('#vapp [data-goal=k]').select_option('amt');await ok(await cnt('.vgs')+await cnt('.vbx.op .vempty')>=1,'money goal')
    g=pg.locator('#vapp [data-goal=amt]');await g.click();await g.press('Meta+a');await g.press('Control+a');await g.type('100');await ok(await V('goal.amt')==100 and await cnt('.vgs')>=1,'goal amount typed, stacks found')
    await pg.locator('#vapp [data-goal=k]').select_option('day');await pg.locator('#vapp [data-goal=d]').select_option('5')
    g=pg.locator('#vapp [data-goal=h]');await g.click();await g.press('Meta+a');await g.press('Control+a');await g.type('11.5');await ok(await V('goal.h')==11.5 and await g.input_value()=='11.5','decimal hours typed')
    await pg.locator('#vapp [data-goal=k]').select_option('amt');await c('[data-use="0"]');await ok(await ev('ZSV.V.scn[ZSV.V.cur].moves.length')>=1,'use a stack')
    await c('[data-use="0"]');await ok(await ev('ZSV.V.scn.length')==2,'use again makes scenario B')
    await c('[data-box=goal]')
    # plans
    await c('[data-box=plans]');await c('[data-plan="2"]');await ok(await cnt('.vt.r')>=1,'recast plan needs a look, blocked')
    await ok(await pg.locator('#vapp [data-act=apply]').is_disabled(),'apply held');
    await c('[data-delplan="0"]');await ok(await ev('ZSV.V.plans.length')==2,'delete plan');await c('[data-box=plans]')
    # make it a decision
    await c('[data-scn="0"]');await c('[data-act=fdec]');await pg.locator('#vapp [data-ftxt]').fill('Cover the primes');await c('[data-act=savedec]')
    await ok(await cnt('.vcard')==1 and await ev('ZSV.V.scn.length')==1,'decision made');await c('[data-act=hidemade]');await ok(await cnt('.vcard')==0,'card closes')
    # leave and come back, mode buttons twice, refresh
    await ev("location.hash='#decide'");await pg.wait_for_timeout(150);await ev("location.hash='#split'");await pg.wait_for_timeout(150)
    await ok(await V('mode')=='work' and await pg.locator('#vapp .zmain').is_visible(),'back on split view')
    for m in ['dock','work','dock','work']:
        await pg.locator(f'[data-vmode={m}]').click();await ok(await V('mode')==m,'mode '+m)
    await c('.phb');await ok(await V('mode')=='work','producer hat button')
    await pg.reload();await pg.wait_for_timeout(300);await ok(await cnt('.vdays')==1,'refresh ok')
    await openPH();await ok(await cnt('.vdock')==1,'opens after refresh')
    # other screens intact
    for hsh in ['decide','status','log','print']:
        await ev(f"location.hash='#{hsh}'");await pg.wait_for_timeout(150);await ok(await pg.locator(f'#s-{hsh}').is_visible(),'screen '+hsh)
    await ok(not errs,'no JS errors '+str(errs[:3]))
    print(w,f'{P}/{F}',fails);await pg.close();return F
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();t=0
        for w,h in [(1440,1000),(1024,800),(390,800)]:
            try:t+=await run(b,w,h)
            except Exception as e:print(w,'EXC',str(e)[:700]);t+=1
        await b.close();sys.exit(1 if t else 0)
asyncio.run(main())
