// People who left: the shoot days they worked. DPR, Call Sheets, Day Tracker, Travel and Credits on past days; later days drop them.
export default async function(page,ok,shot,errs){
 const w=ms=>page.waitForTimeout(ms);const E=(f,a)=>page.evaluate(f,a);const T=(n,c,x)=>{ok(n,c);if(!c)console.log('   ',JSON.stringify(x))};
 const tool=async(a,p,ms)=>{await E(([a,p])=>GroveShell.tool(a,p||undefined),[a,p]);await w(ms||1400)};
 await tool('call','Call Sheets',2500);await page.mouse.click(700,5);
 // today = the sample's Day 4 (Day 1 to 3 are past)
 const iso=await E(()=>Object.keys(DAYS).map(d=>[d,DAYS[d].iso]));console.log(JSON.stringify(iso),await E(()=>GroveGone.today()));
 const past=iso.filter(x=>x[1]<iso[3][1]).map(x=>+x[0]),later=iso.filter(x=>x[1]>=iso[3][1]).map(x=>+x[0]);
 const who=()=>E(()=>Object.keys(DAYS).map(d=>{const M=GroveCall.model(+d);const F=GroveTravel._facts(+d);return {d:+d,crew:M.crew.map(x=>x.name),cast:M.cast.map(x=>[x.ck,x.name,x.gid||'']),trv:F.people.map(x=>x.name)}}));
 await E(()=>{const h=GroveBoard.handle();h.put('trv~1',{t:'trv',ar:'call',w:['call'],d:{ppl:{'pp~c2':{way:'set',pick:'Harold street',call:400}},veh:[],cargo:{},moves:{}}});h.put('trv~5',{t:'trv',ar:'call',w:['call'],d:{ppl:{'pp~c2':{way:'set',pick:'Harold street',call:410}},veh:[],cargo:{},moves:{}}});h.sensPut('pp~c2','contact',{cell:'111 HAROLD'})});
 const a=await who();const day1=await E(()=>JSON.stringify(GroveDPR.X(1).m.crew.map(x=>x.name)));
 const dprW=await E(()=>GroveDPR.printHTML(1).replace(/\s+/g,' '));
 await E(()=>{GrovePeople.del('pp~o4')});await w(500);await E(()=>GrovePeople.recast('pp~c2','Harold Brenner','Newt Lee',1));await w(700);const b=await who();
 for(const x of b){const y=a.find(z=>z.d===x.d);if(past.includes(x.d)){T(`Day ${x.d} (past): the same people as before`,JSON.stringify(y.crew)===JSON.stringify(x.crew)&&y.trv.slice().sort().join()===x.trv.slice().sort().join()&&y.cast.map(c=>c[1]).join()===x.cast.map(c=>c[1]).join(),[y,x])}
   else T(`Day ${x.d}: Leo gone, Newt in the role`,!x.crew.includes('Leo Marsh')&&!x.cast.some(c=>c[1]==='Harold Brenner')&&(!y.cast.some(c=>c[0]==='2')||x.cast.some(c=>c[1]==='Newt Lee')),x)}
 T('DPR Day 1 prints word for word as before',await E(()=>GroveDPR.printHTML(1).replace(/\s+/g,' '))===dprW);
 T('Day 1’s call sheet has Harold’s phone, Day 5 doesn’t',await E(()=>{const M=GroveCall.model(1),c=M.cast.find(x=>x.ck==='2');return GrovePeople.phoneFor(c.gid||c.id)==='111 HAROLD'&&GrovePeople.phoneFor('pp~c2')===''}));
 T('travel for later days doesn’t keep Harold’s pick-up; the typed call stays',await E(()=>{const p=GroveBoard.handle().get('trv~5').d.ppl['pp~c2'];return !p.pick&&p.call===410&&GroveBoard.handle().get('trv~1').d.ppl['pp~c2'].pick==='Harold street'}));
 await tool('credits','',1800);const cr=await E(()=>[...document.querySelectorAll('#main input')].map(i=>i.value));T('Credits: Harold and Newt both, Leo keeps his',cr.includes('Harold Brenner')&&cr.includes('Newt Lee')&&cr.includes('Leo Marsh'),cr.slice(0,40));await shot('credits');
 // someone removed who never worked: no credit
 const id=await E(()=>GrovePeople.newCrew({name:'Never There',roles:[{dept:'GRIP',title:'Grip'}]}));await w(300);
 await tool('dpr','Daily Reports',1500);await shot('dpr');await tool('call','Call Sheets',1200);await shot('cs');
 await tool('people','Roster');await E(()=>GrovePeople.recast('pp~c2','Newt Lee','Harold Brenner',1));await w(600);T('Harold back: his later pick-up returns',await E(()=>GroveBoard.handle().get('trv~5').d.ppl['pp~c2'].pick)==='Harold street');
 const c=await who();T('days after he returns have him',c.filter(x=>later.includes(x.d)).every(x=>!x.cast.some(z=>z[1]==='Newt Lee')),c);
 T('no page errors',!errs.length,errs.slice(0,3));
}
