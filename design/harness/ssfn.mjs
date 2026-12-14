// Nudity form (no boxes) + Airports blank shared with Drones. Twice, leave/return, refresh.
import fs from 'fs';
export default async (page,ok,shot)=>{const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>GroveShell.tool('sched','Schedule'));await w(2500);
  await ev(()=>{S['3'].risk=[{cat:'intimacy',sub:'a',lvl:3,id:'n1',note:''},{cat:'drones',sub:'a',lvl:3,id:'d1',note:''}]});
  await ev(()=>GroveShell.tool('clear',GroveSpecial.pageName()));await w(2000);
  for(const p of [1,2]){
    await ev(()=>GroveNYUF.open('ssf:intimacy'));await w(700);
    ok(`p${p} no response boxes`,await ev(()=>!document.querySelector('.nf-box')&&!document.querySelector('.nf-inc')));
    ok(`p${p} state filled from settings`,await ev(()=>[...document.querySelectorAll('input')].some(i=>/Warwick, New York/.test(i.value))));
    ok(`p${p} Word file made`,await ev(async()=>{const b=await GroveNYUF.bytes('ssf:intimacy');return !!b&&b.data.length>300}));
    await ev(()=>GroveShell.tool('sched','Schedule'));await w(1200);await ev(()=>GroveShell.tool('clear',GroveSpecial.pageName()));await w(1500);
  }
  await ev(()=>GroveNYUF.open('ssf:intimacy'));await w(700);await shot('nudity');
  const t=await ev(async b64=>{const u=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));GroveNYUF._setBlank('ssf_intimacy',u);const b=await GroveNYUF.bytes('ssf:intimacy');const z=await GroveNYUF._unzip(new Uint8Array(b.data.buffer?b.data:await b.data.arrayBuffer()));return new TextDecoder().decode(z.find(f=>f.name==='word/document.xml').data).replace(/<\/w:p>/g,'\n').replace(/<[^>]+>/g,'')},fs.readFileSync('nud.b64','utf8'));
  ok('blank: state written into NYU’s line',/state of\s+Warwick, New York\s+\(list/.test(t));
ok('blank: header filled',/Email:\s*\nMax Reyes/.test(t)&&/Production Advisor:\s*\nOrchard Hours/.test(t));
  ok('blank: signature line left blank',/Signature : _+/.test(t));
  ok('Schools: one Airports & Drones blank, no Drones row',await ev(()=>{const B=GroveNYUF._blanks().map(b=>b[1]).join('|');return /Airports, Aircraft & Drones/.test(B)&&!/ssf_drones/.test(GroveNYUF._blanks().map(b=>b[0]).join('|'))}));
  const air=await ev(async()=>{GroveNYUF._setBlank('ssf_air',new Uint8Array([1,2,3]));return GroveNYUF._blankKey('ssf:drones')});
  ok('drones form reads the Airports blank',air==='ssf_air');
  ok('equipment reads the Misc blank',await ev(()=>GroveNYUF._blankKey('ssf:equip'))==='ssf_misc');
  ok('Schools: no separate Equipment row',await ev(()=>!GroveNYUF._blanks().some(b=>b[0]==='ssf_equip')&&GroveNYUF._blanks().some(b=>/Miscellaneous Other & Specialty Equipment/.test(b[1]))));
  await ev(()=>{S['3'].risk=[{cat:'equip',sub:'a',lvl:2,id:'e1',note:''}]});
  for(const p of [1,2]){await ev(()=>GroveNYUF.open('ssf:equip'));await w(700);ok(`p${p} equipment shows Misc's Include lists`,JSON.stringify(await ev(()=>[...document.querySelectorAll('.nf-inc')].map(d=>d.querySelectorAll('label').length)))==='[5,5,7,7]')}
  await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveShell.handle(),null,{timeout:40000});await w(4500);ok('refresh ok',true);
}
