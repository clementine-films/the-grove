// Dec 15 walkthrough build (groups 1–4 part): Pickup-safe on shots, "What has to be true" wording, the dotted kind tag on typed
// Check-In options, a fit row's source on a tap. Every control twice, leave / come back, refresh. Cloud harness only.
// Run: STEPS=./d15.mjs node jb.mjs out   (phone: W=390 HH=844)
import {fixture} from './fx4.mjs';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const has=s=>page.locator(s).count().then(n=>n>0);const phone=page.viewportSize().width<=700;
  const click=async(sel,n)=>{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:5000});await l.click({timeout:5000});await w(500)};
  await fixture(page);
  // ---- Pickup-safe on the Shot List
  const goSL=async()=>{await ev(()=>{GroveShell.tool('sched');});await w(1500);await ev(()=>{page='Shot List';render()});await w(1200)};
  await goSL();ok('Shot List shows a Pickup-safe tag per shot',await has('.sqpk'));
  const sid=await ev(()=>{const b=document.querySelector('.sqpk');return (b.getAttribute('onclick').match(/seqPk\('([^']+)'/)||[])[1]});
  const st=()=>ev(id=>({pk:SEQ.shots[id].pk,prop:pkProp(SEQ.shots[id]),txt:[...document.querySelectorAll('.sqpk')].find(b=>b.getAttribute('onclick').includes(id)).textContent}),sid);
  let a=await st();ok('unconfirmed: dotted, a question',a.pk==null&&/\?$/.test(a.txt));
  await click(`.sqpk[onclick*="${sid}"]`);await w(500);a=await st();ok('click 1: the DP confirms the proposal ✓',a.pk===(a.prop?1:0)&&/✓$/.test(a.txt));
  await click(`.sqpk[onclick*="${sid}"]`);await w(500);a=await st();ok('click 2: flips it',a.pk===(a.prop?0:1));
  await click(`.sqpk[onclick*="${sid}"]`);await w(500);a=await st();ok('click 3: back to the proposal',a.pk==null);
  await click(`.sqpk[onclick*="${sid}"]`);await w(500);
  await ev(()=>GroveShell.tool('hat'));await w(1500);await goSL();a=await st();ok('left and came back: kept',a.pk===(a.prop?1:0));
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:40000});await w(4500);await page.addScriptTag({path:'jbfix.js'});await goSL();a=await st();ok('refresh: kept',a.pk===(a.prop?1:0));
  await shot('d15-pickup-safe');
  // ---- Producer Hat: wording, kind tag, tap source
  await ev(()=>GroveShell.tool('hat'));await w(2500);await ev(()=>GroveHat.openSqueeze&&GroveHat.openSqueeze());await w(2000);
  const txt=await ev(()=>{const D=GroveHat.squeeze().decisions;return D.length});ok('The Squeeze runs with decisions',txt>0);
  const bad=await ev(async()=>{const out=[];for(const d of GroveHat.squeeze().decisions.slice(0,6)){const b=document.querySelector(`[data-a="fp"][data-id="${d.id}"]`);if(!b)continue;b.click();await new Promise(r=>setTimeout(r,700));const t=document.body.innerText;if(/You choose it without|You override|Nothing else\b|checks out for|comes from Gives first|Something turns up before/.test(t))out.push(d.id);const bk=document.querySelector('.zf-back');if(bk){bk.click();await new Promise(r=>setTimeout(r,600))}}return out});
  ok('"What Has to Be True" uses her wording (no "You", no old lines)',bad.length===0);
  const ciq=await ev(()=>{const d=GroveHat.squeeze().decisions.find(d=>d.ciq&&d.opts.some(x=>x.kg));return d?{id:d.id,k:d.opts.find(x=>x.kg).key}:null});
  console.log('ciq',JSON.stringify(ciq));
  ok('no page errors',!errs.length);
};
