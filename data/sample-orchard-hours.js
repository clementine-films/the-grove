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
    2:mkSc('EXT','DAY','ORCHARD – ROWS','Orchard',6,[1],'June climbs a ladder alone and fills a bag, badly.',{pace:'B · Simple',d:{'Props':'Ladder, picking bag'}}),
    3:mkSc('INT','NIGHT','FARMHOUSE – KITCHEN','Farmhouse',7,[1,2],'Over cold supper Walt says the buyer called again. June doesn\'t answer.',{d:{'Props':'Supper plates, envelope from the buyer'}}),
    4:mkSc('INT','DAY','FARMHOUSE – KITCHEN','Farmhouse',5,[2],'Walt sorts bruised apples into buckets by the sink.',{pace:'B · Simple',d:{'Props':'Buckets, 40 lb apples'}}),
    5:mkSc('EXT','DAY','FARM STAND','Farm Stand',6,[1,3],'Marisol runs the stand like she owns it. June learns the prices.',{d:{'Props':'Cash box, price board','Set dressing':'Stand dressing, crates'}}),
    6:mkSc('INT','NIGHT','FARMHOUSE – JUNE\'S ROOM','Farmhouse',4,[1],'June reads the sale papers in her childhood bed.',{reh:'Static',pace:'B · Simple',d:{'Props':'Sale papers'}}),
    7:mkSc('EXT','DUSK','ORCHARD – BARN','Orchard',8,[1,2],'Father and daughter argue outside the barn as the light goes.',{pace:'E · Demanding',snote:'Dusk only.',d:{'Light / weather':'Dusk window'}}),
    8:mkSc('INT','DAY','BARN','Orchard',7,[2,3],'Walt shows Marisol the old cider press. She asks what it\'s worth.',{d:{'Props':'Cider press (practical), jugs'}}),
    9:mkSc('EXT','MAGIC HOUR','ORCHARD – ROWS','Orchard',5,[1],'June picks alone, faster now.',{reh:'Through once',pace:'A · Rehearsed'}),
    10:mkSc('INT','MORNING','FARMHOUSE – KITCHEN','Farmhouse',9,[1,2],'June makes coffee for two. She tells him she isn\'t signing.',{d:{'Props':'Coffee pot, two mugs, sale papers'}}),
    11:mkSc('EXT','DAY','FARM STAND','Farm Stand',7,[1,3],'A sellout Saturday. Marisol and June close the stand together.',{bg:6,d:{'Background':'6 customers','Props':'Cash box'}}),
    12:mkSc('INT','DAY','TRUCK – MOVING','Farm Stand',4,[1,2],'Driving the last crates to the stand, neither speaks, then both laugh.',{rigs:['Hostess tray'],pace:'E · Demanding',d:{'Vehicles':'Walt\'s pickup (picture car)'}}),
    13:mkSc('EXT','DAWN','ORCHARD – HILLTOP','Orchard',6,[1],'June watches the sun come up over the trees she is keeping.',{reh:'Static',pace:'A · Rehearsed',snote:'Roll at sunrise.'}),
    14:mkSc('INT','NIGHT','FARMHOUSE – PORCH','Farmhouse',8,[1,2],'On the porch, Walt hands June the orchard ledger.',{d:{'Props':'Orchard ledger (hero)'}})};
  const CAST={1:{ch:'JUNE',actor:'Tess Albright'},2:{ch:'WALT',actor:'Harold Brenner'},3:{ch:'MARISOL',actor:'Luz Cardenas'}};
  const day=list=>[{t:'DAY'},{t:'PREP',label:'Crew call → first shot'},...list.slice(0,2).map(sc=>({t:'STRIP',sc})),{t:'MEAL',label:'MEAL'},...list.slice(2).map(sc=>typeof sc==='object'?sc:({t:'STRIP',sc})),{t:'WRAP',label:'Last shot → wrap'},{t:'END'}];
  const BOARD={1:day([13,1,2,9]),2:day([8,7,{t:'MOVE',label:'COMPANY MOVE: Orchard → Farm Stand',ovr:40},5]),3:day([10,4,3]),4:day([6,14]),5:day([11,12])};
  // the move belongs after the barn scenes on day 2
  BOARD[2]=[{t:'DAY'},{t:'PREP',label:'Crew call → first shot'},{t:'STRIP',sc:8},{t:'STRIP',sc:7},{t:'MOVE',label:'COMPANY MOVE: Orchard → Farm Stand',ovr:40},{t:'MEAL',label:'MEAL'},{t:'STRIP',sc:5},{t:'WRAP',label:'Last shot → wrap'},{t:'END'}];

  // ---------- people (crew of 21 + 3 cast = 24 fed a day)
  const crew=[
    ['Arsh','PRODUCTION','Producer','Fort Greene, BK'],['Nell Park','PRODUCTION','Producer','Bed-Stuy, BK'],['Max Reyes','PRODUCTION','Director','Williamsburg, BK'],
    ['Leo Marsh','PRODUCTION','1st AD','Bushwick, BK'],['Ivy Chen','AD DEPARTMENT','2nd AD','Astoria, Queens'],['Ruth Okafor','SCRIPT','Script Supervisor','Harlem'],
    ['Priya Kaur','CAMERA','DP','Ridgewood, Queens'],['Dev Shah','CAMERA','1st AC','Bushwick, BK'],['Kai Moreno','CAMERA','2nd AC','Sunset Park, BK'],
    ['Jo Kim','ELECTRIC','Gaffer','Ridgewood, Queens'],['Theo Vance','ELECTRIC','Electrician','Greenpoint, BK'],['Sal Romero','GRIP','Key Grip','Bushwick, BK'],['Nia Brooks','GRIP','Grip','Crown Heights, BK'],
    ['Omar Haddad','SOUND','Sound Mixer','Bushwick, BK'],['Lena Fox','SOUND','Boom Operator','Flatbush, BK'],
    ['Ada Quinn','ART DEPARTMENT','Production Designer','Fort Greene, BK'],['Sam Cole','PROPS','Prop Master','Crown Heights, BK'],
    ['Wren Ali','WARDROBE','Costume Designer','Bed-Stuy, BK'],['Bea Lindqvist','HAIR & MAKEUP','Key Makeup','Bed-Stuy, BK'],
    ['Gus Patel','TRANSPORTATION','Driver','Jackson Heights, Queens'],['Mo Diallo','PRODUCTION','Production Assistant','Bushwick, BK']];
  const PEOPLE=crew.map(([name,dept,title,hood],i)=>({id:'pp~o'+(i+1),kind:'crew',name,roles:[{dept,title,o:i}],start:{m:'hood',v:hood},drives:i%3?'no':'yes',book:'Confirmed',contact:{cell:`(917) 555-01${pad(i+10)}`}}))
    .concat([{id:'pp~c1',kind:'cast',ck:'1',name:'Tess Albright',union:'SAG-AFTRA Member',start:{m:'hood',v:'Clinton Hill, BK'},drives:'no',book:'Confirmed',contact:{cell:'(917) 555-0142'}},
      {id:'pp~c2',kind:'cast',ck:'2',name:'Harold Brenner',union:'SAG-AFTRA Member',start:{m:'hood',v:'Park Slope, BK'},drives:'yes',book:'Confirmed',contact:{cell:'(646) 555-0188'}},
      {id:'pp~c3',kind:'cast',ck:'3',name:'Luz Cardenas',union:'Non-Union',start:{m:'hood',v:'Corona, Queens'},drives:'no',book:'Confirmed',contact:{cell:'(347) 555-0102'}}]);
  const LOCS={Orchard:{address:'Hollow Creek Orchard, Warwick, NY',hosp:'St. Anthony Community Hospital, Warwick',parking:'Field lot by the barn',contact:'Dale H. · (845) 555-0141',rel:'Signed',stage:'Locked'},
    Farmhouse:{address:'Hollow Creek farmhouse, Warwick, NY',hosp:'St. Anthony Community Hospital, Warwick',stage:'Locked',rel:'Signed'},
    'Farm Stand':{address:'Route 94 farm stand, Warwick, NY',hosp:'St. Anthony Community Hospital, Warwick',stage:'Locked',rel:'Sent'}};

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
    const cards=[{id:'c1',name:'Producer card · Arsh',kind:'PRODUCTION',owner:'Production',holder:'Arsh'},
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
      {id:'s4',card:'c1',dt:d(-5),ven:'ADOBE *PREMIERE',amt:22.99},{id:'s5',card:'c1',dt:d(-3),ven:'BJS WHOLESALE #112',amt:96.4},{id:'s6',card:'c1',dt:d(-4),ven:'ZIP VAN RENTAL',amt:750}];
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
    Q.pwr={p1:{name:'Upstairs circuit',a:15,v:120},p2:{name:'Porch circuit',a:15,v:120}};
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
    const sh=k=>({t:'SHOT',id:'smp'+k,ov:{},tot:null});
    Q.days[4]={call:null,rows:[{t:'BAN',label:'CREW CALL & SET UP',min:45},sh('6A'),sh('6B'),sh('6C'),sh('14A'),sh('14B'),{t:'BAN',label:'MEAL',min:45},sh('14D'),sh('14C'),sh('14E'),{t:'BAN',label:'WRAP',min:30}]};}

  // ---------- make it
  async function make(h,t0){t0=t0||new Date();const first=dayIso(t0,-3);
    // production settings: NYU student short, SAG-AFTRA Student Film Agreement, shooting upstate New York
    await h.update({places:[{country:'United States',state:'New York',city:'Warwick'}],settings:Object.assign({},h.doc.settings,{days:5,first,school:'NYU',agreement:'STUDENT'}),stages:Object.assign({},h.doc.stages,{dev:'done',pre:'on',phys:'on'})});
    // schedule
    const st=emptyState();st.CAST=JSON.parse(JSON.stringify(CAST));st.S=JSON.parse(JSON.stringify(SCENES));st.BOARD=JSON.parse(JSON.stringify(BOARD));st.BONE=[];
    st.DAYS={};for(let k=1;k<=5;k++)st.DAYS[k]={date:'',call:k===1?360:420,sunset:1000,crew:null};
    st.P.cal=Object.assign({start:'',week:[false,true,true,true,true,true,true],off:[],holidays:[],travel:[],city:'Warwick, NY',lat:41.2565,lng:-74.3599,events:[],deadlines:[]},st.P.cal||{},{start:first,week:[true,true,true,true,true,true,true],
      deadlines:[{id:'dl1',name:'NYU Production Book due',fixed:dayIso(t0,-10)},{id:'dl2',name:'Estimated budget uploaded to NYU',fixed:dayIso(t0,-12)}]});
    st.LOCS=JSON.parse(JSON.stringify(LOCS));
    seqSample(st.SEQ);
    await GroveBoard.seed(h,st,{sd:null});
    if(window.GrovePeople)GrovePeople.seed(h,{people:JSON.parse(JSON.stringify(PEOPLE)),ops:[{id:'op~meet',type:'Crew Meet',name:'Bushwick crew meet',address:'212 Knickerbocker Ave',near:'Bushwick, BK'}]});
    for(const k in LOCS)h.put('loc~'+k,{t:'loc',ar:'base',w:['sched','loc'],d:{k,s:LOCS[k]}});
    // DPRs: days 1 and 2 approved, day 3 filled but not approved yet
    const now=Date.now();
    h.put('dpr~1',{t:'dpr',ar:'dpr',w:['dpr'],d:{appr:now-2*864e5,notes:'Lost 20 min to fog at dawn.'}});
    h.put('dpr~2',{t:'dpr',ar:'dpr',w:['dpr'],d:{appr:now-864e5,notes:'Company move ran 15 min long.'}});
    h.put('dpr~3',{t:'dpr',ar:'dpr',w:['dpr'],d:{notes:''}});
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
      GroveClear.seed(h,{rel,items:[I(1,'Radio song in the kitchen','Music','License',2,'10',1,{holder:'[PUBLISHER]',contact:'[NAME · EMAIL]',side2:'[LABEL · MASTER]',askedOn:D(-7),use:'Background · on the radio',len:'20 sec',where:'Festivals only',then:'Replace',with:'Original cue'}),
        I(2,'June’s lullaby (hummed)','Music','Original',3,'6',3),I(3,'Feed bags in the barn','Brands & Logos','Replace',3,'8',16),I(4,'Coffee can label','Brands & Logos','Replace',3,'10',17),I(5,'Truck badge and plates','Brands & Logos','Keep out of frame',2,'12',7),
        I(6,'Family photos, kitchen wall','Artwork & Photos','Permission',3,'3, 4, 10',16,{holder:'Dale H.',where:'All media'}),I(7,'Landscape painting, June’s room','Artwork & Photos','Remove',3,'6',16),
        I(8,'Buyer’s company on the envelope','Names & Likenesses','Original',3,'3',17),I(9,'Farm stand’s own sign','Names & Likenesses','Permission',2,'5, 11',1,{holder:'Route 94 farm stand',where:'All media'}),I(10,'Sale papers','Printed & On Screen','Original',3,'6, 10',17)]})}
    if(window.GroveInfo)GroveInfo.seed(h,{st:{'pp~c1':{st:3,on:dayIso(t0,-14),got:dayIso(t0,-12)},'pp~c2':{st:3,on:dayIso(t0,-14),got:dayIso(t0,-11)},'pp~c3':{st:2,on:dayIso(t0,-9)}}});
    await h.flush()}

  window.GroveSample={title:'Sample · Orchard Hours',make,_data:{SCENES,CAST,BOARD,PEOPLE,LOCS,lines,money}};
})();
