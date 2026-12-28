export default async(page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
 const pid=await ev(async()=>{await GroveLoad.ready();return (await GroveData.create({title:'Blank Test',start:'pre'}))});await ev(id=>GroveShell.open(id),pid);await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc,null,{timeout:40000});await w(2500);
 for(const nyu of [false,true]){await ev(n=>{const d=GroveShell.handle().doc;d.settings=Object.assign({},d.settings,{school:n?'NYU':''})},nyu);
 for(const t of [['clear','Production Book'],['call','Days'],['people','Cast'],['locs','Locations'],['clear','Releases']]){await ev(t=>GroveShell.tool(t[0],t[1]),t);await w(900)}}
 await ev(()=>GroveShell.tool('clear','Production Book'));await w(900);const r=await ev(()=>GrovePB.items().filter(i=>i.k!=='none').map(i=>[i.id,i.due||'',GrovePB.stOf(i).s,i.sub||'']));console.log(JSON.stringify(r));
 ok('a blank NYU production: no dates, nothing filled, no false rows',r.length>0&&r.every(x=>!x[1]&&(x[2]===0)));ok('no script: the script PDF is nothing, not an error',await ev(async()=>await GrovePB.made('script')===null));
 await ev(()=>GrovePB.dl('script'));await w(300);ok('and Download says what to do',/Link or import the script first/.test(await ev(()=>document.getElementById('toast').textContent)));
 await ev(()=>GroveNYUF.open('sp'));await w(700);ok('Safety Plan opens with no places',await ev(()=>/Lock a location first/.test(document.querySelector('#main').innerText)));await ev(async()=>{await GrovePB.zip()});ok('no page errors',!errs.length)}
