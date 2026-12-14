// The 15 NYU Special Scene Forms (Dec 13 late): Include lists per category, auto ticks, addenda, Word fill (Railroad split header, Weapons 6 boxes). Twice, leave/return, refresh.
import fs from 'fs';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const cats={water:0,weapons:1,stunts:0,animals:1,tools:1,subst:0,sfxmu:0,misc:0,rail:0,heights:0,haz:0,air:0,drones:0,intl:0,build:0};
  const N={water:[5,9,8,9],weapons:[3,5,7,7],stunts:[5,5,6,10],animals:[5,4,7,8],tools:[4,5,6,5],subst:[4,6,4,5],sfxmu:[4,6,4,5],misc:[5,5,7,7],rail:[5,6,4,7],heights:[4,8,5,7],haz:[4,6,6,8],air:[5,6,9,9],drones:[5,6,9,9],intl:[3,7,7,5],build:[5,4,10,11]};
  const AD={water:5,weapons:3,animals:4,tools:6};
  await ev(()=>GroveShell.tool('sched','Schedule'));await w(2500);
  // tag scene 3 with every category
  await ev(cs=>{S['3'].risk=Object.keys(cs).map((c,i)=>({cat:c,sub:Object.keys(GroveSpecial.RISKM[c].subs)[0],lvl:3,id:'t'+i,note:''}))},cats);
  await ev(()=>GroveShell.tool('clear',GroveSpecial.pageName()));await w(2000);
  for(const pass of [1,2]){
    for(const c of Object.keys(N)){
      await ev(c=>GroveNYUF.open('ssf:'+c),c);await w(500);
      const got=await ev(()=>[...document.querySelectorAll('.nf-inc')].map(d=>d.querySelectorAll('label').length));
      ok(`${c} p${pass}: Include lists ${got.join('/')}`,JSON.stringify(got)===JSON.stringify(N[c]));
      if(pass===1){
        const au=await ev(()=>[...document.querySelectorAll('.nf-inc label.auto')].map(l=>l.textContent.trim()));
        ok(`${c}: The Grove ticks only in boxes 1–3 (${au.length})`,await ev(()=>![...document.querySelectorAll('.nf-inc')].slice(3).some(d=>d.querySelector('label.auto'))));
        const ad=await ev(()=>[...document.querySelectorAll('input[onchange*="GroveNYUF.addm"]')].length);
        ok(`${c}: addendum ticks ${ad}`,ad===(AD[c]||0));
        ok(`${c}: Word file made`,await ev(async c=>{const b=await GroveNYUF.bytes('ssf:'+c);return !!b&&b.data.length>300},c));
      }
    }
    // tick an Include item twice and an addendum twice, leave and come back
    await ev(()=>GroveNYUF.open('ssf:water'));await w(500);
    const box=page.locator('.nf-inc label:not(.auto) input').first();
    await box.click();await w(400);ok(`p${pass} include ticked`,await box.isChecked());
    await box.click();await w(400);ok(`p${pass} include unticked`,!(await box.isChecked()));
    const adb=page.locator('input[onchange*="GroveNYUF.addm"]').first();
    await adb.click();await w(400);ok(`p${pass} addendum on`,await adb.isChecked());
    await ev(()=>GroveShell.tool('sched','Schedule'));await w(1500);
    await ev(()=>GroveShell.tool('clear',GroveSpecial.pageName()));await w(1500);await ev(()=>GroveNYUF.open('ssf:water'));await w(600);
    ok(`p${pass} addendum kept after leaving`,await page.locator('input[onchange*="GroveNYUF.addm"]').first().isChecked());
    await page.locator('input[onchange*="GroveNYUF.addm"]').first().click();await w(400);
    ok(`p${pass} addendum off again`,!(await page.locator('input[onchange*="GroveNYUF.addm"]').first().isChecked()));
  }
  // public / private follows her Public location switch
  const loc=await ev(()=>S['3'].loc);
  await ev(l=>GroveSpecial.pubL(l,true),loc);await w(600);
  const b2=async()=>ev(()=>{GroveNYUF.open('ssf:heights');return new Promise(r=>setTimeout(()=>r([...document.querySelectorAll('.nf-box textarea')][1]?.value||''),600))});
  ok('box 2: Public (switch on)',/Public/.test(await b2()));
  await ev(l=>GroveSpecial.pubL(l,false),loc);await w(600);
  ok('box 2: Private (switch off)',/Private/.test(await b2()));
  // Word fill against form-shaped blanks
  const fill=async(b64)=>ev(async b64=>{const u=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));const X={dn:'Max Reyes · max@nyu.edu',pa:'Orchard Hours · Jane PA',box:['ONE','TWO','THREE','FOUR','FIVE']};
    const bl=await GroveNYUF._fill(u,X);const z=await GroveNYUF._unzip(new Uint8Array(await bl.arrayBuffer()));const x=new TextDecoder().decode(z.find(f=>f.name==='word/document.xml').data);
    const t=x.replace(/<\/w:p>/g,'\n').replace(/<[^>]+>/g,'');return t},b64);
  const r=await fill(fs.readFileSync('rail.b64','utf8'));
  ok('Railroad: title under Project Title',/Project Title:\s*\nOrchard Hours\n/.test(r));
  ok('Railroad: PA under Production Advisor',/Production Advisor:\s*\nJane PA\n/.test(r));
  ok('Railroad: five boxes filled in order',/1\. What\?[\s\S]*ONE[\s\S]*2\. When[\s\S]*TWO[\s\S]*3\. Who[\s\S]*THREE[\s\S]*4\. How[\s\S]*FOUR[\s\S]*5\. Supporting[\s\S]*FIVE/.test(r));
  const wp=await fill(fs.readFileSync('weap.b64','utf8'));
  ok('Weapons: FOUR in How, not Transportation',/4\. How\?[\s\S]*FOUR[\s\S]*5\. Transportation/.test(wp));
  ok('Weapons: FIVE in 6 Supporting Documents',/6\. Supporting Documents[\s\S]*FIVE/.test(wp)&&!/5\. Transportation[^]*FIVE[^]*6\. Supporting/.test(wp));
  ok('Weapons: header title · PA on one line',/Project Title\/Production Advisor:\s*\nOrchard Hours · Jane PA/.test(wp));
  await ev(()=>GroveNYUF.open('ssf:rail'));await w(600);await shot('s15-rail');
  await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveShell.handle(),null,{timeout:40000});await w(4500);
  ok('refresh: back on the form page',await ev(()=>!!document.querySelector('.nf-inc')||/Special/.test(document.body.textContent)));
}
