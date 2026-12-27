export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
 const dump=async n=>{const t=await ev(()=>document.querySelector('#main').innerText);console.log('=====',n,'\n'+t.replace(/\n+/g,' | ').slice(0,3800));await shot(n)};
 await ev(()=>GroveShell.tool('loc','Scouting'));await w(2500);await page.mouse.click(3,3);await dump('sets');
 await ev(async()=>{const S1='FARMHOUSE – KITCHEN';const pid=GroveBoard.handle().id;const mk=(at,x)=>[{id:x+'r1',pid,at,pl:x+'p',loc:S1,n:'Kitchen',ch:8.5,ct:'drywall',walls:[{id:'a',n:1,l:15,by:'laser',f:180,img:'k1'},{id:'b',n:2,l:12},{id:'c',n:3,l:15},{id:'d',n:4,l:12}],wins:[{id:'w1',sill:3,head:7,w:3,wl:1,f:180,img:'k2'}],doors:[{id:'d1',h:6.67,w:2.67,wl:3}],outs:[{id:'o1',b:'B4',wl:1},{id:'o3',b:'B6',wl:3}],noise:['Fridge Hum','Street'],pcs:[{id:'p1',k:'cbeam',n:'Beam',z:7},{id:'p2',k:'brkpanel',n:'Breaker Panel'}],miss:[]},
  {id:x+'r2',pid,at,pl:x+'p',loc:'',n:'Bedroom',ch:9,walls:[{id:'a',n:1,l:10},{id:'b',n:2,l:11},{id:'c',n:3,l:4}],noise:['Church Bells'],no:{win:1,out:1},miss:['photo','cmp','fix','door']},
  {id:x+'p',k:'place',pid,at,loc:'',hp:[{b:'B4',r:'Kitchen',a:20,g:1},{b:'B6',r:'Upstairs',a:15,g:0}],load:[{k:'Door',w:36,h:80},{k:'Hall',w:42,turn:1},{k:'Stairs',w:38}],noel:1,fit:[{n:'Doorway Dolly',t:'Fits'},{n:'6×6 Frame',t:'Too Wide',at:'Door 36″'}]}];
  const h=GroveBoard.handle();const st=Object.assign({},h.doc.settings||{},{sp:[{id:'p1',title:'Plan',team:false,by:CFAccount.user().uid,at:Date.now()}]});h.doc.settings=st;await h.update({settings:st});
  GroveQ(()=>h.put('sp~p1',{t:'spsrc',ar:'seq',w:['seq'],d:{id:'p1',title:'Plan',by:'Dana',up:Date.now(),scenes:[],rooms:mk('Pine Hill house','a').concat(mk('Hollow Creek farmhouse','b'))}}));render()});await w(1200);
 await ev(()=>{const b=[...document.querySelectorAll('#main tr')].find(r=>/KITCHEN/.test(r.innerText));b&&b.click()});await w(700);await dump('place');
 await ev(()=>GroveScout.rep('scand~s2'));await w(600);await ev(()=>document.querySelectorAll('details.cl-g').forEach(d=>d.open=true));await w(300);await dump('report');
 await ev(()=>GroveScout.rep('scand~s1'));await w(600);await dump('locked');
 await ev(()=>GroveScout.view('Tech Scouts'));await w(600);await dump('tech');await ev(()=>GroveScout.view('Fix List'));await w(500);await dump('fix');
 await ev(()=>GroveShell.tool('loc','Shooting Locations'));await w(900);await dump('locs');await ev(()=>GrovePeople.pickLoc('Farmhouse'));await w(700);await dump('panel');
 await ev(()=>GroveShell.tool('loc','Set Operations'));await w(900);await dump('ops')}
