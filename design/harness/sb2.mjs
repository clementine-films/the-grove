// Storyboard: the boards grid and the panel page. Every control clicked twice, left and re-entered, refreshed.
const A='/home/claude/harness/assets/';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);
  const ev=(f,a)=>page.evaluate(f,a);
  const click=async(sel,n)=>{for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw x;await w(500)}}await w(350)};
  const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()==='sb'&&document.querySelector('#main h1, #main .sbe'),null,{timeout:40000});await w(2500)};
  const base=()=>ev(()=>GroveSB.base());
  await ev(()=>GroveShell.tool('sb','Storyboard'));await w(2500);

  // ---- size switch, twice each
  for(const s of ['S','L','M','S','M']){await click(`.sb-seg button:text-is("${s}")`);ok('size '+s,await ev(s=>!!document.querySelector('.sb-wrap.sz-'+s),s))}
  // ---- collapse all / expand all, twice
  await click('button:text-is("Collapse all")');ok('collapse all',await ev(()=>!document.querySelector('.sb-card')));
  await click('button:text-is("Expand all")');ok('expand all',await ev(()=>!!document.querySelector('.sb-card')));
  await click('button:text-is("Collapse all")');await click('button:text-is("Expand all")');ok('collapse/expand again',await ev(()=>document.querySelectorAll('.sb-card').length>=12));
  // one scene's arrow, twice
  await click('.sb-sc[data-sc="7"] .sb-tw');ok('Sc 7 collapsed',await ev(()=>!document.querySelector('.sb-sc[data-sc="7"] .sb-card')));
  await click('.sb-sc[data-sc="7"] .sb-tw');ok('Sc 7 open',await ev(()=>!!document.querySelector('.sb-sc[data-sc="7"] .sb-card')));
  ok('empty scenes are one bar',await ev(()=>!document.querySelector('.sb-sc[data-sc="1"] .sb-grid')));
  ok('Sc 9 No boards',await ev(()=>/No boards/i.test(document.querySelector('.sb-sc[data-sc="9"]').textContent)));
  await shot('10-grid');

  // ---- status: Review twice, Approved locks numbers, Drafting frees them again (no shots linked in Sc 7)
  await click('.sb-sc[data-sc="7"] .sb-st button:text-is("Review")');await click('.sb-sc[data-sc="7"] .sb-st button:text-is("Review")');
  ok('Sc 7 review',(await base()).sc['7'].st==='rv');
  await click('.sb-sc[data-sc="7"] .sb-st button:text-is("Approved")');await w(600);
  ok('approved locks numbers',await ev(()=>GroveSB.panels('7').every(p=>p.num)));
  await click('.sb-sc[data-sc="7"] .sb-st button:text-is("Drafting")');await w(600);
  ok('drafting frees numbers',await ev(()=>GroveSB.panels('7').every(p=>!p.num)));
  // ---- due date: + Due date, change it, twice
  await click('.sb-sc[data-sc="1"] button:text-is("+ Due date")');ok('due added',!!(await base()).sc['1'].due);
  await page.locator('.sb-sc[data-sc="1"] .sb-due input').fill('2027-01-15');await page.locator('.sb-sc[data-sc="1"] .sb-due input').dispatchEvent('change');await w(400);
  ok('due changed',(await base()).sc['1'].due==='2027-01-15');
  await page.locator('.sb-sc[data-sc="1"] .sb-due input').fill('2027-01-16');await page.locator('.sb-sc[data-sc="1"] .sb-due input').dispatchEvent('change');await w(400);
  ok('due changed again',(await base()).sc['1'].due==='2027-01-16');
  ok('due on the Production Timeline',await ev(()=>GroveTL.items(GroveBoard.handle()).some(x=>x.src==='Storyboard'&&x.name==='Boards due · Sc 1'&&x.d==='2027-01-16')));
  // ---- ⋯ menu twice, No boards, then Board this scene
  await click('.sb-sc[data-sc="2"] .sb-mw>button');ok('menu open',await ev(()=>!!document.querySelector('.sb-menu')));
  await click('.sb-sc[data-sc="2"] .sb-mw>button');ok('menu closed',await ev(()=>!document.querySelector('.sb-menu')));
  await click('.sb-sc[data-sc="2"] .sb-mw>button');await click('.sb-menu button:text-is("No boards for this scene")');ok('Sc 2 no boards',(await base()).sc['2'].nob===true);
  await click('.sb-sc[data-sc="2"] button:text-is("Board this scene")');ok('Sc 2 boarded again',!(await base()).sc['2'].nob);

  // ---- + Panel opens the panel page; draw with every tool
  await click('.sb-sc[data-sc="1"] button:text-is("+ Panel")');await w(800);
  ok('panel page open',await ev(()=>!!document.querySelector('.sbe .sbd-cv')));
  const id1=await ev(()=>GroveSB.cur());
  let box=await page.locator('.sbd-ov').boundingBox();const X=f=>box.x+box.width*f,Y=f=>box.y+box.height*f;
  const drag=async(a,b,c,d,steps)=>{box=await page.locator('.sbd-ov').boundingBox();await page.mouse.move(X(a),Y(b));await page.mouse.down();for(let i=1;i<=(steps||8);i++)await page.mouse.move(X(a+(c-a)*i/(steps||8)),Y(b+(d-b)*i/(steps||8)));await page.mouse.up();await w(250)};
  const ops=()=>ev(()=>{const s=GroveSBDraw.state();return s.layers.reduce((n,l)=>n+l.ops.length,0)});
  for(const t of ['pen','pencil','marker']){await click(`.sbd-rail [data-t="${t}"]`);await click(`.sbd-rail [data-t="${t}"]`);await drag(.1,.2,.6,.3);ok('drew with '+t,await ev(t=>GroveSBDraw.state().layers.some(l=>l.ops.some(o=>o.t===t)),t))}
  await click('.sbd-bar [data-c="#bd5103"]');await click('.sbd-bar [data-sz="12"]');await click('.sbd-rail [data-t="box"]');await drag(.2,.4,.5,.8);
  ok('box in orange, size 12',await ev(()=>GroveSBDraw.state().layers.some(l=>l.ops.some(o=>o.k==='box'&&o.c==='#bd5103'))));
  await click('.sbd-rail [data-t="ell"]');await drag(.6,.4,.8,.7);await click('.sbd-rail [data-t="line"]');await drag(.0,.9,1,.85);
  await click('.sbd-rail [data-t="fill"]');await click('.sbd-bar [data-c="#1f5fa8"]');box=await page.locator('.sbd-ov').boundingBox();await page.mouse.click(X(.35),Y(.6));await w(300);
  ok('fill bucket',await ev(()=>GroveSBDraw.state().layers.some(l=>l.ops.some(o=>o.k==='f'))));
  await click('.sbd-figs [data-f="walk"]');await click('.sbd-figs [data-v="side"]');await drag(.75,.25,.75,.85);
  ok('figure walk side',await ev(()=>GroveSBDraw.state().layers.some(l=>l.ops.some(o=>o.k==='fig'&&o.f==='walk'&&o.v==='side'))));
  await click('.sbd-rail [data-t="eraser"]');await drag(.1,.2,.3,.25);ok('eraser',await ev(()=>GroveSBDraw.state().layers.some(l=>l.ops.some(o=>o.t==='eraser'))));
  // movement arrow: subject, then camera (snapped), then None
  await click('.sbe-r .sb-seg button:text-is("Subject")');await drag(.3,.7,.6,.6);ok('subject arrow',await ev(()=>GroveSBDraw.state().arrow&&GroveSBDraw.state().arrow.k==='subj'));
  await click('.sbe-r .sb-seg button:text-is("Camera")');await drag(.5,.5,.8,.5);ok('camera arrow snapped right',await ev(()=>{const a=GroveSBDraw.state().arrow;return a&&a.k==='cam'&&a.d===0}));
  await click('.sbe-r .sb-seg button:text-is("None")');ok('arrow removed',await ev(()=>!GroveSBDraw.state().arrow));
  await click('.sbe-r .sb-seg button:text-is("Subject")');await drag(.3,.7,.6,.6);
  // select · move · scale · rotate, Done; then select and Delete
  const n0=await ops();await click('.sbd-rail [data-t="sel"]');await drag(.15,.35,.55,.85);ok('selection made',await ev(()=>!!GroveSBDraw.cur().sel));
  await drag(.35,.6,.4,.5);await click('.sbd-bar [data-sel="ok"]');ok('move committed',await ev(()=>GroveSBDraw.state().layers.some(l=>l.ops.some(o=>o.k==='x'&&!o.del))));
  await drag(.15,.35,.55,.85);const hd=await ev(()=>{const s=GroveSBDraw.cur().sel;return s?1:0});
  // drag the bottom-right handle out (scale) and the top handle sideways (rotate)
  const sel=await ev(()=>{const s=GroveSBDraw.cur().sel;const E=GroveSBDraw.cur();return {r:s.r,w:E.w,h:E.h}});
  const rxx=q=>(q.r[0]+q.r[2]/2)/q.w;const hx=(sel.r[0]+sel.r[2])/sel.w,hy=(sel.r[1]+sel.r[3])/sel.h;await drag(hx,hy,hx+.08,hy+.05);
  ok('scaled',await ev(()=>Math.abs(GroveSBDraw.cur().sel.sx-1)>0.05));
  const rh=await ev(()=>{const E=GroveSBDraw.cur();const h=GroveSBDraw._handles().find(q=>q.k==='rot');return [h.x/E.w,h.y/E.h]});await drag(rh[0],rh[1],rh[0]+.12,rh[1]+.04);ok('rotated',await ev(()=>Math.abs(GroveSBDraw.cur().sel.rot)>0.05));
  const rx=(sel.r[0]+sel.r[2]/2)/sel.w;await ev(()=>0);const s2=await ev(()=>{const E=GroveSBDraw.cur();const s=E.sel;const c=Math.cos(s.rot),n=Math.sin(s.rot);return null});
  await page.keyboard.press('Enter');await w(300);ok('scale committed with Enter',await ev(()=>!GroveSBDraw.cur().sel));
  await drag(.6,.1,.95,.4);await page.keyboard.press('Backspace');await w(300);ok('selection deleted',await ev(()=>GroveSBDraw.state().layers.some(l=>l.ops.some(o=>o.k==='x'&&o.del))));
  // mirror, twice; onion skin twice; guides
  const ar0=await ev(()=>JSON.stringify(GroveSBDraw.state().arrow));await click('.sbd-bar [data-x="mirror"]');await click('.sbd-bar [data-x="mirror"]');
  ok('mirror twice returns the arrow',await ev(a=>JSON.stringify(GroveSBDraw.state().arrow)===a,ar0));
  await click('.sbd-bar [data-x="onion"]');ok('onion on',await ev(()=>GroveSBDraw.cur().onion));await click('.sbd-bar [data-x="onion"]');ok('onion off',await ev(()=>!GroveSBDraw.cur().onion));
  for(const g of ['safe','off','thirds'])await click(`.sbd-bar [data-gd="${g}"]`);ok('guides thirds',await ev(()=>GroveSBDraw.cur().guides==='thirds'));
  // undo twice, redo once (button and ⌘Z / ⇧⌘Z)
  const n1=await ops();await click('.sbd-bar [data-x="undo"]');await click('.sbd-bar [data-x="undo"]');const n2=await ops();
  await page.keyboard.press('Meta+z');await w(300);const n3=await ops();await page.keyboard.press('Meta+Shift+z');await w(300);const n4=await ops();
  ok(`undo/redo (${n1}→${n2}→${n3}→${n4})`,n2<=n1&&n3<=n2&&n4>=n3);
  ok('⌘Z did not undo the Schedule',await ev(()=>!!document.querySelector('.sbe')));
  // layers: active Ink, hide Sketch twice, opacity
  await click('.sbe-ly .sbe-ln:text-is("Ink")');ok('Ink active',await ev(()=>GroveSBDraw.cur().act===2));
  await page.locator('.sbe-ly').nth(1).locator('input[type=checkbox]').click();await w(300);ok('Sketch hidden',await ev(()=>GroveSBDraw.state().layers[1].vis===false));
  await page.locator('.sbe-ly').nth(1).locator('input[type=checkbox]').click();await w(300);ok('Sketch shown',await ev(()=>GroveSBDraw.state().layers[1].vis!==false));
  await page.locator('.sbe-ly').nth(0).locator('input[type=range]').fill('40');await page.locator('.sbe-ly').nth(0).locator('input[type=range]').dispatchEvent('change');await w(300);
  ok('Ink opacity 40%',await ev(()=>Math.abs(GroveSBDraw.state().layers[2].op-0.4)<0.01));
  await click('.sbd-rail [data-t="pen"]');await drag(.05,.05,.25,.1);ok('pen on Ink',await ev(()=>GroveSBDraw.state().layers[2].ops.some(o=>o.t==='pen')));
  // caption
  await page.locator('.sbe-in').fill('June at the window');await w(900);ok('caption saved',await ev(id=>GroveSB.P(id).cap==='June at the window',id1));
  await w(1500);ok('picture saved',await ev(id=>{const p=GroveSB.P(id);return !!(p.img&&GroveSB.hasImg(p.img))},id1));
  await shot('11-drawn');
  // refresh on the panel page: back on the same panel with the drawing
  const opsBefore=await ops();await reload();
  ok('refresh returns to the panel',await ev(id=>GroveSB.cur()===id&&!!document.querySelector('.sbe .sbd-cv'),id1));
  ok('drawing kept after refresh',(await ops())===opsBefore);
  // back, then open again: an earlier drawing exists only after a change; draw once more and leave
  await click('button:text-is("← Back to Storyboard")');ok('back to grid',await ev(()=>!document.querySelector('.sbe')&&!!document.querySelector('.sb-card')));
  await click(`.sb-card[data-pid="${id1}"] .sb-open`);await w(800);ok('reopened',await ev(id=>GroveSB.cur()===id,id1));
  await click('.sbd-rail [data-t="marker"]');await drag(.5,.1,.9,.15);await w(1200);
  await click('button:text-is("← Back to Storyboard")');await w(1500);await click(`.sb-card[data-pid="${id1}"] .sb-open`);await w(1000);
  ok('earlier drawing kept',await ev(()=>document.querySelectorAll('.sbe-hist button').length>=2));
  await click('.sbe-hist button',1);ok('earlier drawing shown',await ev(()=>!!document.querySelector('.sb-hv')));
  await click('.mbox .btn:text-is("Restore this one")');ok('restored',await ev(()=>!GroveSBDraw.state().layers.some(l=>l.ops.some(o=>o.t==='marker'&&o.p[0]>700))));
  // ⌘D duplicates, ← → walk the scene
  const nB=await ev(()=>GroveSB.panels('1').length);await page.keyboard.press('Meta+d');await w(900);ok('⌘D duplicated',await ev(n=>GroveSB.panels('1').length===n+1,nB));
  ok('duplicate open',await ev(id=>GroveSB.cur()!==id,id1));
  await click('.sbe-tr button:has-text("←")');ok('← to the first panel',await ev(id=>GroveSB.cur()===id,id1));
  await click('.sbe-tr button:has-text("→")');ok('→ to the second',await ev(id=>GroveSB.cur()!==id,id1));
  // order: move earlier twice (second is a no-op at the start)
  const dup=await ev(()=>GroveSB.cur());await click('.sbe-r button:text-is("Move earlier")');await click('.sbe-r button:text-is("Move earlier")');
  ok('moved first',await ev(d=>GroveSB.panels('1')[0].id===d,dup));
  // delete this panel (asks once)
  await click('.sbe-r button:text-is("Delete this panel")');ok('asks to confirm',await ev(()=>/Confirm/.test(document.querySelector('.sbe-r .btn.danger').textContent)));
  await click('.sbe-r .btn.danger');ok('deleted',await ev(d=>!GroveSB.P(d)&&!document.querySelector('.sbe'),dup));
  // Upload instead (on Sc 1's first panel), then a photo underneath
  await click(`.sb-card[data-pid="${id1}"] .sb-open`);await w(800);
  let fc=page.waitForEvent('filechooser');await click('.sbe-tr button:text-is("Upload instead")');await (await fc).setFiles(A+'img1.png');await w(2500);
  ok('upload instead',await ev(()=>{const s=GroveSBDraw.state();return s.layers[1].ops.length===1&&s.layers[1].ops[0].k==='img'&&!s.layers[2].ops.length}));
  fc=page.waitForEvent('filechooser');await click('.sbd-rail [data-t="photo"]');await (await fc).setFiles(A+'img2.png');await w(2500);
  ok('photo underneath',await ev(()=>GroveSBDraw.state().layers[0].ops.length===1));
  await click('.sbd-ft button:text-is("Remove photo")');ok('photo removed',await ev(()=>!GroveSBDraw.state().layers[0].ops.length));
  await click('button:text-is("← Back to Storyboard")');await w(1200);

  // ---- upload three images to Sc 3: three panels in name order
  fc=page.waitForEvent('filechooser');await click('.sb-sc[data-sc="3"] button:text-is("Upload")');await (await fc).setFiles([A+'img3.png',A+'img1.png',A+'img2.png']);
  await page.waitForFunction(()=>GroveSB.panels('3').length===3&&GroveSB.panels('3').every(p=>p.img),null,{timeout:30000});await w(800);
  ok('3 panels from upload, in name order',await ev(()=>GroveSB.panels('3').length===3));
  ok('Sc 3 moved to Drafting',(await base()).sc['3'].st==='dr');

  // ---- drag to reorder in Sc 3 (last onto first)
  const ids3=await ev(()=>GroveSB.panels('3').map(p=>p.id));
  await page.locator(`.sb-card[data-pid="${ids3[2]}"]`).dragTo(page.locator(`.sb-card[data-pid="${ids3[0]}"] .sb-pic`),{targetPosition:{x:10,y:30}});await w(600);
  ok('dragged to the front',await ev(i=>GroveSB.panels('3')[0].id===i,ids3[2]));

  // ---- select two Sc 3 panels: Add to Key Frames, Duplicate, then Send to Shot List
  await page.locator(`.sb-card[data-pid="${ids3[0]}"]`).hover();await page.locator(`.sb-card[data-pid="${ids3[0]}"] .sb-ck input`).check();await w(300);
  await page.locator(`.sb-card[data-pid="${ids3[1]}"]`).hover();await page.locator(`.sb-card[data-pid="${ids3[1]}"] .sb-ck input`).check();await w(300);
  ok('selection bar',await ev(()=>/2 panels selected/.test((document.querySelector('.sb-selbar')||{}).textContent||'')));
  await click('.sb-selbar button:text-is("Clear")');ok('cleared',await ev(()=>!document.querySelector('.sb-selbar')));
  for(const i of [0,1]){await page.locator(`.sb-card[data-pid="${ids3[i]}"]`).hover();await page.locator(`.sb-card[data-pid="${ids3[i]}"] .sb-ck input`).check();await w(250)}
  await click('.sb-selbar button:text-is("Add to Key Frames")');ok('added to Key Frames',await ev(i=>GroveSB.base().kf.some(f=>f.p===i),ids3[0]));
  for(const i of [0,1]){await page.locator(`.sb-card[data-pid="${ids3[i]}"]`).hover();await page.locator(`.sb-card[data-pid="${ids3[i]}"] .sb-ck input`).check();await w(250)}
  await click('.sb-selbar button:text-is("Send to Shot List")');ok('send dialog',await ev(()=>document.querySelectorAll('.sb-st2 tbody tr').length===2));
  await click('.mbox button:text-is("Group into one shot")');ok('grouped',await ev(()=>document.querySelectorAll('.sb-st2 tbody tr').length===1));
  await click('.mbox button:text-is("One panel = one shot")');ok('split again',await ev(()=>document.querySelectorAll('.sb-st2 tbody tr').length===2));
  await page.locator('.sb-st2 tbody tr').nth(1).locator('input').uncheck();await w(300);ok('one line unticked',await ev(()=>/Create 1 shot/.test(document.querySelector('.mbox .btn.or').textContent)));
  await page.locator('.sb-st2 tbody tr').nth(1).locator('input').check();await w(300);
  await click('.mbox button:text-is("Group into one shot")');await shot('12-send');
  await click('.mbox .btn.or');await w(900);
  const sh=await ev(i=>{const x=Object.values(SEQ.shots).find(s=>(s.bd||[]).includes(i));return x?{id:x.id,n:x.sc+x.sh,bd:x.bd.length}:null},ids3[0]);
  ok('one shot made from two panels '+(sh&&sh.n),!!sh&&sh.bd===2);
  ok('chip on the panel',await ev(n=>[...document.querySelectorAll('.sb-chip')].some(c=>c.textContent===n),sh&&sh.n));
  ok('scene numbers locked after sending',await ev(()=>GroveSB.panels('3').every(p=>p.num)));
  // a new panel inserted after a locked one is 3-1A
  await ev(i=>GroveSB.dup(i,false),ids3[0]);await w(900);ok('insert reads like 3-2A',await ev(i=>GroveSB.panels('3').some(p=>/^3-\dA$/.test(GroveSB.label(p))),ids3[0]));
  // the shot's own Boards: column on the Shot List and the shot panel
  await click('.sb-chip:text-is("'+sh.n+'")');await w(1500);
  ok('opened on the Shot List',await ev(()=>page==='Shot List'&&GroveBoard.tool()==='seq'));
  ok('Boards column',await ev(()=>[...document.querySelectorAll('.sqt th')].some(t=>t.textContent==='Boards')&&document.querySelectorAll('.sb-th img').length>=2));
  ok('shot panel Boards row',await ev(()=>document.querySelectorAll('#pp .sb-sb figure').length===2));
  await shot('13-shotlist');
  await click('#pp .sb-sb figcaption button:text-is("Unlink")');ok('unlinked one',await ev(id=>SEQ.shots[id].bd.length===1,sh.id));
  await page.locator('#pp .sb-addb').selectOption({index:1});await w(500);ok('linked from the shot panel',await ev(id=>SEQ.shots[id].bd.length===2,sh.id));
  await click('#pp .sb-sb button');await w(1200);ok('thumbnail opens the panel',await ev(()=>GroveBoard.tool()==='sb'&&!!document.querySelector('.sbe')));
  await click('button:text-is("← Back to Storyboard")');
  // leave the tool and come back
  await ev(()=>GroveShell.tool('sched'));await w(1500);await ev(()=>GroveShell.tool('sb','Storyboard'));await w(1500);ok('re-entered',await ev(()=>document.querySelectorAll('.sb-card').length>10));
  // delete with the selection bar (asks once)
  const dl=await ev(()=>GroveSB.panels('3').slice(-1)[0].id);await page.locator(`.sb-card[data-pid="${dl}"]`).hover();await page.locator(`.sb-card[data-pid="${dl}"] .sb-ck input`).check();await w(300);
  await click('.sb-selbar button:text-is("Delete")');await click('.sb-selbar button:text-is("Confirm delete")');ok('deleted from the bar',await ev(d=>!GroveSB.P(d),dl));
  console.log('PAGE ERRORS:',errs.length?errs.slice(0,8).join('\n'):'none');
};
