/* The Grove · the shared sample production, "Sample · Orchard Hours" (fictional NYU student short).
   ONE file, used by both:
     - Home's "Open the sample" button (GroveShell.sample → GroveSample.make), in the signed-in person's own account
     - the test harness (it clicks that same button), so test screenshots show exactly what she sees.
   Everything here is invented. Dates are counted from the day the sample is made: shoot days 1–3 are done,
   day 4 is today, day 5 is tomorrow, so the money tools always have a past and a future.
   Keep this file up to date as features are added (handoff rule, Dec 7). */
(function(){
  'use strict';
  const pad=n=>String(n).padStart(2,'0');
  const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  function dayIso(t0,n){const d=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate());d.setDate(d.getDate()+n);return iso(d)}

  // ---------- the schedule (Board): 14 scenes, 11 2/8 pages, 5 shoot days, 3 locations
  const mkSc=(ie,dn,set,loc,e8,cast,syn,o)=>Object.assign({src:'manual',ie,dn,set,loc,e8,cast,syn,story:'',pg:'',block:null,setups:null,shots:null,reh:'Movement',pace:'D · Standard',d:{},r:{}},o||{});
  const SCENES={
    1:mkSc('EXT','DAY','ORCHARD – ROWS','Orchard',8,[1,2],'June walks the rows with her father for the first time in six years. Half the trees are unpicked.',{d:{'Props':'Picking bags, ladder','Light / weather':'Overcast is fine'}}),
    2:mkSc('EXT','DAY','ORCHARD – ROWS','Orchard',6,[1],'June climbs a ladder alone and fills a bag, badly.',{pace:'B · Simple',d:{'Props':'Ladder, picking bags'}}),
    3:mkSc('INT','NIGHT','FARMHOUSE – KITCHEN','Farmhouse',7,[1,2],'Over cold supper Walt says the buyer called again. June doesn\'t answer.',{d:{'Props':'Supper plates, envelope from the buyer'}}),
    4:mkSc('INT','DAY','FARMHOUSE – KITCHEN','Farmhouse',5,[2],'Walt sorts bruised apples into buckets by the sink.',{pace:'B · Simple',d:{'Props':'Buckets, 40 lb apples'}}),
    5:mkSc('EXT','DAY','FARM STAND','Farm Stand',6,[1,3],'Marisol runs the stand like she owns it. June learns the prices.',{d:{'Props':'Cash box, price board','Set dressing':'Stand dressing, crates'}}),
    6:mkSc('INT','NIGHT','FARMHOUSE – JUNE\'S ROOM','Farmhouse',4,[1],'June reads the sale papers in her childhood bed.',{reh:'Static',pace:'B · Simple',d:{'Props':'Sale papers'}}),
    7:mkSc('EXT','DUSK','ORCHARD – BARN','Orchard',8,[1,2],'Father and daughter argue outside the barn as the light goes.',{pace:'E · Demanding',snote:'Dusk only.',d:{'Light / weather':'Dusk window'}}),
    8:mkSc('INT','DAY','BARN','Orchard',7,[2,3],'Walt shows Marisol the old cider press. She asks what it\'s worth.',{d:{'Props':'Cider press (practical), jugs'}}),
    9:mkSc('EXT','MAGIC HOUR','ORCHARD – ROWS','Orchard',5,[1],'June picks alone, faster now.',{reh:'Through once',pace:'A · Rehearsed'}),
    10:mkSc('INT','MORNING','FARMHOUSE – KITCHEN','Farmhouse',9,[1,2],'June makes coffee for two. She tells him she isn\'t signing.',{d:{'Props':'Coffee pot, two mugs, sale papers'}}),
    11:mkSc('EXT','DAY','FARM STAND','Farm Stand',7,[1,3],'A sellout Saturday. Marisol and June close the stand together.',{bg:6,d:{'Background':'6 customers','Day Players':'Regular','Props':'Cash box'}}),
    12:mkSc('INT','DAY','TRUCK – MOVING','Farm Stand',4,[1,2],'Driving the last crates to the stand, neither speaks, then both laugh.',{rigs:['Hostess tray'],pace:'E · Demanding',d:{'Vehicles':'Walt\'s pickup (picture car)'}}),
    13:mkSc('EXT','DAWN','ORCHARD – HILLTOP','Orchard',6,[1],'June watches the sun come up over the trees she is keeping.',{reh:'Static',pace:'A · Rehearsed',snote:'Roll at sunrise.'}),
    14:mkSc('INT','NIGHT','FARMHOUSE – PORCH','Farmhouse',8,[1,2],'On the porch, Walt hands June the orchard ledger.',{d:{'Props':'Orchard ledger (hero)'}})};
  const CAST={1:{ch:'JUNE',actor:'Tess Albright'},2:{ch:'WALT',actor:'Harold Brenner'},3:{ch:'MARISOL',actor:'Luz Cardenas'}};
  // ---------- the sample's script (scene text with page breaks), so Sides and the lined script have pages to show
  const SCRIPT={
1:`EXT. ORCHARD – ROWS – DAY

Rows of apple trees run downhill to a creek. Half of them are heavy with fruit nobody has picked.

JUNE (30s), city coat, wrong shoes, walks beside her father WALT (60s). He moves slowly, a picking bag over one shoulder.

WALT
Northern Spy at the bottom. Macouns up here. Your mother planted the Macouns.

JUNE
I remember.

WALT
You don't. You were four.

He stops at a tree and twists an apple off without looking at it.

WALT (CONT'D)
They drop if you wait a week. Then the deer get them.

JUNE
So pick them.

WALT
With what crew?

She looks down the hill. The rows go on and on.

JUNE
How many trees, Dad?

WALT
Eleven hundred and some.

He hands her the apple and keeps walking.`,
2:`EXT. ORCHARD – ROWS – DAY

June climbs a three-legged ladder into a tree, a picking bag strapped wrong across her chest.

She reaches. The ladder tips. She grabs a branch. Apples rain into the grass.

JUNE
Okay. Okay.

She picks one, then another, and drops both into the bag. The bag swings and spills.

She laughs once, alone, and starts again.`,
3:`INT. FARMHOUSE – KITCHEN – NIGHT

A single bulb over the table. Cold chicken, bread, two plates. An envelope sits by Walt's elbow, unopened.

WALT
The buyer called again.

June keeps eating.

WALT (CONT'D)
They'll take the house too. Clean. Before the frost.

JUNE
You want to sell.

WALT
I want you to tell me what you want.

She looks at the envelope. She doesn't touch it.

JUNE
I want to finish my supper.

He nods and slides the envelope under the bread basket.`,
4:`INT. FARMHOUSE – KITCHEN – DAY

Morning light. Walt stands at the sink with three buckets at his feet, sorting bruised apples from good ones.

Good in one. Bruised in another. Rotten in the third.

He holds one up to the window, turns it, and sets it with the good ones anyway.`,
5:`EXT. FARM STAND – DAY

A plywood stand on Route 94. Crates, a hand-lettered price board. MARISOL (20s) makes change from a cash box without counting.

MARISOL
Macoun's four a quart, six for the half peck. Cider's off till Saturday.

JUNE
Who set the prices?

MARISOL
Me. Your dad charges like it's 1990.

A car pulls in. Marisol is already moving.

MARISOL (CONT'D)
Watch the box. Don't give anybody the old price.`,
6:`INT. FARMHOUSE – JUNE'S ROOM – NIGHT

A narrow childhood bed. Faded ribbons on a corkboard. June sits cross-legged on the quilt, the sale papers spread around her.

She reads by the bedside lamp. Page after page.

She turns to the last page. A line waits for her signature.

She takes a pen from the nightstand, uncaps it, and holds it there.`,
7:`EXT. ORCHARD – BARN – DUSK

The sky going orange behind the barn. Walt drags a crate toward the door. June follows him.

JUNE
You didn't tell me it was this bad.

WALT
You didn't ask.

JUNE
I'm asking now.

WALT
Now it's late.

He sets the crate down hard. Apples roll across the gravel.

JUNE
Then sell it. Sell all of it. I'll sign.

WALT
That's not what I asked you either.

They stand there as the light goes out of the trees.`,
8:`INT. BARN – DAY

Dust in the light from the high window. Walt pulls a tarp off an old wooden cider press. Marisol whistles.

MARISOL
Does it work?

WALT
Did in '88.

MARISOL
What's it worth?

WALT
To who?

She runs a hand along the press and doesn't answer.`,
9:`EXT. ORCHARD – ROWS – MAGIC HOUR

Low gold light through the trees. June on the ladder again, the bag strapped right this time.

She picks with both hands now. Fast. The bag fills.

She climbs down, empties it into a bin, and goes back up without stopping.`,
10:`INT. FARMHOUSE – KITCHEN – MORNING

June at the stove. A coffee pot, two mugs. Walt comes in, sees the second mug, and stops.

WALT
You're up.

JUNE
I made enough for two.

She pours. He sits. She sets the sale papers on the table between them.

JUNE (CONT'D)
I'm not signing.

WALT
June.

JUNE
I'm not signing, and you're not either. We pick what's left and we sell it at the stand.

WALT
And next year?

JUNE
Next year we prune.

He looks at her a long time. Then he drinks his coffee.`,
11:`EXT. FARM STAND – DAY

A line of CUSTOMERS out to the road. Marisol and June work side by side, bagging, making change.

A REGULAR (70s) in a feed cap holds up an empty jug.

REGULAR
Cider?

MARISOL
Saturday.

REGULAR
It's Saturday.

Marisol looks at June. June grins and pulls a jug from under the counter.

Later. The crates are empty. Marisol flips the board to CLOSED.

MARISOL
Sold out.

JUNE
Sold out.`,
12:`INT. TRUCK – MOVING – DAY

Walt drives. June in the passenger seat, a crate on her lap. The road unspools between the trees.

Neither of them speaks.

The truck hits a pothole. An apple jumps out of the crate and rolls along the dash.

They both reach for it. Their hands collide. Walt laughs first, then June.`,
13:`EXT. ORCHARD – HILLTOP – DAWN

June alone on the hilltop, a mug in both hands. Below her, the rows run down to the creek in the first light.

The sun clears the trees.

She watches it the whole way up.`,
14:`INT. FARMHOUSE – PORCH – NIGHT

The porch light hums. June sits on the steps. The screen door creaks and Walt comes out holding a worn ledger.

WALT
Your mother kept this. Every tree, every year.

He holds it out. She doesn't take it yet.

JUNE
Dad.

WALT
Take it.

She takes the ledger. He squeezes her shoulder once and goes inside. The screen door bangs.

June sits with the ledger in her lap. She opens it to the first page. Her mother's handwriting.

She reads.`};
  // page breaks the way Script Desk sends them: [character offset, page number], placed by each scene's eighths
  function scriptPages(){const out={};let at=0;const ord=Object.keys(SCRIPT).map(Number).sort((a,b)=>a-b);
    for(const sc of ord){const t=SCRIPT[sc];const e8=SCENES[sc].e8;const L=t.split('\n');const off=[];let o=0;for(const l of L){off.push(o);o+=l.length+1}
      const brk=[[0,String(Math.floor(at/8)+1)]];
      for(let k=Math.floor(at/8)+1;k*8<at+e8;k++){const f=(k*8-at)/e8;let i=Math.round(f*L.length);while(i<L.length&&L[i].trim()!=='')i++;if(i>0&&i<L.length-1)brk.push([off[i+1]||off[i],String(k+1)])}
      const last=brk[brk.length-1][1];SCENES[sc].pg=brk[0][1]===last?brk[0][1]:brk[0][1]+'-'+last;
      out[sc]={brk,text:t,tags:[]};at+=e8}
    return out}
  // getting there (CT30): everyone meets in Bushwick every day; three vehicles go up to Warwick and come back, and every trip has its minutes
  function travelSample(h){const M='Bushwick crew meet',O='pp~o',PER=['before 7 AM','7–10 AM','10 AM–4 PM','4–7 PM','after 7 PM'],m={};
    const leg=(a,b,mode,min)=>{for(const [x,y] of [[a,b],[b,a]])for(const p of PER)m[`${x}→${y}·${mode}·${p}`.toLowerCase()]={m:min,at:1,a:x,b:y,mode,p}};
    const HOODS={'Fort Greene, BK':[30,22],'Bed-Stuy, BK':[18,12],'Williamsburg, BK':[15,14],'Astoria, Queens':[45,25],'Harlem':[50,35],'Ridgewood, Queens':[20,10],'Sunset Park, BK':[50,30],'Greenpoint, BK':[25,16],'Crown Heights, BK':[35,16],'Flatbush, BK':[45,28],'Jackson Heights, Queens':[40,20],'Clinton Hill, BK':[25,18],'Park Slope, BK':[40,28],'Corona, Queens':[50,25]};
    const SETS={Orchard:95,Farmhouse:95,'Farm Stand':100};
    for(const k in HOODS){leg(k,M,'Subway',HOODS[k][0]);leg(k,M,'Car',HOODS[k][1]);for(const s in SETS){leg(k,s,'Own car',SETS[s]+5);leg(k,s,'Car',SETS[s]+5)}}
    leg('Bushwick, BK',M,'Walk',8);leg('Bushwick, BK',M,'Car',4);for(const s in SETS){leg(M,s,'Car',SETS[s]);leg('Warwick, NY',s,'Own car',10)}
    leg('Orchard','Farmhouse','Car',3);leg('Orchard','Farm Stand','Car',12);leg('Farmhouse','Farm Stand','Car',12);leg('Orchard','Farmhouse','Own car',3);leg('Orchard','Farm Stand','Own car',12);
    h.put('legs',{t:'legs',ar:'call',w:['call'],d:{m}});
    const veh=[{id:'v1',name:'Passenger Van',kind:'Rental',seats:15,driver:O+20,color:'#2f5d8a',start:'home'},{id:'v2',name:'Cargo Van',kind:'Rental',seats:3,driver:O+13,color:'#7a4b8f',start:'home'},{id:'v3',name:'Minivan',kind:'Personal',seats:7,driver:O+1,color:'#bd5103',start:'home'}];
    const ppl={};const ride=(id,v)=>{ppl[id]={way:'meet',veh:v,mode:/^pp~o(4|8|12|14|21)$/.test(id)?'Walk':'Subway'}};
    for(const n of [4,5,6,8,9,10,11,14,15,16,17,18,19,21])ride(O+n,'v1');for(const n of [12])ride(O+n,'v2');for(const id of [O+2,O+3,O+7,'pp~c1','pp~c3'])ride(id,'v3');
    ppl['pp~c2']={way:'set',mode:'Own car',rep:'set'};ppl['pp~dregular']={way:'set',mode:'Own car',rep:'set'};
    for(let d=1;d<=5;d++)h.put('trv~'+d,{t:'trv',ar:'call',w:['call'],d:{meet:'',crewCall:d===1?240:300,loadIn:15,loadOut:15,veh:JSON.parse(JSON.stringify(veh)),ppl:JSON.parse(JSON.stringify(ppl)),cargo:{},moves:{}}});
    const c=h.get('cscfg');h.put('cscfg',{t:'cscfg',ar:'call',w:['call'],d:Object.assign({},c&&c.d||{},{meet:{id:'op~meet',from:''}})})}
  const day=list=>[{t:'DAY'},{t:'PREP',label:'Crew call → first shot'},...list.slice(0,2).map(sc=>({t:'STRIP',sc})),{t:'MEAL',label:'MEAL'},...list.slice(2).map(sc=>typeof sc==='object'?sc:({t:'STRIP',sc})),{t:'WRAP',label:'Last shot → wrap'},{t:'END'}];
  const BOARD={1:day([13,1,2,9]),2:day([8,7,{t:'MOVE',label:'COMPANY MOVE: Orchard → Farm Stand',ovr:40},5]),3:day([10,4,3]),4:day([6,14]),5:day([11,12])};
  // the move belongs after the barn scenes on day 2
  BOARD[2]=[{t:'DAY'},{t:'PREP',label:'Crew call → first shot'},{t:'STRIP',sc:8},{t:'STRIP',sc:7},{t:'MOVE',label:'COMPANY MOVE: Orchard → Farm Stand',ovr:40},{t:'MEAL',label:'MEAL'},{t:'STRIP',sc:5},{t:'WRAP',label:'Last shot → wrap'},{t:'END'}];

  // ---------- people (crew of 21 + 3 cast = 24 fed a day)
  const crew=[
    ['Arsh Dhillon','PRODUCTION','Producer','Fort Greene, BK'],['Nell Park','PRODUCTION','Producer','Bed-Stuy, BK'],['Max Reyes','PRODUCTION','Director','Williamsburg, BK'],
    ['Leo Marsh','PRODUCTION','1st AD','Bushwick, BK'],['Ivy Chen','PRODUCTION','2nd AD','Astoria, Queens'],['Ruth Okafor','PRODUCTION','Script Supervisor','Harlem'],
    ['Priya Kaur','CAMERA','DP','Ridgewood, Queens'],['Dev Shah','CAMERA','1st AC','Bushwick, BK'],['Kai Moreno','CAMERA','2nd AC','Sunset Park, BK'],
    ['Jo Kim','ELECTRIC','Gaffer','Ridgewood, Queens'],['Theo Vance','ELECTRIC','Electrician','Greenpoint, BK'],['Sal Romero','GRIP','Key Grip','Bushwick, BK'],['Nia Brooks','GRIP','Grip','Crown Heights, BK'],
    ['Omar Haddad','SOUND','Sound Mixer','Bushwick, BK'],['Lena Fox','SOUND','Boom Operator','Flatbush, BK'],
    ['Ada Quinn','ART DEPARTMENT','Production Designer','Fort Greene, BK'],['Sam Cole','PROPS','Prop Master','Crown Heights, BK'],
    ['Wren Ali','WARDROBE','Costume Designer','Bed-Stuy, BK'],['Bea Lindqvist','HAIR & MAKEUP','Key Makeup','Bed-Stuy, BK'],
    ['Gus Patel','TRANSPORTATION','Driver','Jackson Heights, Queens'],['Mo Diallo','PRODUCTION','Production Assistant','Bushwick, BK']];
  const PEOPLE=crew.map(([name,dept,title,hood],i)=>({id:'pp~o'+(i+1),kind:'crew',name,roles:[{dept,title}],start:{m:'hood',v:hood},drives:i%3&&title!=='Driver'?'no':'yes',book:'Confirmed',contact:{cell:`(917) 555-01${pad(i+10)}`}}))
    .concat([{id:'pp~c1',kind:'cast',ck:'1',name:'Tess Albright',union:'SAG-AFTRA Member',start:{m:'hood',v:'Clinton Hill, BK'},drives:'no',book:'Confirmed',contact:{cell:'(917) 555-0142'}},
      {id:'pp~c2',kind:'cast',ck:'2',name:'Harold Brenner',union:'SAG-AFTRA Member',start:{m:'hood',v:'Park Slope, BK'},drives:'yes',book:'Confirmed',contact:{cell:'(646) 555-0188'}},
      {id:'pp~c3',kind:'cast',ck:'3',name:'Luz Cardenas',union:'Non-Union',start:{m:'hood',v:'Corona, Queens'},drives:'no',book:'Confirmed',contact:{cell:'(347) 555-0102'}},
      {id:'pp~dregular',kind:'dp',role:'Regular',name:'Gil Ostrow',union:'Non-Union',start:{m:'hood',v:'Warwick, NY'},drives:'yes',book:'Confirmed',contact:{cell:'(845) 555-0177'}}]);
  // what each place's Lock carried over from its scout report (People 63: the location record holds them from then on)
  const LOCS={Orchard:{address:'Hollow Creek Orchard, Warwick, NY',hosp:'St. Anthony Community Hospital, Warwick',parking:'Field lot by the barn',holding:'The barn',bath:'Farmhouse, downstairs',contact:'Dale H. · (845) 555-0141',ownN:'Dale H.',ownP:'(845) 555-0141',ownE:'',rel:'Signed',stage:'Locked'},
    Farmhouse:{address:'Hollow Creek farmhouse, Warwick, NY',hosp:'St. Anthony Community Hospital, Warwick',parking:'Field lot by the barn',holding:'Front parlor',bath:'Two: downstairs and upstairs',contact:'Dale H. · (845) 555-0141',ownN:'Dale H.',ownP:'(845) 555-0141',ownE:'',notes:'Shoes off upstairs · quiet after 10:00 PM',stage:'Locked',rel:'Signed'},
    'Farm Stand':{address:'Route 94 farm stand, Warwick, NY',hosp:'St. Anthony Community Hospital, Warwick',parking:'Pull-off beside the stand',contact:'Stand owner · (845) 555-0172',ownN:'Stand owner',ownP:'(845) 555-0172',ownE:'',stage:'Locked',rel:'Sent'}};

  // ---------- Budget & Books
  let n=0;const id=p=>(p||'r')+(++n);
  const line=(d,a,u,x,r,o)=>Object.assign({id:id('l'),k:'line',d,a,u,x,r},o||{});
  function person(acct,name,pk,tg,rate,o){const pid=id('p');return [{id:pid,k:'person',d:name,f:pk,tg:tg||[]},Object.assign({id:id('l'),k:'line',pr:pid,ph:'Shoot',d:'Shoot',a:'SD',u:'Days',x:1,r:rate},o||{})]}
  function lines(){n=0;const A={
    1401:[...person(1401,'June · Tess Albright','sag',['DEFERRED','SAG-AFTRA'],249),...person(1401,'Walt · Harold Brenner','sag',['DEFERRED','SAG-AFTRA'],249)],
    1403:[...person(1403,'Marisol · Luz Cardenas','crew-nu',[],0,{a:2})],
    1404:[line('Casting session room','1','Flat',1,200,{bs:'FIRM',vn:'Ripley-Grier Studios'})],
    2120:[line('Production supplies','1','Allow',1,150)],
    2210:[line('Art Department purchases','1','Allow',1,1500)],
    2410:[line('Prop purchases','1','Allow',1,350)],
    2611:[line('Camera package','RBD','Days','RW',250,{bs:'QUOTE',vn:'Lensworks Rentals',py:''}),line('Lens add-on · vintage primes','RBD','Days','RW',200,{vn:'Lensworks Rentals'})],
    2711:[line('Lighting package','RBD','Days','RW',300,{bs:'QUOTE',vn:'Grip & Glow NYC'})],
    2808:[line('Craft service','FED','Each','SD',4)],
    2811:[line('Grip truck add-ons','1','Flat',1,400,{vn:'Grip & Glow NYC'})],
    2901:[...person(2901,'Sound Mixer · Omar Haddad','crew-nu',['OUTSIDE CREW'],350)],
    2701:[...person(2701,'Gaffer · Jo Kim','crew-nu',['OUTSIDE CREW'],300)],
    2910:[line('Sound expendables','1','Allow',1,120)],
    3010:[line('Wardrobe purchases','1','Allow',1,400)],
    3110:[line('Makeup & hair kit','1','Flat',1,'')],
    3306:[line('Cargo van','SD','Days',1,150,{vn:'Zip Van Rental'})],
    3307:[line('Gas','SD','Days',1,24)],
    3312:[line('Tolls','SD','Days',1,'')],
    3406:[line('Orchard · site fee','SD','Days',1,400,{bs:'QUOTE',vn:'Hollow Creek Orchard'}),line('Farmhouse · site fee','2','Days',1,250,{vn:'Hollow Creek Orchard'}),line('Farm stand','1','Days',1,'',{vn:'Route 94 Farm Stand'})],
    3407:[line('Town of Warwick film permit · fee waived','1','Flat',1,0,{bs:'FIRM'})],
    3409:[line('Location 2 · parking','1','Days',1,'')],
    3416:[line('Catered lunch','FED','Each','SD',15,{vn:'Warwick Valley Kitchen'})],
    3505:[line('First aid & PPE','1','Flat',1,80)],
    4010:[line('Edit drives','2','Each',1,150)],
    4105:[line('Music licensing','1','Allow',1,500)],
    4303:[line('Sound mix package','1','Flat',1,1200,{bs:'ESTIMATE',vn:'Ninth Street Sound'})],
    4402:[line('Color grade','1','Flat',1,600,{bs:'ESTIMATE'})],
    5003:[line('Festival submissions','6','Each',1,60)]};
    return {A}}
  function linesV1(){const L=lines();L.A[2210]=[line('Art Department purchases','1','Allow',1,1200)];L.A[3416]=[line('Catered lunch','FED','Each','SD',12,{vn:'Warwick Valley Kitchen'})];L.A[2611].splice(1,1);return L}

  function money(t0){const d=k=>dayIso(t0,k);  // k: 0 = today; shoot day 1 = −3
    const cards=[{id:'c1',name:'Producer card · Arsh Dhillon',kind:'PRODUCTION',owner:'Production',holder:'Arsh Dhillon'},
      {id:'c2',name:'Director card · Max',kind:'PERSONAL',owner:'Max Reyes',holder:'Max Reyes'},
      {id:'c3',name:'Petty cash · Leo',kind:'PETTY',owner:'Production',holder:'Leo Marsh',float:300,fdt:d(-4),num:'1'},
      {id:'c4',name:'Petty cash · Sam',kind:'PETTY',owner:'Production',holder:'Sam Cole',float:null,num:'2'}];
    const ex=[
      {id:'e1',at:1,dt:d(-20),ven:'Ripley-Grier Studios',desc:'Casting session room',acct:'1404',card:'c1',amt:200,rc:true,for:'PRODUCTION'},
      {id:'e2',at:2,dt:d(-12),ven:'Lensworks Rentals',desc:'Camera deposit',acct:'2611',card:'c1',amt:375,rc:true,dep:true,for:'CAMERA'},
      {id:'e3',at:3,dt:d(-9),ven:'Hollow Creek Orchard',desc:'Site fee · 50% at booking',acct:'3406',card:'c1',amt:1250,rc:true,for:'LOCATIONS'},
      {id:'e4',at:4,dt:d(-8),ven:'Housing Works Thrift',desc:'Walt flannels ×3, work boots',acct:'3010',card:'c2',amt:86.4,rc:true,for:'WARDROBE'},
      {id:'e5',at:5,dt:d(-8),ven:'Amazon',desc:'Picking bags ×4, orchard ladder',acct:'2410',card:'c2',amt:142.18,rc:true,for:'PROPS',retBy:d(4)},
      {id:'e6',at:6,dt:d(-7),ven:'Home Depot',desc:'Crates, burlap, stain',acct:'2210',card:'c1',amt:212.55,rc:true,for:'ART DEPARTMENT'},
      {id:'e7',at:7,dt:d(-6),ven:'Ulta Beauty',desc:'Makeup kit refills',acct:'3110',card:'c2',amt:64.9,rc:false,for:'HAIR & MAKEUP'},
      {id:'e8',at:8,dt:d(-5),ven:'Amazon',desc:'Return · one ladder',acct:'2410',card:'c2',amt:-49.99,rc:true,ret:true,for:'PROPS'},
      {id:'e9',at:9,dt:d(-5),ven:'Adobe',desc:'Premiere Pro · monthly',acct:'4010',card:'c1',amt:22.99,rc:true,for:'POST'},
      {id:'e10',at:10,dt:d(-4),ven:'Zip Van Rental',desc:'Cargo van · 5 days',acct:'3306',card:'c1',amt:750,rc:true,for:'TRANSPORTATION'},
      {id:'e11',at:11,dt:d(-11),ven:'Housing Works Thrift',desc:'June cardigan (hold)',acct:'3010',card:'c2',amt:38,rc:true,for:'WARDROBE',retBy:d(9)}];
    const vend={'Lensworks Rentals':{pays:'pickup',dep:25},'Grip & Glow NYC':{pays:'pickup'},'Hollow Creek Orchard':{pays:'booking',dep:50},'Zip Van Rental':{pays:'booking'},'Warwick Valley Kitchen':{pays:'each'},'Ninth Street Sound':{pays:'net30'},'Ripley-Grier Studios':{pays:'booking'}};
    const vp=[{id:'v1',ven:'Lensworks Rentals',acct:'2611',due:d(-4),kind:'DUE',amt:1125,terms:'Balance at pickup'},
      {id:'v2',ven:'Grip & Glow NYC',acct:'2711',due:d(-4),kind:'DUE',amt:900,terms:'At pickup',paid:'e12'},
      {id:'v3',ven:'Hollow Creek Orchard',acct:'3406',due:d(2),kind:'DUE',amt:1250,terms:'Balance on wrap'},
      {id:'v4',ven:'Lensworks Rentals',acct:'2611',due:d(4),kind:'REFUNDABLE',amt:500,terms:'Damage deposit back on return'},
      {id:'v5',ven:'Ninth Street Sound',acct:'4303',due:d(45),kind:'DUE',amt:1200,terms:'Net 30 after the mix'},
      {id:'v6',ven:'Route 94 Farm Stand',acct:'3406',due:d(1),kind:'DUE',amt:300,terms:''}];
    ex.push({id:'e12',at:12,dt:d(-4),ven:'Grip & Glow NYC',desc:'Lighting package',acct:'2711',card:'c1',amt:900,rc:true,for:'ELECTRIC'});
    // card statement lines (Producer card): most match the ledger; one charge was never entered
    const stm=[{id:'s1',card:'c1',dt:d(-12),ven:'LENSWORKS RENTALS NY',amt:375},{id:'s2',card:'c1',dt:d(-9),ven:'HOLLOW CREEK ORCHARD',amt:1250},{id:'s3',card:'c1',dt:d(-6),ven:'HOME DEPOT #6177',amt:212.55},
      {id:'s4',card:'c1',dt:d(-5),ven:'ADOBE *PREMIERE',amt:22.99},{id:'s5',card:'c1',dt:d(-3),ven:'BJS WHOLESALE #112',amt:96.4},{id:'s6',card:'c1',dt:d(-4),ven:'ZIP VAN RENTAL',amt:750},
      {id:'s7',card:'c2',dt:d(-4),ven:'AMAZON.COM REFUND',amt:-49.99}];
    const dpr={pd1a:{acct:'2808',card:'c3',for:'CATERING & CRAFTY'},pd1b:{acct:'3312',card:'c3',for:'TRANSPORTATION'},pd2a:{acct:'3416',card:'c1',for:'CATERING & CRAFTY'},pd2b:{acct:'2808',card:'c3',for:'CATERING & CRAFTY'},
      pd2c:{acct:'2410',card:'c4',for:'PROPS',retBy:d(6)},pd3a:{acct:'3416',card:'c1',for:'CATERING & CRAFTY'},pd3b:{acct:'2120',card:'c3',for:'PRODUCTION'},pd3c:{acct:'3409',card:'c3',for:'LOCATIONS'}};
    const pay={1:{rows:[{id:'pd1a',to:'Stop & Shop',what:'Craft · water, fruit, coffee',amt:'68.40',rc:'1'},{id:'pd1b',to:'Shell',what:'Gas · cargo van',amt:'41.20',rc:'1'},{id:'pd1c',to:'Warwick Valley Kitchen',what:'Lunch for 24',amt:'360',rc:'1'}]},
      2:{rows:[{id:'pd2a',to:'Warwick Valley Kitchen',what:'Lunch for 24',amt:'360',rc:'1'},{id:'pd2b',to:'Stop & Shop',what:'Craft · ice, snacks',amt:'32.75',rc:''},{id:'pd2c',to:'Tractor Supply',what:'Second cider jug (return if unused)',amt:'27.99',rc:'1'}]},
      3:{rows:[{id:'pd3a',to:'Warwick Valley Kitchen',what:'Lunch for 24',amt:'360',rc:'1'},{id:'pd3b',to:'Staples',what:'Sides & call sheet printing',amt:'18.60',rc:'1'},{id:'pd3c',to:'Village of Warwick',what:'Meter parking',amt:'12',rc:''}]}};
    dpr.pd1c={acct:'3416',card:'c1',for:'CATERING & CRAFTY'};
    const top=[{id:'t1',card:'c3',dt:d(-1),amt:101.15}];
    const fin={src:[{id:'f1',name:'Producers · personal',kind:'PERSONAL',pledged:6000,rc:[{dt:d(-30),amt:6000}]},{id:'f2',name:'NYU Production Grant',kind:'GRANT',pledged:5000,rc:[{dt:d(-14),amt:5000}]},{id:'f3',name:'Seed&Spark crowdfund',kind:'CROWDFUND',pledged:6500,rc:[{dt:d(-10),amt:4100}]},{id:'f4',name:'Hollow Creek Orchard · location in-kind',kind:'IN-KIND',pledged:500,rc:[]}]};
    return {cards,ex,vp,vend,stm,dpr,pay,top,fin}}

  // ---------- the Sequencer: Day 4 (today) has a full shooting order, so planned-shot paperwork, call sheet times and Checks have something real
  function seqSample(Q){
    const mk=(sc,sh,type,lens,rig,mv,light,act,cast,o)=>Object.assign({id:'smp'+sc+sh,sc:String(sc),sh,type,lens,rig,mv,light,act,cast,dn:[],blk:null,reh:null,tk:null,reset:'Normal',ov:null,notes:''},o||{});
    const rw=(role,fix,grip,gel,dim,mount,pwr)=>({role,fix:fix.map(([n,q])=>({n,q})),grip,gel,dim,mount,pwr});
    if(typeof lpLibDefault==='function')Q.lib=lpLibDefault();
    if(Q.lib)Object.assign(Q.lib.fix,{'650 W Tungsten Fresnel':650,'Practical bulb 60 W':60});
    Q.pwr={p1:{name:'Upstairs circuit',a:15,v:120,kind:'house',loc:'Farmhouse',set:''},p2:{name:'Porch circuit',a:15,v:120,kind:'house',loc:'Farmhouse',set:'FARMHOUSE – PORCH'}};
    Q.key={A:{turn:false,nat:false,note:"June's room, bedside lamp",rows:[rw(['Practical'],[['Practical bulb 60 W',1]],[],[],'2700K','Bedside lamp','p1'),rw(['Fill'],[['650 W Tungsten Fresnel',1]],['Muslin bounce'],['1/2 CTO'],'30%','Bounced off the ceiling, camera left','p1')]},
      B:{turn:false,nat:false,note:'Porch, toward the door',rows:[rw(['Key'],[['650 W Tungsten Fresnel',1]],['Diffusion frame'],['1/4 CTO'],'60%','Inside the screen door, as the hall light','p2'),rw(['Practical'],[['Practical bulb 60 W',1]],[],[],'2700K','Porch fixture','p2')]},
      C:{turn:true,nat:false,note:'Reverse on June, toward the yard',rows:[rw(['Key'],[['650 W Tungsten Fresnel',1]],['Flag'],['1/4 CTO'],'50%','Porch rail, camera right','p2')]}};
    [mk(6,'A',['Wide'],'35mm','Sticks',['Static'],'A','June on her childhood bed, the sale papers spread around her.',[1],{dn:[['Props','Sale papers',true],['Set dressing','Childhood room dressing']]}),
     mk(6,'B',['MCU'],'50mm','Sticks',['Push In'],'A','June reads to the last page.',[1]),
     mk(6,'C',['Insert'],'85mm','Sticks',['Static'],'A','The last page: a line waiting for her signature.',[1],{dn:[['Props','Sale papers, hero page',true]]}),
     mk(14,'A',['Wide','Two Shot'],'35mm','Sticks',['Static'],'B','Walt comes out onto the porch. June is on the steps.',[1,2]),
     mk(14,'B',['MCU','OTS'],'50mm','Sticks',['Static'],'B','Walt, over June: he holds out the orchard ledger.',[1,2],{dn:[['Props','Orchard ledger (hero)',true]]}),
     mk(14,'C',['MCU','OTS'],'50mm','Sticks',['Static'],'C','June takes the ledger; reverse.',[1,2],{tk:6,notes:'Hold on her after he goes inside.'}),
     mk(14,'D',['Insert'],'85mm','Sticks',['Static'],'B','The ledger changes hands.',[1,2],{dn:[['Props','Orchard ledger (hero)',true]]}),
     mk(14,'E',['CU'],'85mm','Handheld',['Handheld Float'],'C','June opens the ledger alone.',[1])].forEach(x=>Q.shots[x.id]=x);
    // linked script lines (lined script): non-blank lines of the scene, slugline = 0
    const NB=sc=>SCRIPT[sc].split('\n').map(l=>l.trim()).filter(Boolean);const ln=(sc,a,b)=>({a,b,t:NB(sc).slice(a,b+1)});
    Object.assign(Q.shots.smp6A,{ln:[ln(6,0,4)]});Object.assign(Q.shots.smp6B,{ln:[ln(6,2,3)]});Object.assign(Q.shots.smp6C,{ln:[ln(6,3,3)]});
    Object.assign(Q.shots.smp14A,{ln:[ln(14,0,11)]});Object.assign(Q.shots.smp14B,{ln:[ln(14,2,8)]});Object.assign(Q.shots.smp14C,{ln:[ln(14,4,9)]});Object.assign(Q.shots.smp14D,{ln:[Object.assign(ln(14,9,9),{bc:NB(14)[9].indexOf(' He squeezes')})]});Object.assign(Q.shots.smp14E,{ln:[Object.assign(ln(14,10,11),{ac:NB(14)[10].indexOf('She opens')})]});
    const sh=k=>({t:'SHOT',id:'smp'+k,ov:{},tot:null});
    Q.days[4]={call:null,rows:[{t:'BAN',label:'CREW CALL & SET UP',min:45},sh('6A'),sh('6B'),sh('6C'),sh('14A'),sh('14B'),{t:'BAN',label:'MEAL',min:45},sh('14D'),sh('14C'),sh('14E'),{t:'BAN',label:'WRAP',min:30}]};}

  // ---------- Wrap sample (Dec 11): a close date and one deadline she typed; Day 2's paperwork left a card on one
  // drive, a damaged stand knuckle and one incident, so Close-Out has something to close.
  // Post Schedule (Dec 11): the Grad film short steps with lengths typed for most (three left blank), a final screening,
  // two drives, one cut with notes, a feedback screening, two pickups, one ADR line, one VFX shot
  function postSample(h,t0){if(!window.GrovePost||!GrovePost._starter)return;const S=GrovePost._starter('Grad film short');
    const D={'Ingest & sync':2,'Assembly':10,'Rough cut':15,"Director's cut":10,'Feedback screening':1,'Fine cut':10,'Turnover':2,'Online / conform':2,'Color grade':5,'Spotting session':1,'Dialogue edit':8,'Foley & sound design':10,'Music spotting':1,'Score':15,'Final mix':4,'Final master':2,'Captions':2,'QC':1,'Masters':1};
    S.forEach(x=>{if(D[x.n]!=null)x.days=D[x.n]});
    h.put('post',{t:'post',ar:'postsch',w:['postsch'],d:{type:'Grad film short',wrapT:'',scr:dayIso(t0,150),target:15*60,steps:S,lock:{on:false,iso:'',by:'',at:0,was:null},
      drives:[{id:'dra',k:'d1',n:'Drive A · Master',who:'',where:'Edit room',chk:dayIso(t0,2)},{id:'drb',k:'d2',n:'Drive B · Backup',who:'',where:'Production office',chk:dayIso(t0,2)}],copies:2,sd:{},rx:{cam:dayIso(t0,3),snd:dayIso(t0,3)},specs:{fps:'23.976',res:'3840 × 2160'},pcs:{}}});
    const u=window.CFAccount&&CFAccount.user&&CFAccount.user();const uid=u?u.uid:'';const me=(u&&(u.displayName||u.email))||'Producer';const at=Date.now();
    h.put('pcut~smp1',{t:'pcut',ar:'postsch',w:['postsch'],d:{n:'Assembly',date:dayIso(t0,16),rt:24*60+10,link:'vimeo.com/orchard-hours/assembly',seen:'Director · Producer',ord:1,notes:[
      {id:'pn1',by:uid,bn:me,at,tc:134,t:'The pause before she climbs feels long now that the barn scene moved.',ad:false,rs:'',rb:''},
      {id:'pn2',by:uid,bn:me,at,tc:null,t:'The last two minutes land. Keep the ending as it is.',ad:true,rs:'Agreed, untouched.',rb:'Director'},
      {id:'pn3',by:'smp-dir',bn:'Director',at,tc:540,t:'Temp score still in from 9:00. Swap before the screening.',ad:false,rs:'',rb:''}]}});
    h.put('pscr~smp1',{t:'pscr',ar:'postsch',w:['postsch'],d:{n:'Class screening',date:dayIso(t0,40),time:19*60,cut:'pcut~smp1',ppl:[{id:'pp1',n:'Faculty advisor',pid:'',inv:true,came:true,ans:{}},{id:'pp2',n:'Classmate',pid:'',inv:true,came:false,ans:{}}],q:[],name:'opt'}});
    h.put('ppu~smp1',{t:'ppu',ar:'postsch',w:['postsch'],d:{n:"Insert · June's hands on the ladder",st:0,by:'smp-dir',bn:'Director',date:'',loc:'Orchard',who:[],at:at}});
    h.put('ppu~smp2',{t:'ppu',ar:'postsch',w:['postsch'],d:{n:'Wide · orchard at dawn, no cast',st:2,by:'smp-dir',bn:'Director',date:dayIso(t0,45),loc:'Orchard',who:[{n:'Camera operator',pid:''}],at:at+1}});
    h.put('padr~smp1',{t:'padr',ar:'postsch',w:['postsch'],d:{actor:'',lines:'Sc 5 · two lines under the wind',av:'',who:'',date:'',time:null}});
    h.put('pvfx~smp1',{t:'pvfx',ar:'postsch',w:['postsch'],d:{shot:'smp6A',n:'Remove the parked car at frame left',who:'',st:'To do',due:''}})}
  function wrapSample(h,t0){
    h.put('clp~sp1',{t:'clp',ar:'clear',w:['clear'],d:{n:'Village filming permit',by:'Other',kind:'Permit',locs:['Farm Stand'],days:'5',st:3,appOn:dayIso(t0,-20),apprOn:dayIso(t0,-12),from:dayIso(t0,1),to:dayIso(t0,1),at:1}});
    h.put('clp~sp2',{t:'clp',ar:'clear',w:['clear'],d:{n:'Certificate of insurance',by:'School',kind:'Insurance certificate',locs:['Orchard','Farmhouse','Farm Stand'],days:'1-5',st:3,apprOn:dayIso(t0,-14),from:dayIso(t0,-3),to:dayIso(t0,1),at:2}});
    h.put('wrap',{t:'wrap',ar:'wrap',w:['wrap'],d:{close:dayIso(t0,15),dl:[{id:'wdl1',n:'Returns receipts to the producer',d:dayIso(t0,4),done:false},{id:'wdl2',n:'Final budget to NYU',d:dayIso(t0,10),done:false}],end:{},ld:{},inc:{},un:{done:{},extra:[]}}});
    h.put('os~2',{t:'os',ar:'onset',w:['onset'],d:{takes:[],chars:{},notes:'',who:{},in:{},printed:{},camh:{},cards:{A:{A002:{chk:true,d1:true,d2:false}}},rolls:{},snd:{h:{},files:null,wish:[],by:'',t:''},
      eq:{t:{},x:[],by:{},loss:[{id:'wls1',item:'C-stand knuckle',kind:'Damaged',what:'Stripped in the wind on the hill',by:'Key Grip',t:null}]},loc:{},
      inc:[{id:'winc1',t:640,where:'Orchard, row 4',who:'Grip',what:'A grip turned an ankle on uneven ground between rows. Iced on set; kept working.',inj:'Sprained ankle (mild)',aid:'Ice pack · 2nd AD'}],skins:{},log:{},logNote:''}})}

  // ---------- Day Tracker sample: Day 4 tracked through the morning (cut off at the time the sample is made)
  function liveSample(h,t0){
    h.put('prio',{t:'prio',ar:'prio',w:['prio'],d:{pri:{smp6A:'E',smp6B:'W',smp6C:'I',smp14A:'E',smp14B:'W',smp14C:'E',smp14D:'I',smp14E:'W'},minT:{smp14C:3},
      fb:{14:'14D + 14E as one slow push-in on June'},prx:{xs14F:{id:'xs14F',sc:'14',sh:'F',act:'The porch light clicks off behind them'}}}});
    const now=t0.getHours()*60+t0.getMinutes();if(now<425)return;
    const B='b:CREW CALL & SET UP#1';
    // [key, start, finish, steps, takes [start, seconds]]
    const tk=(s0,n,len,gap)=>Array.from({length:n},(_,i)=>[s0+i*(len/60+gap),len+(i%2?-8:6)]);
    const EV=[[B,420,469],['smp6A',472,571,{b:[472,490],l:[490,526],h:[526,538]},tk(539,6,68,4.5)],['smp6B',574,606,null,tk(586,4,55,3)],
      ['smp14A',609,690,{l:[609,652]},tk(660,5,62,4)],['smp14B',693,null,{b:[693,701],l:[701,716]},tk(718,2,80,3)]];
    const st={},ban={},takes=[];let n=0;
    for(const [k,s,f,stp,T] of EV){if(s>now)break;const fin=f!=null&&f<=now;const box=k===B?ban:st;const x=box[k]={s};if(fin)x.f=f;
      if(stp){x.stp={};for(const q in stp){if(stp[q][0]>now)continue;x.stp[q]={s:stp[q][0]};if(stp[q][1]<=now)x.stp[q].f=stp[q][1]}}
      for(const [ts,len] of T||[]){if(ts+len/60>now)break;const sh=k.replace('smp','');takes.push({id:'tk'+(++n),s:k,sc:sh.replace(/\D+$/,''),sh:sh.replace(/^\d+/,''),n:takes.filter(t=>t.s===k).length+1,c:false,t:ts,len,fr:'',act:'',dir:'',note:'',cams:['A'],cm:{A:{card:'A00'+(n<10?1:2)}}})}
      if(!fin)break}
    // 6C, an If time insert, was let go this morning and is still needed (it waits on the Owed list)
    st.smp6C={ns:'need'};
    h.put('live~4',{t:'live',ar:'live',w:['live'],d:{plan:null,rows:null,sh:{},st,ban,req:null,tgt:null,tk:{}}});
    if(takes.length)h.put('os~4',{t:'os',ar:'onset',w:['onset'],d:{takes,chars:{},notes:'',who:{},in:{},printed:{},camh:{},cards:{},rolls:{},snd:{h:{},files:null,wish:[],by:'',t:''},eq:{t:{},x:[],by:{},loss:[]},loc:{},inc:[],skins:{},log:{},logNote:''}})}

  // ---------- the Storyboard (Dec 11): drawn boards for Sc 6 (approved, linked to 6A–6C), Sc 7 (drafting) and Sc 14
  // (in review); Sc 9 is marked No boards. Drawings are kept as drawing steps (grove-sbdraw.js), 1600 × 865 at 1.85 : 1.
  function boards(t0){const W=1600,Hh=865;const ink=[],K='#111111';
    const L=(x1,y1,x2,y2,w)=>({k:'line',c:K,w:w||6,a:[x1,y1,x2,y2]}),B=(x1,y1,x2,y2,w)=>({k:'box',c:K,w:w||6,a:[x1,y1,x2,y2]}),E=(x1,y1,x2,y2,w)=>({k:'ell',c:K,w:w||6,a:[x1,y1,x2,y2]});
    const F=(f,v,x,y,h)=>({k:'fig',f,v,x,y,h,c:K,w:7});
    const P=pts=>({k:'s',t:'pen',c:K,w:6,p:pts.flatMap(([x,y])=>[x,y,55])});
    const hatch=(x1,y1,x2,y2,n,dx)=>Array.from({length:n},(_,i)=>{const x=x1+(x2-x1)*i/(n-1);return {k:'s',t:'pencil',c:'#555555',w:5,p:[Math.round(x),y2,45,Math.round(x+dx),y1,60]}});
    const lay=(sk,ik)=>[{k:'photo',vis:true,op:0.5,ops:[]},{k:'sketch',vis:true,op:1,ops:sk||[]},{k:'ink',vis:true,op:1,ops:ik||[]}];
    const paper=[P([[430,690],[520,180],[1180,230],[1110,740],[430,690]]),...[0,1,2,3,4,5].map(i=>L(560+i*8,300+i*62,1060+i*6,330+i*62,4))];
    const face=[E(560,90,1040,760,7),L(690,340,770,330,5),L(860,330,940,340,5),P([[805,400],[780,500],[815,505]]),L(740,600,870,600,5),L(600,760,560,865,6),L(1000,760,1040,865,6)];
    const trees=[0,1,2,3,4,5,6,7].map(i=>E(40+i*200,190,180+i*200,330,5)).concat([0,1,2,3,4,5,6,7].map(i=>L(110+i*200,330,112+i*200,380,5)),[L(0,380,1600,370,6)]);
    const barn=[P([[820,560],[820,280],[1060,150],[1300,280],[1300,560]]),B(980,380,1120,560,6),L(0,560,1600,550,6)];
    const ladder=[L(620,700,1260,240,7),L(760,760,1380,300,7),...[0,1,2,3,4,5].map(i=>L(660+i*100,672-i*72,800+i*100,732-i*76,5)),L(0,720,1600,700,6)];
    const S6={1:lay([...hatch(0,560,1600,865,22,-60)],[L(420,0,420,560,6),L(0,560,1600,560,6),B(1040,140,1300,400,6),L(1170,140,1170,400,4),B(560,470,960,580,6),F('sit','front',780,560,420)]),
      2:lay([],paper),3:lay([...hatch(0,0,560,865,16,-200)],face),4:lay([],paper.concat([L(560,640,840,656,9)]))};
    const S7={1:lay(hatch(0,380,1600,865,24,-90),trees.concat([F('walk','front',820,620,200)])),2:lay(hatch(860,300,1300,560,14,-60),barn.concat([F('stand','side',560,640,330),L(560,420,700,330,6)])),
      3:lay([],ladder.concat([F('stand','side',1380,690,340)])),4:lay(hatch(60,300,520,760,14,-120),[P([[40,760],[180,420],[360,330],[520,440],[600,760]]),F('stand','front',1180,760,430)]),5:lay(hatch(0,0,560,865,16,-200),face)};
    const S14={1:lay([],[L(0,520,1600,520,6),B(180,120,520,520,6),L(180,620,1600,620,5),F('stand','front',520,620,430),F('sit','front',1060,780,360)]),
      2:lay([],[E(0,250,520,1000,8),F('stand','front',1080,820,520),B(1180,520,1320,600,6)]),3:lay([],[B(380,330,1220,700,7),L(800,330,800,700,5),L(300,820,560,660,8),L(1300,820,1040,660,8)])};
    const ap=[['6',S6,{1:['Sit on the bed, the sale papers around her',null],2:['The sale papers, close',null],3:['June reads',{k:'cam',d:90}],4:['The last page',null]}],
      ['7',S7,{1:['The rows at dusk',null],2:['Walt reaches the barn',{k:'subj',a:[0.38,0.6,0.5,0.48]}],3:['Walt drags the ladder toward the barn door',{k:'subj',a:[0.3,0.88,0.48,0.82]}],4:['June watches from the rows',null],5:['Closer on June',null]}],
      ['14',S14,{1:['Walt comes out onto the porch',null],2:['Walt holds out the ledger, over June',null],3:['The ledger changes hands',null]}]];
    const panels=[];for(const [sc,D0,cap] of ap)for(const n in D0)panels.push({id:`sbs${sc}_${n}`,sc,cap:cap[n][0],arrow:cap[n][1],len:sc==='7'&&n==='1'?5:3,cam:sc==='6'&&n==='3'?'in':sc==='7'&&n==='1'?'r':'',layers:D0[n],num:sc==='6'?String(n):undefined});
    const due=n=>dayIso(t0,n);
    return {sb:{sc:{'6':{st:'ap',ord:[1,2,3,4].map(n=>'sbs6_'+n)},'7':{st:'dr',due:due(3),ord:[1,2,3,4,5].map(n=>'sbs7_'+n)},'14':{st:'rv',due:due(1),ord:[1,2,3].map(n=>'sbs14_'+n)},'9':{st:'',nob:true,ord:[]}},
      kf:[{id:'kf1',p:'sbs6_1',cap:'June, the sale papers'},{id:'kf2',p:'sbs7_1',cap:'The rows at dusk'},{id:'kf3',p:'sbs7_3',cap:'Walt and the ladder'},{id:'kf4',p:'sbs14_1',cap:'The porch, night'}],cats:[],an:{film:'',sc:{}}},panels}}
  // which shots the Sc 6 panels became
  const BD={smp6A:['sbs6_1'],smp6B:['sbs6_3'],smp6C:['sbs6_2','sbs6_4']};

  // ---------- make it
  async function make(h,t0){t0=t0||new Date();const first=dayIso(t0,-3);
    // production settings: NYU student short, SAG-AFTRA Student Film Agreement, shooting upstate New York
    await h.update({places:[{country:'United States',state:'New York',city:'Warwick'}],settings:Object.assign({},h.doc.settings,{days:5,first,school:'NYU',agreement:'STUDENT',ar:'1.85',keyDates:{lock:dayIso(t0,48),deliv:dayIso(t0,96)}}),stages:Object.assign({},h.doc.stages,{dev:'done',pre:'on',phys:'on'})});
    // schedule
    const st=emptyState();st.CAST=JSON.parse(JSON.stringify(CAST));st.SCRIPTS=scriptPages();st.S=JSON.parse(JSON.stringify(SCENES));st.BOARD=JSON.parse(JSON.stringify(BOARD));st.BONE=[];
    st.DAYS={};for(let k=1;k<=5;k++)st.DAYS[k]={date:'',call:k===1?360:420,sunset:1000,crew:null};
    st.P.cal=Object.assign({start:'',week:[false,true,true,true,true,true,true],off:[],holidays:[],travel:[],city:'Warwick, NY',lat:41.2565,lng:-74.3599,events:[],deadlines:[]},st.P.cal||{},{start:first,week:[true,true,true,true,true,true,true],
      deadlines:[{id:'dl1',name:'NYU Production Book due',fixed:dayIso(t0,-10)},{id:'dl2',name:'Estimated budget uploaded to NYU',fixed:dayIso(t0,-12)},{id:'dl3',name:'Festival deadline',fixed:dayIso(t0,62)},{id:'dl4',name:'Final screening',fixed:dayIso(t0,110)}]});
    st.LOCS=JSON.parse(JSON.stringify(LOCS));
    seqSample(st.SEQ);
    for(const id in BD)if(st.SEQ.shots[id])st.SEQ.shots[id].bd=BD[id];
    await GroveBoard.seed(h,st,{sd:null});
    if(window.GrovePeople)GrovePeople.seed(h,{people:JSON.parse(JSON.stringify(PEOPLE)),ops:[{id:'op~meet',type:'Crew Meet',name:'Bushwick crew meet',address:'212 Knickerbocker Ave',near:'Bushwick, BK'}]});
    // the sample's places are made up, so an address lookup can't find them: their pins come with it (CT34)
    {const G={'hollow creek orchard warwick ny':[41.272,-74.339],'hollow creek farmhouse warwick ny':[41.2736,-74.3372],'field lot by the barn':[41.2727,-74.3383],'route 94 farm stand warwick ny':[41.2489,-74.3806],'pulloff beside the stand':[41.249,-74.3802],'st anthony community hospital warwick':[41.2606,-74.3606]};
      const m={};for(const k in G)m[k]={la:G[k][0],lo:G[k][1],at:Date.now()};h.put('geo',{t:'geo',ar:'call',w:['call'],d:{m}})}
    for(const k in LOCS)h.put('loc~'+k,{t:'loc',ar:'base',w:['sched','loc'],d:{k,s:LOCS[k]}});
    travelSample(h);
    // DPRs: days 1 and 2 approved, day 3 filled but not approved yet
    const now=Date.now();
    h.put('dpr~1',{t:'dpr',ar:'dpr',w:['dpr'],d:{appr:now-2*864e5,notes:'Lost 20 min to fog at dawn.'}});
    h.put('dpr~2',{t:'dpr',ar:'dpr',w:['dpr'],d:{appr:now-864e5,notes:'Company move ran 15 min long.'}});
    h.put('dpr~3',{t:'dpr',ar:'dpr',w:['dpr'],d:{notes:''}});
    // Day Tracker + the director's priorities (Dec 10): Day 4 is tracked up to the moment the sample is made
    liveSample(h,t0);
    wrapSample(h,t0);
    postSample(h,t0);
    // money (sensitive)
    await h.sensLoad('money');
    const M=money(t0);
    const L2=lines(),L1=linesV1();
    const bb={setup:{done:true,type:'student',theme:'#3c4650',sched:'in',name:'Orchard Hours',cap:18500},chart:{cats:{},accts:{}},
      g:{SD:5,PREP:10,WRAP:2,POST:8,EXT:3,MOVE:1,PRIN:3,PDAY:13,DAYP:0,PAID:2,UNPD:19,RBD:3,DPW:5,NIGHT:0},fr:{},items:{},
      vers:[{id:'v1',name:'Prelim v1',at:now-20*864e5,locked:true},{id:'v2',name:'Prelim v2',at:now-6*864e5}],cv:'v2',
      tier:{},cont:10,tags:[],
      risks:[{id:'k1',name:'Rain day · exteriors',acct:'SD',ch:'MED',auto:'rain'},{id:'k2',name:'Lighting package · extra day',acct:'2711',ch:'LOW',amt:330},{id:'k3',name:'Production Sound',acct:'2900',ch:'HIGH'},{id:'k4',name:'Location 2 · parking',acct:'3400',ch:'MED'}],
      rng:{2210:{lo:1200,hi:1800},4303:{lo:900,hi:1500}},
      runtime:12,
      narr:{1400:'Cast are deferred under the SAG-AFTRA Student Film Agreement; only casting costs are paid.',3400:'The orchard and farmhouse are one owner and one fee; the film permit fee is waived for a student production.'},
      vend:M.vend};
    // saved scenarios, in the Cap Solver's own lever shape
    const find=(a,d)=>(L2.A[a]||[]).find(r=>r.d===d)||{};const lens=find(2611,'Lens add-on · vintage primes'),light=find(2711,'Lighting package');
    bb.scen=[{id:'sc1',name:'Four shoot days',at:now-3*864e5,v:'v2',levers:[{id:'g:SD',kind:'g',a:'',line:null,g:'SD',from:5,to:4,label:'Shoot days'}]},
      {id:'sc2',name:'No lens add-on · 2-day lighting',at:now-2*864e5,v:'v2',levers:[{id:'drop:'+lens.id,kind:'drop',a:'2611',line:lens.id,g:null,from:null,to:null,label:'Drop '+lens.d},{id:'rbd:'+light.id,kind:'rbd',a:'2711',line:light.id,g:null,from:3,to:2,label:light.d+' · billing days'}]}];
    h.sensPut('bb','money',bb);h.sensPut('bbl~v1','money',L1);h.sensPut('bbl~v2','money',L2);
    h.sensPut('bbx','money',{cards:M.cards,ex:M.ex,vp:M.vp,dpr:M.dpr,ok:{},stm:M.stm,top:M.top,recur:{'adobe|22.99':1,'warwick valley kitchen|360':1}});
    for(const k in M.pay)h.sensPut('dprpay~'+k,'money',M.pay[k]);
    h.sensPut('bbc','money',{tc:{},draws:[{id:'d1',dt:dayIso(t0,-2),to:'3409',why:'Parking not in the budget',amt:12}],wrap:{},snaps:[{id:'n1',at:now-3*864e5,label:'Before day 1'}]});
    h.sensPut('bbf','money',M.fin);
    // Production & Set Needs: what's needed, where it stands, who has it (prices sit with the money)
    if(window.GroveNeeds&&window.GroveNYUGear){const P=n=>'pp~o'+n,D=n=>dayIso(t0,n);let k=0;
      const N=(dept,n,q,o,m)=>Object.assign({id:'nd~s'+(++k),n,q,dept,at:now+k,own:{'Props':P(17),'Set Dressing':P(16),'Wardrobe':P(18),'Hair & Makeup':P(19),'Expendables':P(5),'Set Operations':P(5),'Craft Service & Catering':P(1),'Vehicles':P(1)}[dept]||''},o,{m:m||{},acc:!(o.fresh)});
      const needs=[
        N('Props','Picking bags',4,{sc:'1, 2',src:'borrow',st:5,from:'Orchard owner',retAt:D(-3)}),
        N('Props','Ladder',1,{sc:'1, 2',src:'borrow',st:5,from:'Orchard owner',retAt:D(-3)}),
        N('Props','Supper plates',4,{sc:'3',src:'owned',st:4}),
        N('Props','Envelope from the buyer',3,{sc:'3',src:'buy',st:5},{est:6}),
        N('Props','Sale papers',2,{sc:'3, 10',src:'buy',st:5},{est:4}),
        N('Props','Coffee pot',1,{sc:'10',src:'owned',st:4}),
        N('Props','Two mugs',2,{sc:'10',src:'owned',st:4}),
        N('Props','Cash box',1,{sc:'5',src:'bar',st:4,from:'Halsey Hardware',ret:D(3)},{est:24.99,paid:24.99,card:'c2'}),
        N('Props','Price board',1,{sc:'5',src:'buy',st:5},{est:18}),
        N('Props','Cider press (practical)',1,{sc:'8',src:'rent',st:4,from:'Hudson Valley Prop House',ret:D(2)},{est:120}),
        N('Props','Jugs',6,{sc:'8',src:'buy',st:5},{est:42}),
        N('Props','Orchard ledger (hero)',1,{sc:'14',src:'buy',st:3,from:'Online order',fresh:1}),
        N('Set Dressing','Practical lamps',2,{sc:'3, 10, 14',src:'bar',st:4,from:'Halsey Hardware',brings:P(17),ret:D(3),retWho:P(17),note:'Warm bulbs. Keep the boxes and the receipt for the return.'},{est:86.4,paid:86.4,card:'c2'}),
        N('Set Dressing','Stand dressing',1,{sc:'5',src:'borrow',st:4,from:'Farm stand owner',ret:D(2)}),
        N('Set Dressing','Crates',8,{sc:'5',src:'borrow',st:4,from:'Farm stand owner',ret:D(2)}),
        N('Set Dressing','Porch rocking chairs',2,{sc:'14',src:'borrow',st:2,own:'',by:D(-2)}),
        N('Wardrobe','June · work jacket',1,{sc:'1, 2, 5',src:'buy',st:5,from:'Second Act Vintage'},{est:142.5}),
        N('Wardrobe','Walt · coveralls',2,{sc:'1, 2, 8',src:'bar',st:4,from:'Second Act Vintage',keep:1,ret:D(5)},{est:78,paid:78}),
        N('Wardrobe','Marisol · apron',1,{sc:'5',src:'buy',st:5},{est:16}),
        N('Hair & Makeup','Makeup kit restock',1,{days:'1-5',src:'buy',st:5},{est:38}),
        N('Expendables','Gaff tape, black',4,{days:'1-5',src:'buy',st:5},{est:71.96}),
        N('Expendables','Diffusion roll, 216',1,{days:'5',src:'buy',st:3,own:P(10),from:'Bowery Grip & Electric',pu:D(0),fresh:1},{est:34}),
        N('Set Operations','Pop-up tent, 10 × 10',1,{days:'1, 2',src:'rent',st:5,from:'Bowery Grip & Electric',retAt:D(-1)},{est:60}),
        N('Set Operations','Walkies',8,{days:'1-5',src:'rent',st:4,from:'Bowery Grip & Electric',ret:D(2)},{est:160}),
        N('Set Operations','Folding tables',3,{days:'1-5',src:'borrow',st:4,from:'Farmhouse owner',ret:D(2)}),
        N('Set Operations','Rain ponchos',24,{days:'1',src:'bar',st:5,from:'Halsey Hardware',retAt:D(-2)},{est:48,paid:48,refIn:D(-2)}),
        N('Set Operations','First aid kit',1,{days:'1-5',src:'owned',st:4}),
        ...[1,2,3,4,5].map(d=>N('Craft Service & Catering','Lunch · Day '+d,24,{days:String(d),src:'buy',st:d<4?5:d===4?4:3,from:'Warwick Valley Kitchen'},{est:360})),
        N('Craft Service & Catering','Crafty run',1,{days:'4-5',src:'buy',st:1,own:P(5),by:D(0),fresh:1}),
        N('Vehicles','Cargo van',1,{days:'1-5',src:'rent',st:4,from:'Greenpoint Van Co.',ret:D(2)},{est:415}),
        N('Lighting','Haze machine',1,{days:'4',src:'rent',st:4,gear:true,own:P(10),from:'Bowery Grip & Electric',ret:D(2),fresh:1},{est:45})];
      const sch=(window.GroveNYUGear||[])[0];const items=[];if(sch)for(const d in sch.depts)sch.depts[d].forEach((it,i)=>items.push(Object.assign({id:'sg'+d[0]+i,dept:d},it)));
      GroveNeeds.seed(h,{needs,cfg:{lead:{'Props':[P(17)],'Set Dressing':[P(16)],'Wardrobe':[P(18)],'Hair & Makeup':[P(19)],'Expendables':[P(5)],'Set Operations':[P(5)],'Craft Service & Catering':[P(1)],'Vehicles':[P(1)]},ign:{},gign:{},drop:[{id:'dr1',for:'Test shoot',item:'Sony FS7 M2 camera kit',out:D(-12),back:D(-10),done:true}],
        school:{id:sch.id,sheets:sch.sheets,tot:sch.tot,items,out:D(-5),back:D(4),who:P(1),got:D(-5),ret:''}}})}
    if(window.GroveClear){const P=n=>'pp~o'+n,D=n=>dayIso(t0,n);const rel=[{id:'clr~pp~c1',st:3,by:'Email',on:D(-9),so:D(-7),kept:'Paper original · Producer',col:P(5)},{id:'clr~pp~c2',st:3,by:'Email',on:D(-9),so:D(-6),kept:'Paper original · Producer',col:P(5)},{id:'clr~pp~c3',st:2,by:'Email',on:D(-5),col:P(5)},
        {id:'clr~bgs1',kind:'bg',n:'Ana Reyes',as:'Customer',days:'5',st:2,by:'Email',on:D(-2),at:1},{id:'clr~bgs2',kind:'bg',n:'Milo Reyes',as:'Customer',days:'5',minor:true,st:2,by:'Email',on:D(-2),at:2}];
      for(let i=1;i<=21;i++)if(i!==9&&i!==21)rel.push({id:'clr~dm~'+P(i),kind:'deal',st:3,on:D(-12),so:D(-10)});rel.push({id:'clr~dm~'+P(9),kind:'deal',st:2,on:D(-12)});
      const I=(id,n,kind,plan,st,sc,own,x)=>Object.assign({id:'clc~s'+id,n,kind,plan,st,sc,own:P(own),at:id},x||{});
      GroveClear.seed(h,{rel,items:[I(1,'Radio song in the kitchen','Music','License',2,'10',1,{holder:'Tall Pine Music Publishing',contact:'Dana Whitlock · licensing@tallpinemusic.example',side2:'Night Heron Records · Master',askedOn:D(-7),use:'Background · on the radio',len:'20 sec',where:'Festivals only',then:'Replace',with:'Original cue',src:'Licensed',tf:'Temp',wr:[{id:'w1',r:'Composer',n:'Mara Halverson',so:'BMI',ipi:'',sh:50},{id:'w2',r:'Composer',n:'Jonah Pike',so:'BMI',ipi:'',sh:50},{id:'w3',r:'Publisher',n:'Low Tide Songs',so:'BMI',ipi:'',sh:100}]}),
        I(2,'June’s lullaby (hummed)','Music','Original',3,'6',3,{src:'Original score',tf:'Final',wr:[{id:'w1',r:'Composer',n:'Theo Lang',so:'ASCAP',ipi:'',sh:100},{id:'w2',r:'Publisher',n:'Theo Lang Music',so:'ASCAP',ipi:'',sh:100}]}),
        I(11,'Orchard Hours (Main Theme)','Music','Original',3,'1',1,{src:'Original score',tf:'Final',wr:[{id:'w1',r:'Composer',n:'Theo Lang',so:'ASCAP',ipi:'',sh:100},{id:'w2',r:'Publisher',n:'Theo Lang Music',so:'ASCAP',ipi:'',sh:100}]}),I(3,'Feed bags in the barn','Brands & Logos','Replace',3,'8',16),I(4,'Coffee can label','Brands & Logos','Replace',3,'10',17),I(5,'Truck badge and plates','Brands & Logos','Keep out of frame',2,'12',7),
        I(6,'Family photos, kitchen wall','Artwork & Photos','Permission',3,'3, 4, 10',16,{holder:'Dale H.',where:'All media'}),I(7,'Landscape painting, June’s room','Artwork & Photos','Remove',3,'6',16),
        I(8,'Buyer’s company on the envelope','Names & Likenesses','Original',3,'3',17),I(9,'Farm stand’s own sign','Names & Likenesses','Permission',2,'5, 11',1,{holder:'Route 94 farm stand',where:'All media'}),I(10,'Sale papers','Printed & On Screen','Original',3,'6, 10',17)]})}
    if(window.GroveMusic){const Q=(id,p,u,i,o,at)=>({id:'clq~s'+id,p:'clc~s'+p,s:'main',u,i,o,at});
      GroveMusic.seed(h,{cues:[Q(1,11,'MT',0,52,1),Q(2,1,'BI',372,400,2),Q(3,2,'VV',665,708,3),Q(4,11,'ET',1360,1450,4)]})}
    if(window.GroveInfo)GroveInfo.seed(h,{st:{'pp~c1':{st:3,on:dayIso(t0,-14),got:dayIso(t0,-12)},'pp~c2':{st:3,on:dayIso(t0,-14),got:dayIso(t0,-11)},'pp~c3':{st:2,on:dayIso(t0,-9)}}});
    // Casting: who was met for each role, the sessions, the breakdown (the film is cast; second choices are kept)
    if(window.GroveCast){const D=n=>dayIso(t0,n);const R=(round,o)=>Object.assign({round,out:'',choice:'',aud:'',cb:'',on:D(-34)},o||{});
      const C=(id,name,rk,st,o,pv)=>Object.assign({id:'cand~'+id,name,roles:[rk],st:{[rk]:st},links:{},days:{}},o||{},{priv:pv||null});
      const hs=n=>({head:'drive.google.com/sample/'+n+'-headshot',reel:'vimeo.com/sample/'+n});
      GroveCast.seed(h,{cfg:{dates:{bd:D(-45),post:D(-43),aud:D(-27),cb:D(-20),offer:D(-15),reh:D(-8)},cal:{aud:true,cb:true,reh:true},
          proj:{format:'Short film · NYU graduate',genre:'Drama',union:'SAG-AFTRA Student Film Agreement',logline:'After six years away, June comes home to help her father sell the family orchard, and decides to keep it.',place:'Warwick, NY',pay:'Deferred · travel and meals provided · copy of the film',how:'Headshot, résumé and reel link to casting@orchardhours.example',by:D(-36)},
          roles:{'c:1':{size:'Lead',gender:'Female',age:'28 – 35',desc:'Left the orchard six years ago and has not been back. Guarded, practical, funnier than she lets on.',sides:'3, 10'},
            'c:2':{size:'Lead',gender:'Male',age:'60 – 70',desc:'June’s father. Has run the orchard alone since she left. Says little and means all of it.',sides:'3'},
            'c:3':{size:'Supporting',gender:'Female',age:'25 – 35',desc:'Runs the family farm stand like she owns it. Quick, warm, unsentimental about money.',req:'Comfortable driving a pickup.',sides:'5'},
            'd:Regular':{size:'Day Player',gender:'Any gender',age:'50 – 70',desc:'Has bought apples here every Saturday for thirty years and says so.',sides:'11'},'b:CUSTOMERS':{need:6}},extra:[]},
        cands:[
          C('s10','Tess Albright','c:1',R(4,{choice:1,aud:'y',cb:'y'}),{union:'SAG-AFTRA Member',home:'Clinton Hill, BK',links:hs('tess'),days:{1:'free',2:'free',3:'free',4:'free',5:'free'},pid:'pp~c1',offer:{on:D(-18),terms:'Deferred · Student Film Agreement'}},{cell:'(917) 555-0142',notes:'Found the humor without playing it. Listens.'}),
          C('s11','Nora Whitfield','c:1',R(2,{choice:2,aud:'y',cb:'m'}),{union:'SAG-AFTRA Eligible',home:'Astoria, Queens',links:hs('nora')},{cell:'(646) 555-0119'}),
          C('s12','Elise Tran','c:1',R(1,{aud:'n'}),{union:'Non-Union',home:'Jersey City, NJ',links:{head:'drive.google.com/sample/elise-headshot'}}),
          C('s20','Harold Brenner','c:2',R(4,{choice:1,aud:'y',cb:'y'}),{union:'SAG-AFTRA Member',home:'Park Slope, BK',links:hs('harold'),pid:'pp~c2',offer:{on:D(-18),terms:'Deferred · Student Film Agreement'}},{cell:'(646) 555-0188'}),
          C('s21','Frank Doyle','c:2',R(2,{choice:2,aud:'y',cb:'m'}),{union:'Non-Union',home:'Yonkers, NY',links:hs('frank')},{cell:'(914) 555-0127'}),
          C('s30','Luz Cardenas','c:3',R(4,{choice:1,aud:'y',cb:'y'}),{union:'Non-Union',home:'Corona, Queens',links:Object.assign(hs('luz'),{res:'drive.google.com/sample/luz-resume',tape:'drive.google.com/sample/marisol-sc5'}),days:{2:'free',5:'free'},pid:'pp~c3',info:{conf:'Saturday market job, mornings only'}},{cell:'(347) 555-0102',email:'luz.cardenas@example.com',notes:'Took the adjustment right away: second read was drier, funnier.'}),
          C('s31','Inés Valdez','c:3',R(2,{choice:2,aud:'y',cb:'y'}),{union:'SAG-AFTRA Eligible',home:'Jersey City, NJ',links:hs('ines'),days:{2:'free',5:'free'},form:{on:D(-28),got:D(-27),wait:4}},{cell:'(201) 555-0164',
            form:{at:now-27*864e5,n:'Orchard Hours_Audition Form_Inés Valdez.pdf',vals:{d1:'Inés Valdez',d2:'(201) 555-0164',d3:'ines.valdez@example.com',d4:'SAG-AFTRA eligible',d6:'Out of town the weekend after the shoot',d7:'Fluent Spanish, drives stick',d8:'Yes',d9:'No'}}}),
          C('s32','Camila Rojas','c:3',R(2,{choice:3,aud:'m',cb:'m'}),{union:'Non-Union',home:'Philadelphia, PA',hire:'Travels',links:{head:'drive.google.com/sample/camila-headshot',tape:'drive.google.com/sample/camila-sc5'},days:{2:'free',5:'no'}},{cell:'(215) 555-0133'}),
          Object.assign(C('s33','Dani Soto','c:3',R(1,{aud:'n'}),{union:'Non-Union',home:'Bushwick, BK',links:{head:'drive.google.com/sample/dani-headshot'}}),{roles:['c:3','d:Regular'],st:{'c:3':R(1,{aud:'n'}),'d:Regular':R(1,{aud:'m'})}}),
          C('s34','Marta Peña','c:3',R(0,{on:D(-31)}),{union:'SAG-AFTRA Member',home:'Astoria, Queens',links:hs('marta')}),
          C('s35','Sofia Marín','c:3',R(0,{out:'Passed',on:D(-29)}),{union:'Non-Union',home:'Harlem',links:{head:'drive.google.com/sample/sofia-headshot'}}),
          C('s40','Gil Ostrow','d:Regular',R(4,{choice:1,aud:'y'}),{union:'Non-Union',home:'Warwick, NY',days:{5:'free'},pid:'pp~dregular'},{cell:'(845) 555-0177'}),
          C('s41','Walter Dunn','d:Regular',R(1,{choice:2,aud:'m'}),{union:'Non-Union',home:'Goshen, NY'}),
          {id:'cand~s1',bg:true,name:'Ana Reyes',roles:['b:CUSTOMERS'],bst:'Confirmed',free:'y',home:'Sunset Park, BK',priv:{cell:'(917) 555-0151'}},
          {id:'cand~s2',bg:true,name:'Milo Reyes',roles:['b:CUSTOMERS'],bst:'Confirmed',free:'y',minor:true,home:'Sunset Park, BK',priv:{cell:'(917) 555-0151'}},
          {id:'cand~s3',bg:true,name:'Pat Lindqvist',roles:['b:CUSTOMERS'],bst:'Reached out',free:'y',home:'Warwick, NY',priv:{cell:'(845) 555-0190'}},
          {id:'cand~s4',bg:true,name:'June Park',roles:['b:CUSTOMERS'],bst:'Reached out',free:'',home:'Astoria, Queens',priv:{cell:'(646) 555-0193'}}],
        sessions:[
          {id:'cses~s1',kind:'Self-tapes',date:D(-30),start:null,end:null,slot:10,place:'Link in the invite',reader:'',sl:{a:{c:'cand~s32',rk:'c:3',inv:'Confirmed',in:'y'},b:{c:'cand~s11',rk:'c:1',inv:'Confirmed',in:'y'},c:{c:'cand~s21',rk:'c:2',inv:'Confirmed',in:'y'}}},
          {id:'cses~s2',kind:'Auditions',date:D(-27),start:600,end:780,slot:10,place:'Ripley-Grier Studios, Room 4B · 520 8th Ave',reader:'Mo Diallo',sl:{t600:{c:'cand~s10',rk:'c:1',inv:'Confirmed',in:'9:54 AM',out:'10:12 AM'},t610:{c:'cand~s12',rk:'c:1',inv:'Confirmed',in:'10:06 AM',out:'10:21 AM'},t620:{c:'cand~s20',rk:'c:2',inv:'Confirmed',in:'10:15 AM',out:'10:33 AM'},
            t640:{c:'cand~s30',rk:'c:3',inv:'Confirmed',in:'10:36 AM',out:'10:52 AM'},t650:{c:'cand~s31',rk:'c:3',inv:'Confirmed',in:'10:44 AM',out:'11:02 AM'},t680:{c:'cand~s33',rk:'c:3',inv:'Confirmed',in:'11:18 AM',out:'11:31 AM'},t700:{c:'cand~s40',rk:'d:Regular',inv:'Confirmed',in:'11:35 AM',out:'11:50 AM'},t710:{c:'cand~s41',rk:'d:Regular',inv:'Invited'}}},
          {id:'cses~s3',kind:'Callbacks',date:D(-20),start:780,end:900,slot:20,place:'Ripley-Grier Studios, Room 4B · 520 8th Ave',reader:'Mo Diallo',sl:{t780:{c:'cand~s30',rk:'c:3',w:'cand~s10',wrk:'c:1',inv:'Confirmed',in:'12:52 PM',out:'1:24 PM',note:'Easy together. Luz drives the scene, Tess lets her.'},
            t800:{c:'cand~s31',rk:'c:3',w:'cand~s10',wrk:'c:1',inv:'Confirmed',in:'1:14 PM',out:'1:42 PM',note:'Sharper, less warm.'},t820:{c:'cand~s32',rk:'c:3',w:'cand~s10',wrk:'c:1',inv:'Confirmed',in:'1:38 PM',out:'2:02 PM'},t840:{c:'cand~s20',rk:'c:2',w:'cand~s11',wrk:'c:1',inv:'Confirmed',in:'1:55 PM',out:'2:22 PM'},t860:{c:'cand~s21',rk:'c:2',w:'cand~s10',wrk:'c:1',inv:'Confirmed',in:'2:16 PM',out:'2:41 PM'}}}]})}
    // Scouting: the places looked at for each set, the reports, the tech scouts and what came out of them
    if(window.GroveScout){const D=n=>dayIso(t0,n);const P=n=>'pp~o'+n;const G=GroveScout.GROUPS;
      const report=notes=>{const r=GroveScout.newRep();for(const [k,,L] of G)r[k].forEach((l,i)=>{const v=(notes[k]||[])[i];if(v===undefined){l.s='ok';return}if(v===null){l.s='';return}if(Array.isArray(v)){l.s='p';l.n=v[0]}else{l.s='ok';l.n=v}});return r};
      const FH=['FARMHOUSE – KITCHEN','FARMHOUSE – JUNE\'S ROOM','FARMHOUSE – PORCH'],OR=['ORCHARD – ROWS','ORCHARD – HILLTOP','ORCHARD – BARN','BARN'];
      const C=(id,name,stage,sets,o)=>Object.assign({id:'scand~'+id,name,stage,sets,address:'',owner:'',free:{},rep:GroveScout.newRep(),pwr:[],ph:[]},o||{});
      GroveScout.seed(h,{cands:[
        C('s1','Hollow Creek farmhouse','Locked',FH,{loc:'Farmhouse',lockSets:FH,address:'Hollow Creek Rd, Warwick, NY',owner:'Dale H. · (845) 555-0141',free:{3:'y',4:'y'},meet:'1 hr 35 min',other:'On the same property',on:D(-48),at:'6:30 PM',who:'Arsh Dhillon · Max Reyes · Priya Kaur',
          rep:report({look:['Kitchen is the script’s kitchen','Clear the counters, swap the curtains','Microwave, smart thermostat','June’s Room = back bedroom'],frame:['Kitchen 14 × 16 ft','From the hallway door','8 ft, beams','Two windows over the sink',''],
            sound:['Quiet road, a car every few minutes','Both shut off at the unit · tested',['Dog next door barks at dusk'],'Soft: rugs and curtains','Scouted 6:30 PM'],around:['Dale will tell them','None','','Two bars · wifi in the house'],
            light:['Kitchen windows face west',['Sink windows face the road: headlights at night'],'Porch is covered',null],power:['Basement stairs, labeled','',['Porch circuit shares with the well pump'],'Generator can sit behind the barn'],
            space:['Front parlor','Upstairs bedroom','Dining room','Mudroom','Barn, tables for 24'],park:['Field lot by the barn','Side door, three steps','',null],safe:['Two: downstairs and upstairs','St. Anthony Community Hospital, Warwick','Front, side, porch','Mudroom shelf','Steep basement stairs'],
            paper:['Dale H.','NYU Location Agreement','Town of Warwick',null,'Shoes off upstairs · quiet after 10:00 PM']}),
          pwr:[{id:'w1',name:'Kitchen counter circuit',kind:'house',a:20,v:120,set:'FARMHOUSE – KITCHEN',sent:true},{id:'w2',name:'Upstairs circuit',kind:'house',a:15,v:120,set:'',sent:true},{id:'w3',name:'Porch circuit',kind:'house',a:15,v:120,set:'FARMHOUSE – PORCH',sent:true},{id:'w4',name:'Generator behind the barn',kind:'ext',a:'',v:'',set:'',sent:true}]}),
        C('s2','Pine Hill house','On Hold',FH,{address:'41 Pine Hill Rd, Chester, NY',owner:'Ruth P. · (845) 555-0166',free:{3:'y',4:'y'},meet:'1 hr 20 min',other:'25 min',on:D(-47),at:'2:00 PM',who:'Arsh Dhillon · Max Reyes',
          rep:report({frame:['Kitchen 11 × 12 ft',['No room to back up for the wide'],'','',''],around:[null,null,null,null],light:[null,null,null,null],space:['','',['No room big enough for the meal'],'',''],paper:[null,null,null,null,null]})}),
        C('s3','Applewood guesthouse','Dropped',FH.slice(0,2),{address:'8 Mill St, Florida, NY',owner:'Front desk · (845) 555-0120',free:{3:'y',4:'n'},meet:'1 hr 30 min',other:'15 min',on:D(-47),at:'4:15 PM',who:'Arsh Dhillon',
          rep:report({look:['',['Renovated: reads as a rental, not a home'],'',''],sound:['',['Ice machine in the hall'],['Guests next door'],'',''],around:[null,null,null,null],light:[null,null,null,null],power:[null,null,null,null],space:[null,null,null,null,null],paper:[null,null,null,null,null]})}),
        C('s4','Hollow Creek Orchard','Locked',OR,{loc:'Orchard',lockSets:OR,address:'Hollow Creek Orchard, Warwick, NY',owner:'Dale H. · (845) 555-0141',free:{1:'y',2:'y'},meet:'1 hr 35 min',other:'12 min to the farm stand',on:D(-48),at:'7:00 AM',who:'Arsh Dhillon · Max Reyes · Priya Kaur',
          rep:report({sound:[['Route 94 is audible from the lower rows'],'','','',''],power:['Barn, by the door','',['Barn has one 20 A circuit'],'Generator can sit behind the barn']}),pwr:[{id:'w1',name:'Barn circuit',kind:'house',a:20,v:120,set:'BARN',sent:true}]}),
        C('s5','Stony Ridge Orchard','Dropped',OR.slice(0,2),{address:'210 Ridge Rd, Pine Island, NY',owner:'Farm office · (845) 555-0155',free:{1:'n',2:'y'},meet:'1 hr 50 min',on:D(-49),at:'10:00 AM',who:'Arsh Dhillon',
          rep:report({look:[['Trees are trellised: not the orchard in the script'],'','',''],around:[null,null,null,null],light:[null,null,null,null],power:[null,null,null,null],space:[null,null,null,null,null],park:[null,null,null,null],safe:[null,null,null,null,null],paper:[null,null,null,null,null]})}),
        C('s6','Route 94 farm stand','Locked',['FARM STAND'],{loc:'Farm Stand',lockSets:['FARM STAND'],address:'Route 94 farm stand, Warwick, NY',owner:'Stand owner · (845) 555-0172',free:{2:'y',5:'y'},meet:'1 hr 40 min',other:'12 min to the orchard',on:D(-48),at:'11:30 AM',who:'Arsh Dhillon · Max Reyes · Priya Kaur',
          rep:report({sound:[['Trucks on Route 94: hold for sound'],'','','',''],look:['','','',['Stand’s own sign is in every wide']],power:['None on site',null,null,'Battery station only']})})],
        techs:[
          {id:'tscout~s1',loc:'Orchard',date:D(-27),start:'7:00 AM',who:[P(3),P(1),P(4),P(7),P(10),P(12),P(16)],also:'',notes:[
            {id:'n1',dept:'Camera',n:'Dawn on the hilltop: sun clears the ridge at 6:52 AM, be built by 6:15 AM',set:'ORCHARD – HILLTOP',fix:false,ph:[]},{id:'n2',dept:'Camera',n:'Rows run north–south: shoot Sc 1 looking south before noon',set:'ORCHARD – ROWS',fix:false,ph:[]},
            {id:'n3',dept:'Grip',n:'Dolly track won’t hold on the slope by row 9: bring wedges or go handheld',set:'ORCHARD – ROWS',fix:true,own:P(12),by:'Day 1',done:true,ph:[]},
            {id:'n4',dept:'Electric',n:'Barn has one 20 A circuit: carry the generator for Sc 8',set:'BARN',fix:true,own:P(10),by:'Day 2',done:true,ph:[]},{id:'n5',dept:'Electric',n:'Dusk argument: bounce only, no units outside',set:'ORCHARD – BARN',fix:false,ph:[]},
            {id:'n6',dept:'Sound',n:'Route 94 is audible from the lower rows: stay above row 6',set:'ORCHARD – ROWS',fix:false,ph:[]},
            {id:'n7',dept:'Art',n:'Barn door sticks: Dale to fix before Day 2',set:'BARN',fix:true,own:P(16),by:'Day 2',done:true,ph:[]},{id:'n8',dept:'Art',n:'Cider press needs cleaning, not restoring',set:'BARN',fix:false,ph:[]},
            {id:'n9',dept:'Production',n:'Company move to the farm stand: 12 min by van, field gate must be open',set:'',fix:true,own:P(4),by:'Day 2',done:true,ph:[]}]},
          {id:'tscout~s2',loc:'Farm Stand',date:D(-27),start:'11:30 AM',who:[P(3),P(1),P(4),P(7),P(14)],also:'',notes:[
            {id:'n1',dept:'Sound',n:'Hold for trucks: build two extra minutes into each setup',set:'FARM STAND',fix:false,ph:[]},{id:'n2',dept:'Art',n:'Stand owner’s sign stays up: permission in Clearances',set:'FARM STAND',fix:true,own:P(1),by:'Day 2',done:true,ph:[]},
            {id:'n3',dept:'Production',n:'Customers park across the road: cones and a PA on Day 5',set:'FARM STAND',fix:true,own:P(5),by:'Day 5',done:false,ph:[]},{id:'n4',dept:'Camera',n:'Sun is behind the stand after 2:00 PM: shoot the counter first',set:'FARM STAND',fix:false,ph:[]}]},
          {id:'tscout~s3',loc:'Farmhouse',date:D(-13),start:'5:30 PM',who:[P(3),P(1),P(4),P(7),P(10),P(14),P(16)],also:'',notes:[
            {id:'n1',dept:'Electric',n:'Porch circuit shares with the well pump: porch units go on the generator',set:'FARMHOUSE – PORCH',fix:true,own:P(10),by:'Day 4',done:false,ph:[]},{id:'n2',dept:'Grip',n:'Black out the sink windows for Sc 3: duvetyne and a frame outside',set:'FARMHOUSE – KITCHEN',fix:true,own:P(12),by:'Day 3',done:true,ph:[]},
            {id:'n3',dept:'Sound',n:'Refrigerator off during takes: a note on the door to turn it back on',set:'FARMHOUSE – KITCHEN',fix:false,ph:[]},{id:'n4',dept:'Camera',n:'June’s room fits a 35 mm from the doorway only',set:'FARMHOUSE – JUNE\'S ROOM',fix:false,ph:[]}]}],
        cfg:{fx:[{id:'f1',n:'Ask Dale to keep the dog in at dusk on Day 4',loc:'Farmhouse',own:P(1),by:'Day 4',done:false}]},
        pq:[{id:'qs1',cand:'scand~s1',name:'Kitchen counter circuit',kind:'house',a:20,v:120,loc:'Farmhouse',set:'FARMHOUSE – KITCHEN',by:'Arsh Dhillon',at:now-2*864e5},{id:'qs2',cand:'scand~s1',name:'Generator behind the barn',kind:'ext',a:0,v:120,loc:'Farmhouse',set:'',by:'Arsh Dhillon',at:now-2*864e5}]})}
    if(window.GroveSB)try{await GroveSB.seed(h,boards(t0))}catch(x){console.warn('storyboard sample',x)}
    // the Production Timeline's "Boards approved" milestone ticks itself from the Storyboard
    h.put('tl',{t:'tl',ar:'tl',w:['tl'],d:{ms:[{id:'msBoards',name:'Boards approved',stage:'pre',rule:{k:'from',a:'T',off:-10},imp:'desk',own:['Director'],auto:'boards'}],prog:null,cd:{role:'Director'}}});
    await h.flush()}

  window.GroveSample={title:'Sample · Orchard Hours',make,_data:{SCENES,CAST,BOARD,PEOPLE,LOCS,lines,money}};
})();
