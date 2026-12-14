// the option engine's fixture: hat3's (catches awake) + requirements on a role and on places, must-land lines, a change agreed ahead
import {fixture as fx3} from './hat3.mjs';
export async function fixture(page){const w=ms=>page.waitForTimeout(ms);
  await page.evaluate(()=>GroveShell.tool('sched'));await w(2500);await page.evaluate(()=>GroveShell.tool('hat'));await w(2500);
  await fx3(page);
  // Day 5 stays over 12 hours, and a oner on sc 12 (agreed ahead) is enough to clear it
  await page.evaluate(()=>{S['12'].setups=5;render()});await w(900);
  await page.evaluate(()=>{const len=()=>{const L=evaluate(BOARD).L['5'];return L.wrap-L.call};const save=-(GroveHat.engine('12',[{k:'setups',v:1}],{}).mins['5']||0);
    const mv=BOARD['5'].find(x=>x.t==='MOVE'&&x.ovr);mv.ovr=Math.max(30,Math.round(mv.ovr+(720+save-15-len())));render()});await w(900);
  await page.evaluate(()=>{const h=GroveBoard.handle();const r=h.get('phb');const d=JSON.parse(JSON.stringify(r.d));const E=id=>d.el.find(x=>x.id===id);
    E('e_mari').req=[{id:'m1',n:'Spanish-speaking',lv:'E'},{id:'m2',n:'Free every shoot day',lv:'E'},{id:'m3',n:'Non-union',lv:'P'}];
    E('e_orch').req=[{id:'r2',n:'Rows and a hilltop',lv:'E'},{id:'o2',n:'Room for camera',lv:'P'}];
    d.el.push({id:'e_farm',n:'The farmhouse',home:'LOCATIONS',tier:'Protect',imp:4,lk:'Farmhouse',srv:{sc:['3','4','6','10','14'],day:[],el:[]},req:[{id:'f1',n:'Glass roof',lv:'E'},{id:'f2',n:'Within 30 min of the Crew Meet',lv:'E'},{id:'f3',n:'Room for camera',lv:'P'}],pb:{k:''},cw:'Max Reyes',at:Date.now()});
    d.sw['12'].land=['June says it out loud'];d.sw['12'].ch=[{id:'c12',k:'setups',det:'a oner',blk:[{k:'setups',v:1}],ml:{0:1},src:'session',at:Date.now()-864e5}];
    d.sw['4'].land=['Walt reads the letter alone'];d.sw['11'].land=['They sell out'];
    h.put('phb',Object.assign({},r,{d}));
    const c=h.get('scand~s2');if(c){const x=JSON.parse(JSON.stringify(c.d));x.meet='45 min';x.areas=['Stairwell'];h.put('scand~s2',Object.assign({},c,{d:x}))}
    const c1=h.get('scand~s1');if(c1){const x=JSON.parse(JSON.stringify(c1.d));x.meet='20 min';h.put('scand~s1',Object.assign({},c1,{d:x}))}});
  await w(900)}
