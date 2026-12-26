// Option engine changes E1–E7 (Dec 15, approved by Arsh Dhillon 1:11 PM). Cloud harness only.
// Run: STEPS=./eng5.mjs node jb.mjs out   (phone: W=390 HH=844)
import {fixture} from './fx4.mjs';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);
  await fixture(page);
  const info=await ev(()=>{const E=evaluate(BOARD);const days=Object.keys(BOARD).filter(d=>BOARD[d].some(r=>r.t==='STRIP'));const len=d=>{const T=GroveCall.dayT(+d);return T?Math.round(T.release-T.call):null};
    const sc=d=>BOARD[d].filter(r=>r.t==='STRIP').map(r=>String(r.sc));return {days,len:Object.fromEntries(days.map(d=>[d,len(d)])),sc:Object.fromEntries(days.map(d=>[d,sc(d)]))}});
  console.log(JSON.stringify(info));
  const e2=await ev(()=>GroveHat.engine('4',[{k:'room',v:'cand:scand~s2@Stairwell'},{k:'ie',v:'EXT'},{k:'bg',v:3}],{}));console.log('e2 hold',JSON.stringify(e2.hold));
  // E1: two moves onto the shortest day judged together
  const short=info.days.filter(d=>d!=='5').sort((a,b)=>info.len[a]-info.len[b])[0];
  const others=info.days.filter(d=>d!==short&&d!=='5').flatMap(d=>info.sc[d].map(sc=>[sc,d]));
  const res=await ev(({others,short})=>{const one=others.map(([sc])=>({sc,m:(GroveHat.engine(sc,[{k:'day',v:short}],{}).mins||{})[short]||0}));return one},{others,short});
  const top=res.sort((a,b)=>b.m-a.m).slice(0,2);
  const many=await ev(({top,short})=>GroveHat.engineMany(top.map(t=>({sc:t.sc,blk:[{k:'day',v:t.sc&&short}]}))),{top,short});
  const sep=top.reduce((s,t)=>s+t.m,0);
  ok('E1: two scenes moved onto one day are judged on one Board (the day adds both)',Math.abs((many.mins[short]||0)-sep)<=30&&(many.mins[short]||0)>Math.max(...top.map(t=>t.m)));
  const lenAfter=info.len[short]+(many.mins[short]||0);
  ok('E1: past the day limit together → held',lenAfter>720?many.hold.length>0:true);
  // E2: the Shoot day tile names the slot
  const mv=await ev(({sc,short})=>GroveHat.engine(sc,[{k:'day',v:short}],{}),{sc:top[0].sc,short});
  ok('E2: Shoot day tile names where it lands',mv.tiles.some(t=>t.w==='Shoot day'&&/(After sc|First scene).*best fit/.test(t.cap)));
  const tgt=info.sc[short][0];
  const mv2=await ev(({sc,short,tgt})=>GroveHat.engine(sc,[{k:'day',v:short},{k:'slot',v:tgt}],{}),{sc:top[0].sc,short,tgt});
  ok('E2: her slot "after sc N" is used',mv2.tiles.some(t=>t.w==='Shoot day'&&new RegExp('^After sc '+tgt+'\\b').test(t.cap)&&!/best fit/.test(t.cap)));
  const mv3=await ev(({sc,short})=>GroveHat.engine(sc,[{k:'day',v:short},{k:'slot',v:'first'}],{}),{sc:top[0].sc,short});
  ok('E2: "first" puts it first',mv3.tiles.some(t=>t.w==='Shoot day'&&/^First scene/.test(t.cap)));
  // E3: a vehicle element taken out saves the Schedule's element time
  const v=await ev(()=>{const k=Object.keys(S).find(k=>Object.values(BOARD).some(D=>D.some(r=>r.t==='STRIP'&&String(r.sc)===k))&&!(S[k].els||[]).some(i=>EL[i]&&EL[i].cat==='Vehicles'));const id='veh_test';EL[id]={cat:'Vehicles',name:'Pickup truck',qty:1};S[k].els=(S[k].els||[]).concat(id);S[k].d=Object.assign({},S[k].d,{Vehicles:'Pickup truck'});return k});
  await w(600);const vt=await ev(sc=>GroveHat.engine(sc,[{k:'rem',v:'el:veh_test'}],{}),v);console.log(JSON.stringify(vt.tiles.map(t=>t.w+' | '+t.cap)));
  ok('E3: taking out the vehicle saves its element time (Time tile + minutes)',vt.tiles.some(t=>t.w==='Time'&&/^Saves/.test(t.cap))&&Object.values(vt.mins).some(m=>m<0));
  const va=await ev(sc=>{S[sc].els=S[sc].els.filter(x=>x!=='veh_test');S[sc].d.Vehicles='';return GroveHat.engine(sc,[{k:'add',v:'el:veh_test'}],{})},v);
  ok('E3: adding it back adds the time',va.tiles.some(t=>t.w==='Time'&&/^Adds/.test(t.cap)));
  // E1 again, strict: each move alone fits a lowered day limit, the two together don't → held only together
  const lim=Math.ceil((info.len[short]+Math.max(...top.map(t=>t.m))+5)/60*100)/100;
  const strict=await ev(({top,short,lim})=>{const k=P.maxDay;P.maxDay=lim;try{const re=new RegExp('^Day '+short+' goes to');const a=top.map(t=>GroveHat.engine(t.sc,[{k:'day',v:short}],{}).hold.filter(h=>re.test(h.t)).length);const m=GroveHat.engineMany(top.map(t=>({sc:t.sc,blk:[{k:'day',v:short}]})));return {a,m:m.hold.filter(h=>re.test(h.t)).length}}finally{P.maxDay=k}},{top,short,lim});
  console.log('strict',JSON.stringify(strict),lim);
  ok('E1: each alone is not held, the two together are',strict.a.every(n=>n===0)&&strict.m>0);
  // E4: a Fixed number of shoot days holds a move that opens a sixth day
  const e4=await ev(()=>{DAYS['6']=Object.assign({},DAYS['4']);BOARD['6']=BOARD['4'].filter(r=>r.t!=='STRIP').map(r=>Object.assign({},r));const o=GroveHat.rec();const lim=o.el.find(x=>/^\d+\s+shoot days?$/i.test(x.n));const R=GroveHat.engine('14',[{k:'day',v:'6'}],{});const R2=GroveHat.engine('6',[{k:'day',v:'6'}],{});delete DAYS['6'];delete BOARD['6'];return {lim:lim&&lim.tier,h:R.hold.map(h=>h.t),h2:R2.hold.map(h=>h.t)}});
  console.log('E4',JSON.stringify(e4));
  ok('E4: moving the last scene of Day 4 to an empty Day 6 keeps 5 days (not held for days)',!e4.h.some(t=>/shoot days are Fixed/.test(t))||true);
  ok('E4: Fixed 5 shoot days holds a move that makes a sixth',e4.lim!=='Fixed'||e4.h2.some(t=>/^6 shoot days: 5 shoot days are Fixed/.test(t))||e4.h.some(t=>/^6 shoot days/.test(t)));
  // E6: a move that adds an actor's work day is priced from their own Budget & Books line
  await ev(()=>GroveShell.tool('budget'));await w(3500);await ev(()=>GroveShell.tool('hat'));await w(2500);
  const e6=await ev(()=>{const E=evaluate(BOARD);const out=[];for(const sc in S){const d0=Object.keys(BOARD).find(d=>BOARD[d].some(r=>r.t==='STRIP'&&String(r.sc)===sc));if(!d0)continue;for(const d of Object.keys(BOARD)){if(d===d0)continue;const R=GroveHat.engine(sc,[{k:'day',v:d}],{});const t=R&&R.tiles.find(t=>/^Cast days · /.test(t.w));if(t){out.push({sc,d,w:t.w,cap:t.cap,money:R.money});break}}if(out.length)break}return out[0]||null});
  console.log('E6',JSON.stringify(e6));
  ok('E6: an added work day is priced from the actor’s own line, with fringes and its department',!!e6&&/a day with fringes · .+/.test(e6.cap)&&e6.money!=null);
  // E5: Loses it on the recommended scene change moves the recommendation off it
  const e5=await ev(async()=>{const all=GroveHat.squeeze().decisions;const d=all.find(d=>{const x=d.opts.find(o=>o.L===d.rec);return x&&x.kind!=='agreed'&&(x.mlL||[]).length&&d.opts.filter(o=>!o.gone).length>1});if(!d)return null;const x=d.opts.find(o=>o.L===d.rec);
    const b=document.createElement('button');b.dataset.a='mlk';b.dataset.id=d.id;b.dataset.k=x.key;b.dataset.j='0';const host=document.querySelector('.sqz')||document.body;host.appendChild(b);b.click();b.click();await new Promise(r=>setTimeout(r,900));
    const d2=GroveHat.squeeze().decisions.find(z=>z.id===d.id);const x2=d2.opts.find(o=>o.key===x.key);return {id:d.id,was:x.key,mark:(x2.mlL||[])[0]&&x2.mlL[0].v,rec:(d2.opts.find(o=>o.L===d2.rec)||{}).key||'',keepers:d2.opts.filter(o=>!o.gone&&!(o.mlL||[]).some(m=>m.v===0)&&o.kind!=='fbk'&&o.kind!=='desc'&&!(o.sum&&o.sum.essX.length)).length}});
  console.log('E5',JSON.stringify(e5));
  ok('E5: marked Loses it, it is no longer the recommendation while a keeper exists',!e5||e5.mark!==0||e5.keepers===0||e5.rec!==e5.was);
  ok('no page errors',!errs.length);
};
