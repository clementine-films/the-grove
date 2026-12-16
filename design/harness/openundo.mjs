// every tool opens with nothing to undo (sensitive saves now make Undo steps, so a tool must not write on opening)
const W=ms=>new Promise(r=>setTimeout(r,ms));
export default async function(page,ok){const ev=(f,a)=>page.evaluate(f,a);
  const tools=await ev(()=>{try{return (GroveData.TOOLS||[]).map(t=>t.id)}catch(x){return []}});
  const T=tools.length?tools:['sched','seq','budget','people','call','dpr','onset','live','hat','needs','clear','credits','travel','post','wrap','fest','deliv','rights','music','pbook','timeline','scout','cast'];
  console.log(T.join(' '));await ev(()=>GroveShell.handle().clearUndo());
  for(const t of T){await ev(t=>{try{GroveShell.tool(t)}catch(x){}},t);await W(2200);
    if(t==='budget'){for(const tb of ['Budget','Expenses','Cash','Needs','Analysis','Setup']){await ev(tb=>{try{GroveBB.tab(tb)}catch(x){}},tb);await W(1200)}}
    const u=await ev(t=>{const h=GroveShell.handle();const {UN}=h._un();return Object.entries(UN).filter(([k,v])=>v.length).map(([k,v])=>k+':'+v.map(s=>[...s.ch.keys()].join('|')).join(';'))},t);
    ok('opening '+t+' writes nothing to undo',!u.length);if(u.length){console.log(u);await ev(()=>GroveShell.handle().clearUndo())}}}
