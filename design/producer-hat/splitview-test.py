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
    async def txt():return await pg.locator('#vapp').inner_text()
    async def nscroll(name):await ok(await ev('document.documentElement.scrollWidth<=innerWidth+1'),name+' no sideways scroll')
    async def tool():
        if phone and not await V('peek') and (await V('open') or await V('mode')=='hat'):await c('.vbk')
    async def dock():
        if phone and await V('peek'):await c('.vpk')
    async def tab(k):
        await dock()
        if await V('cmp'):await c('[data-act=cmp]')
        await c(f'[data-tab={k}]')
    async def openS():
        await c('[data-act=menu]');await c('.vphe')
    async def mv(sc,to):
        await tool()
        if await V('tool')!='sch':
            await c('[data-tool=sch]');await tool()
        await c(f'[data-strip="{sc}"]');await c(f'[data-moveto="{to}"]');await dock()
    R=lambda:ev('(()=>{const r=ZSV.build(ZSV.V.scn[ZSV.V.cur]);return {day:r.A.day,est:r.A.est,red:r.red,amb:r.amb,tiles:r.tiles.map(t=>t.a+":"+t.st)}})()')
    async def setv(key,val):
        l=pg.locator(f'#vapp [data-adj="{key}"]').first;await l.scroll_into_view_if_needed();await l.click();await l.press('Meta+a');await l.press('Control+a');await l.type(str(val))
    # --- menu
    await ok(await cnt('.vdock')==0,'starts closed')
    await c('[data-act=menu]');await ok(await cnt('.vsmm button')==4,'menu: pairs + producer hat')
    await c('[data-act=menu]');await ok(await cnt('.vsmm')==0,'menu closes')
    await c('[data-act=menu]');await c('[data-act=pair]');await ok(await cnt('.vsmm')==0 and await cnt('.vdock')==0,'pair closes menu')
    await c('[data-act=menu]');await pg.keyboard.press('Escape');await ok(await cnt('.vsmm')==0,'esc closes menu')
    await c('[data-act=menu]');await pg.locator('#vapp .stg').click();await ok(await cnt('.vsmm')==0,'outside click closes menu')
    st=await ev("(()=>{document.querySelector('#vapp [data-act=menu]').click();const s=getComputedStyle(document.querySelector('#vapp .vphe'));const r=[s.backgroundColor,s.fontStyle];document.querySelector('#vapp [data-act=menu]').click();return r})()")
    await ok(st==['rgb(189, 81, 3)','italic'],'entry orange + italic')
    await openS();await ok(await cnt('.vdock')==1,'opens')
    await c('.vdh [data-act=sv]');await ok(await cnt('.vdock')==0,'x closes, no drafts')
    await openS();await nscroll('open')
    if not phone:
        await openS();await ok(await cnt('.vdock')==0,'entry closes');await openS()
    # --- pane tabs twice
    for k in ['mv','fin','fx','mv','fin','fx']:
        await c(f'[data-tab={k}]');await ok(await V('tab')==k,'tab '+k);await nscroll('tab '+k)
    # --- strips
    await tool()
    await c('[data-strip="13"]');await ok(await V('sel')==13,'select');await c('[data-strip="13"]');await ok(await V('sel') is None,'deselect')
    await mv(13,1);await ok(await ev('ZSV.V.scn[0].moves.length')==1,'move 13 to 1')
    await tool();await ok(await cnt('.vstrip.dr')==1 and await cnt('.vstrip.gh')==1,'hatched + ghost');await dock()
    await mv(13,3);await ok(await ev('ZSV.V.scn[0].moves[0].to')==3 and await ev('ZSV.V.scn[0].moves.length')==1,'re-move')
    await mv(13,2);await ok(await ev('ZSV.V.scn[0].moves.length')==0,'home removes draft')
    if not phone:
        await pg.locator('#vapp [data-strip="13"]').drag_to(pg.locator('#vapp [data-day="1"]'));await ok(await ev('ZSV.V.scn[0].moves.length')==1 and await ev('ZSV.V.scn[0].moves[0].to')==1,'drag 13 to day 1')
        await pg.locator('#vapp [data-strip="13"]').drag_to(pg.locator('#vapp [data-day="4"]'));await ok(await ev('ZSV.V.scn[0].moves[0].to')==4,'drag again')
        await pg.locator('#vapp [data-strip="13"]').drag_to(pg.locator('#vapp [data-day="2"]'));await ok(await ev('ZSV.V.scn[0].moves.length')==0,'drag home')
    await mv(13,1);await mv(8,4)
    for t in ['bud','sch','bud']:
        await tool();await c(f'[data-tool={t}]');await ok(await V('tool')==t,'tool '+t)
    await tool();await c('[data-add=pr2]');await ok(await cnt('.vbt tr.dr')==1,'budget draft');await c('[data-add=haze]');await ok(await cnt('.vbt tr.dr')==2,'budget draft 2')
    r=await R();await ok(r['day']==[700,515,710,605,700] and r['est']==19140-600-45+96,'model '+str(r))
    await ok('Story:a' in r['tiles'],'stacking catches primes')
    # --- Moves tab: untick twice, delete
    await tab('mv')
    await pg.locator('#vapp [data-tog]').nth(3).click();await ok(await cnt('.vmv.off')==1,'untick')
    await pg.locator('#vapp [data-tog]').nth(3).click();await ok(await cnt('.vmv.off')==0,'retick')
    await pg.locator('#vapp [data-tog]').nth(3).click();await pg.locator('#vapp [data-tog]').nth(3).click();await ok(await cnt('.vmv.off')==0,'again')
    await c('[data-del]',3);await ok(await ev('ZSV.V.scn[0].moves.length')==3,'delete')
    # --- ways to fix
    await tab('fx')
    await ok(await cnt('[data-fixes="Story"]')==1,'story has ways to fix')
    await c('[data-fixes="Story"]');await ok(await cnt('.vwy')>=1,'ways open');await c('[data-fixes="Story"]');await ok(await cnt('.vwy')==0,'ways close')
    await c('[data-fixes="Story"]');await c('.vwy [data-add="pr1"]');r=await R();await ok('Story:a' not in r['tiles'] and r['est']==19140-400+96,'fix applied '+str(r))
    await tab('mv');await c('[data-del]',3);r=await R();await ok('Story:a' in r['tiles'],'remove fix, problem back');await tab('fx')
    await c('[data-fixes="Story"]');await c('.vwy [data-add="pr1"]');await ok(await cnt('[data-fixes="Story"]')==0,'fix again')
    await c('[data-fixes="Budget"]');n=await cnt('.vwy');await ok(n>=2,'budget ways '+str(n));await c('[data-fixes="Budget"]')
    # --- edits
    u8=await ev('ZSV.V.scn[0].moves[1].u')
    await setv(u8+'.cm',35);r=await R();await ok(r['day'][3]==590,'edit company move')
    await ok(await ev('document.activeElement&&document.activeElement.dataset.adj')==u8+'.cm','focus kept')
    await ok(await cnt(f'[data-adj="{u8}.cm"].mine')==1,'marked hers')
    await c(f'[data-rst="{u8}.cm"]');r=await R();await ok(r['day'][3]==605 and await cnt('.vin.mine')==0,'reset')
    await setv(u8+'.cm',20);r=await R();await ok(r['day'][3]==575,'edit again');await c(f'[data-rst="{u8}.cm"]')
    await setv(u8+'.ride',60);r=await R();await ok(r['est']==19140-400+84,'edit money');await c(f'[data-rst="{u8}.ride"]')
    await setv('g.rate',150);r=await R();await ok(r['est']==19140-300+96,'edit rate');await c('[data-rst="g.rate"]')
    # apply rule: est 18836 < 19140 -> allowed, "left to cover"
    r=await R();await ok(r['red']==0 and 'left to cover' in await txt(),'reduces a break: not held '+str(r))
    await setv(u8+'.notice',120);await ok(await cnt('.vt.r')>=1,'notice passed blocks')
    await tab('fin');await ok(await pg.locator('#vapp [data-act=apply]').is_disabled(),'apply held');await tab('fx');await c(f'[data-rst="{u8}.notice"]')
    # tiles
    for i in range(2):
        await c('[data-tile="Budget"]');await ok(await cnt('.vdet')==1,'tile opens');await c('[data-tile="Budget"]');await ok(await cnt('.vdet')==0,'tile closes')
    await c('[data-tile="Travel"]');await ok(await cnt('.vt.sel .vrows')==1,'fine tile rows');await c('[data-tile="Travel"]')
    for k in ['who','frag','fx','who','frag','fx']:
        await c(f'[data-lens={k}]');await ok(await V('lens')==k,'lens '+k);await nscroll('lens '+k)
    await c('[data-lens=who]');await ok(await cnt('.vwho')>=5,'who');await c('[data-lens=frag]');await ok(await cnt('.vfc')==4,'fragile');await c('[data-lens=fx]')
    for k in ['sch','loc','scr','now','sch','now']:
        await pg.locator('#vapp [data-base]').select_option(k);await ok(await V('base')==k,'base '+k)
    # --- ask + view
    await tab('mv');await ok(await cnt('[data-ask]')==2,'two asks')
    await c('[data-ask="Priya Kaur"]');await ok(await cnt('[data-ask]')==1 and 'Sent to Priya Kaur' in await txt(),'ask priya')
    await c('[data-ask="Max Reyes"]');await ok(await cnt('[data-ask]')==0,'ask max')
    up=await ev('ZSV.V.scn[0].moves[2].u')
    for v in ['ok','no','','ok']:
        await pg.locator(f'#vapp [data-view="{up}"]').select_option(v);await ok((await V('view')).get(up,'')==v,'view '+v)
    await pg.locator(f'#vapp [data-view="{up}"]').select_option('no');r=await R();await ok(r['red']==0,'not OK does not hold apply');await pg.locator(f'#vapp [data-view="{up}"]').select_option('ok')
    await tab('fin');await ok((await txt()).count('Not checked')==1,'one not checked')
    # --- sc 8 alone holds apply (more over the cap)
    await c('[data-act=addscn]');await ok(await V('cur')==1,'add scenario');await mv(8,4);r=await R();await ok(r['red']==1,'more over the cap is blocked')
    await tab('fin');await ok(await pg.locator('#vapp [data-act=apply]').is_disabled(),'apply held B')
    await c('[data-scn="0"]');await ok(await V('cur')==0,'tab A');await c('[data-scn="1"]');await ok(await V('cur')==1,'tab B')
    for i in range(2):
        await c('[data-act=cmp]');await ok(await cnt('.vcmp')==1 and not await pg.locator('#vapp .vtool').is_visible(),'compare full width');await nscroll('compare')
        await c('[data-act=cmp]');await ok(await cnt('.vcmp')==0,'compare off')
    await c('[data-act=addscn]');await ok(await ev('ZSV.V.scn.length')==3 and await cnt('[data-act=addscn]')==0,'third')
    await tab('fin');await c('[data-act=discard]');await ok(await ev('ZSV.V.scn.length')==2,'discard empty');await tab('fin');await c('[data-act=discard]');await ok(await ev('ZSV.V.scn.length')==1,'discard B')
    l=pg.locator('#vapp [data-name]');await l.fill('Fix Day 2');await ok('Fix Day 2' in await pg.locator('#vapp [data-scn]').first.inner_text(),'rename')
    # --- finish
    await tab('fin')
    for i in range(2):
        await c('[data-act=fplan]');await ok(await cnt('.vform')==1,'plan form');await c('[data-act=fplan]');await ok(await cnt('.vform')==0,'closes')
    await c('[data-act=fdec]');await ok(await cnt('.vform .vopt')==1,'decision form');await c('[data-act=fclose]');await ok(await cnt('.vform')==0,'cancel')
    await c('[data-act=apply]');await ok(await cnt('.vapl')==1 and await ev('ZSV.V.scn[0].moves.length')==0,'applied')
    await tool();await ok(await cnt('.vstrip.dr')==0,'no drafts after apply');await dock()
    await c('[data-act=undo]');await ok(await V('done') is None and await ev('ZSV.V.scn[0].moves.length')==4,'undo')
    await tab('fin');await c('[data-act=apply]');await c('[data-sent="0"]');await ok(await pg.locator('#vapp [data-act=undo]').is_disabled() and 'Can’t be undone' in await txt(),'undo closed after re-send')
    await c('[data-act=hidedone]');await ok(await cnt('.vapl')==0,'strip closes')
    # --- close prompt
    await mv(9,3);await c('.vdh [data-act=sv]');await ok(await cnt('.vcl')==1,'close asks')
    await c('[data-act=clkeep]');await ok(await cnt('.vcl')==0 and await cnt('.vdock')==1,'keep testing')
    await c('.vdh [data-act=sv]');await c('[data-act=cldiscard]');await ok(await cnt('.vdock')==0 and await ev('ZSV.V.scn[0].moves.length')==0,'discard + close')
    await openS();await mv(9,3);np=await ev('ZSV.V.plans.length');await c('.vdh [data-act=sv]');await c('[data-act=clplan]');await ok(await cnt('.vdock')==0 and await ev('ZSV.V.plans.length')==np+1,'plan + close')
    await ev('ZSV.V.plans.shift();ZSV.draw()')
    await openS();await mv(4,4);await c('.vdh [data-act=sv]');await c('[data-act=clapply]');await ok(await cnt('.vapl')==1 and await cnt('.vcl')==0,'apply from prompt');await c('[data-act=undo]');await tab('fin');await c('[data-act=discard]')
    # --- from Producer Hat
    await c('.phb');await ok(await V('mode')=='hat' and await cnt('.vdock')==1 and await cnt('.vdh')==0 and await cnt('[data-act=menu]')==0,'scenarios page: same pane, no close, no split menu');await nscroll('hat')
    await tool();await c('[data-tool=bud]');await ok(await V('tool')=='bud','hat tool pick');await tool();await c('[data-tool=sch]');await dock()
    await ev('ZSV.V.box={};ZSV.draw()');await tab('mv')
    for k in ['add','imp','goal','plans']:
        await c(f'[data-box={k}]');await ok(await cnt('.vbx.op')==1,'box '+k);await c(f'[data-box={k}]');await ok(await cnt('.vbx.op')==0,'box closes')
        await c(f'[data-box={k}]');await ok(await cnt('.vbx.op')==1,'box again');await c(f'[data-box={k}]')
    await c('[data-box=add]');await c('[data-add="fs5"]');await ok(await pg.locator('#vapp .vbx [data-add="fs5"]').is_disabled(),'added once');await c('[data-add="cut4"]');await c('[data-box=add]')
    r=await R();await ok('Story:k' in r['tiles'] or 'Story:a' in r['tiles'],'cut sc 4 shows in story')
    await c('[data-box=imp]');await c('[data-imp=cap]');await ok(await ev('ZSV.V.scn[0].moves.some(m=>m.src==="Cap Solver")'),'import');await c('[data-imp=board]');await c('[data-box=imp]')
    await tab('fin');await c('[data-act=discard]');await tab('mv');await c('[data-box=goal]')
    await pg.locator('#vapp [data-goal=k]').select_option('amt')
    g=pg.locator('#vapp [data-goal=amt]');await g.click();await g.press('Meta+a');await g.press('Control+a');await g.type('100');await ok(await V('goal.amt')==100 and await cnt('.vgs')>=1,'money goal')
    await pg.locator('#vapp [data-goal=k]').select_option('day');await pg.locator('#vapp [data-goal=d]').select_option('5')
    g=pg.locator('#vapp [data-goal=h]');await g.click();await g.press('Meta+a');await g.press('Control+a');await g.type('11.5');await ok(await V('goal.h')==11.5 and await g.input_value()=='11.5','decimal hours')
    await pg.locator('#vapp [data-goal=d]').select_option('2');g=pg.locator('#vapp [data-goal=h]');await g.click();await g.press('Meta+a');await g.press('Control+a');await g.type('12');await ok(await cnt('.vgs')>=1,'day goal stacks')
    await c('[data-use="0"]');await ok(await ev('ZSV.V.scn[ZSV.V.cur].moves.length')>=1,'use');await c('[data-use="0"]');await ok(await ev('ZSV.V.scn.length')==2,'use again → B')
    await c('[data-box=goal]');await c('[data-box=plans]');n=await ev('ZSV.V.plans.length');await c(f'[data-plan="{n-1}"]');r=await R();await ok(r['red']>=1,'recast plan blocked')
    await tab('mv');await c('[data-delplan="0"]');await ok(await ev('ZSV.V.plans.length')==n-1,'delete plan');await c('[data-box=plans]')
    await c('[data-scn="0"]');await tab('fin');await c('[data-act=fplan]');await pg.locator('#vapp [data-ftxt]').fill('Dusk on Day 1');await c('[data-act=saveplan]');await ok(await ev('ZSV.V.plans[0].name')=='Dusk on Day 1','plan saved')
    await c('[data-scn="0"]');await tab('fin');await c('[data-act=fdec]');await pg.locator('#vapp [data-ftxt]').fill('Recast or not');await c('[data-act=savedec]');await ok(await cnt('.vcard')==1 and await ev('ZSV.V.scn.length')==1,'decision made');await c('[data-act=hidemade]');await ok(await cnt('.vcard')==0,'card closes')
    # --- leave, return, modes, refresh
    await ev("location.hash='#decide'");await pg.wait_for_timeout(150);await ev("location.hash='#split'");await pg.wait_for_timeout(150)
    await ok(await V('mode')=='hat' and await pg.locator('#vapp .vhat').is_visible(),'back')
    for m in ['tool','hat','tool','hat']:
        await pg.locator(f'[data-vmode={m}]').click();await ok(await V('mode')==m,'mode '+m)
    await pg.reload();await pg.wait_for_timeout(300);await ok(await cnt('.vdays')==1,'refresh');await openS();await ok(await cnt('.vdock')==1,'opens after refresh')
    for hsh in ['decide','status','log','print']:
        await ev(f"location.hash='#{hsh}'");await pg.wait_for_timeout(150);await ok(await pg.locator(f'#s-{hsh}').is_visible(),'screen '+hsh)
    await ok(not errs,'no JS errors '+str(errs[:3]))
    print(w,f'{P}/{F}',fails);await pg.close();return F
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();t=0
        for w,h in [(1440,1000),(1024,800),(390,800)]:
            try:t+=await run(b,w,h)
            except Exception as e:print(w,'EXC',str(e)[:600]);t+=1
        await b.close();sys.exit(1 if t else 0)
asyncio.run(main())
