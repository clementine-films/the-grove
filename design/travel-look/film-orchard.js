// The film this mock shows. This copy is Orchard Hours, the live site's own sample. FILM=<a file like this one> OUT=<folder> python3 build.py builds the same mock with another film.
// ---------- data: the live sample's days (read from the running sample) + Day 1's plan as the live engine worked it out on the harness's stress day
const DAYS0={"1":{"date":"Thursday, Dec 17","short":"Dec 17","onset":360,"wrap":840,"rel":870,"cast":[{"ck":"1","name":"Tess Albright","ch":"JUNE","call":375,"rel":840},{"ck":"2","name":"Hal Brenner","ch":"WALT","call":465,"rel":630},{"ck":"3","name":"Luz Cardenas","ch":"MARISOL","call":630,"rel":765}]},
 "2":{"date":"Friday, Dec 18","short":"Dec 18","onset":420,"wrap":880,"rel":910,"locs":["Orchard","Farm Stand"],"move":705,"n":24},
 "3":{"date":"Saturday, Dec 19","short":"Dec 19","onset":420,"wrap":840,"rel":870,"locs":["Farmhouse"],"n":23},
 "4":{"date":"Sunday, Dec 20","short":"Dec 20","onset":420,"wrap":928,"rel":958,"locs":["Farmhouse"],"n":23},
 "5":{"date":"Monday, Dec 21","short":"Dec 21","onset":420,"wrap":720,"rel":750,"locs":["Farm Stand"],"n":25}};
const LOCS0={"Orchard":{"address":"Hollow Creek Orchard, Warwick, NY","hosp":"St. Anthony Community Hospital, Warwick","parking":"Field lot by the barn","backup":{"n":"Stony Ridge Orchard","a":"Stony Ridge Rd, Warwick, NY","x":180,"y":150}},
 "Farmhouse":{"address":"Hollow Creek farmhouse, Warwick, NY","hosp":"St. Anthony Community Hospital, Warwick","parking":"Field lot by the barn","backup":{"n":"Pine Hill House","a":"Pine Hill Rd, Warwick, NY","x":520,"y":190}},
 "Farm Stand":{"address":"Route 94 farm stand, Warwick, NY","hosp":"St. Anthony Community Hospital, Warwick","parking":"Pull-off beside the stand"},
 "Laundromat":{"address":"512 Flatbush Ave, Brooklyn","hosp":"NYC Health + Hospitals / Kings County","parking":"Street parking, Flatbush Ave"}};
// people (the sample's crew and cast; homes as the stress day set them)
const PP={max:{n:'Max Reyes',r:'Director',home:'Williamsburg, BK'},arsh:{n:'Arsh Dhillon',r:'Producer',home:'Fort Greene, BK',dr:1},nell:{n:'Nell Park',r:'Producer',home:'Bed-Stuy, BK'},
 leo:{n:'Leo Marsh',r:'1st AD',home:'Bushwick, BK',dr:1},ivy:{n:'Ivy Chen',r:'2nd AD',home:'Clinton Hill, BK'},ruth:{n:'Ruth Okafor',r:'Script Supervisor',home:'Flatbush, BK'},
 priya:{n:'Priya Kaur',r:'DP',addr:'112 Gates Av, Brooklyn',home:'Ridgewood, Queens',dr:1},dev:{n:'Dev Shah',r:'1st AC',home:'Crown Heights, BK',dr:1},kai:{n:'Kai Moreno',r:'2nd AC',home:'Sunset Park, BK'},
 jo:{n:'Jo Kim',r:'Gaffer',home:'Ridgewood, Queens'},theo:{n:'Theo Vance',r:'Electrician',home:'Greenpoint, BK'},sal:{n:'Sal Romero',r:'Key Grip',home:'Bushwick, BK',dr:1},
 nia:{n:'Nia Brooks',r:'Grip',home:'Crown Heights, BK'},omar:{n:'Omar Haddad',r:'Sound Mixer',home:'Bushwick, BK'},lena:{n:'Lena Fox',r:'Boom Operator',home:'Astoria, Queens'},
 ada:{n:'Ada Quinn',r:'Production Designer',home:'Park Slope, BK'},sam:{n:'Sam Cole',r:'Prop Master',home:'Crown Heights, BK',dr:1},wren:{n:'Wren Ali',r:'Costume Designer',home:'Bed-Stuy, BK'},
 bea:{n:'Bea Lindqvist',r:'Key Makeup',home:'Bed-Stuy, BK'},gus:{n:'Gus Patel',r:'Driver',home:'Jamaica, Queens',dr:1},mo:{n:'Mo Diallo',r:'Production Assistant',home:'Bushwick, BK'},
 tess:{n:'Tess Albright',r:'Cast · JUNE',home:'Prospect Park S',cast:1},harold:{n:'Hal Brenner',r:'Cast · WALT',home:'Park Slope, BK',cast:1},luz:{n:'Luz Cardenas',r:'Cast · MARISOL',home:'Windsor Terrace, BK',cast:1,minor:1}};
const DAYPP={1:['max','arsh','nell','leo','priya','dev','kai','jo','sal','nia','omar','sam','wren','bea','mo','tess','harold','luz'],
 2:['max','arsh','nell','leo','ivy','ruth','priya','dev','kai','jo','theo','sal','nia','omar','lena','ada','sam','wren','bea','gus','mo','tess','harold','luz'],
 3:['max','arsh','nell','leo','ivy','ruth','priya','dev','kai','jo','theo','sal','nia','omar','lena','ada','sam','wren','bea','gus','mo','tess','harold'],
 4:['max','arsh','nell','leo','ivy','ruth','priya','dev','kai','jo','theo','sal','nia','omar','lena','ada','sam','wren','bea','gus','mo','tess','harold'],
 5:['max','arsh','nell','leo','ivy','ruth','priya','dev','kai','jo','theo','sal','nia','omar','lena','ada','sam','wren','bea','gus','mo','tess','harold','luz']};
const MEAL={1:[630,675],2:[745,790],3:[690,735],4:[751,796],5:[675,720]};
const CALL1={bea:315,tess:375,harold:465,luz:630};
const GEAR_GROUPS=['Props','Camera','Grip','Electric','Sound','Hair & Makeup','Wardrobe'];
// Day 1: the plan (stops: k start|pick|meet|set|drop|home; leg [minutes|null, mode])
const PLAN1={meet:{name:'Nostrand Av',addr:'Nostrand Av & Fulton St',near:'Bed-Stuy, BK'},li:15,lo:30,
 mvMeet:{name:'Grand Army Plaza',addr:'Grand Army Plaza',near:'Prospect Heights, BK'},sets:[{name:'Orchard'},{name:'Laundromat'}],moveAt:630,
 veh:[
  {id:'v1',name:'Rideshare',kind:'Rideshare',seats:1,color:'#2f5d8a',reimb:true,driver:null,skip:true,
   in:[{k:'start',p:'Bea’s home',near:'Bed-Stuy, BK',who:['bea'],tags:['Hair & Makeup']},{k:'set',set:1,leg:[35,'Drive'],tags:['Hair & Makeup']}]},
  {id:'v2',name:'Cargo Van',kind:'Rental',seats:2,color:'#bd5103',driver:'sal',rent:{house:'Atlantic Van Rentals',addr:'640 Atlantic Ave, Brooklyn',open:420,close:1080,first:1,last:5,pick:'before',ret:'after'},
   in:[{k:'start',p:'Sal’s home',near:'Bushwick, BK',who:['sal'],tags:['Grip']},{k:'pick',p:'Nostrand Av & Fulton St',who:['jo'],tags:['Electric'],leg:[12,'Drive']},{k:'meet',leg:[8,'Drive']},{k:'set',set:1,leg:[10,'Drive'],tags:['Electric','Grip']}],
   mv:[{k:'start',set:1,who:['jo','sal'],tags:['Electric','Grip']},{k:'set',set:2,leg:[25,'Drive'],tags:['Electric','Grip']}],
   home:[{k:'start',set:2,who:['jo','sal'],tags:['Electric','Grip']},{k:'drop',p:'Nostrand Av & Fulton St',who:['jo'],tags:['Electric'],leg:[15,'Drive']},{k:'home',p:'Sal’s home',near:'Bushwick, BK',tags:['Grip'],leg:[12,'Drive']}]},
  {id:'v3',name:'SUV',kind:'Personal',seats:5,color:'#3f7a4a',driver:'priya',skip:true,
   in:[{k:'start',p:'Priya’s home',near:'Ridgewood, Queens',who:['priya'],tags:['Camera']},{k:'pick',p:'Franklin Av–Eastern Pkwy',who:['dev'],leg:[10,'Drive']},{k:'pick',p:'Williamsburg, BK',who:['max'],leg:[12,'Drive']},{k:'set',set:1,leg:[13,'Drive'],tags:['Camera']}],
   mv:[{k:'start',set:1,who:['max','priya','dev'],tags:['Camera']},{k:'set',set:2,leg:[25,'Drive'],tags:['Camera']}],
   home:[{k:'start',set:2,who:['max','priya','dev'],tags:['Camera']},{k:'drop',p:'Williamsburg, BK',who:['max'],tags:['Camera'],leg:[18,'Drive']},{k:'drop',p:'Franklin Av–Eastern Pkwy',who:['dev'],leg:[12,'Drive']},{k:'home',p:'Priya’s home',near:'Ridgewood, Queens',leg:[10,'Drive']}]},
  {id:'v4',name:'Sedan',kind:'Personal',seats:4,color:'#7a3f7a',driver:'arsh',skip:true,leave:415,
   in:[{k:'start',p:'Arsh’s home',near:'Fort Greene, BK',who:['arsh']},{k:'pick',p:'Windsor Terrace, BK',who:['luz'],leg:[10,'Drive']},{k:'pick',p:'Prospect Park S',who:['tess'],leg:[10,'Drive']},{k:'set',set:1,leg:[null,'Drive']}],
   mv:[{k:'start',set:1,who:['tess','luz','arsh'],tags:[]},{k:'set',set:2,leg:[25,'Drive']}],
   home:[{k:'start',set:2,who:['tess','luz','arsh']},{k:'drop',p:'Prospect Park S',who:['tess'],leg:[10,'Drive']},{k:'drop',p:'Windsor Terrace, BK',who:['luz'],leg:[8,'Drive']},{k:'home',p:'Arsh’s home',near:'Fort Greene, BK',leg:[10,'Drive']}]}],
 own:{in:[{id:'g1',mode:'Subway',to:'meet',tags:['Wardrobe','Sound'],ppl:[['nell',35],['wren',35],['leo',30],['omar',30],['mo',30],['nia',25],['sam',25],['kai',null]],after:[14,'Subway']},
          {id:'g2',mode:'Subway',to:'set',ppl:[['harold',30]]}],
      mv:[{id:'g3',mode:'Subway',to:'mvmeet',tags:['Sound','Wardrobe','Hair & Makeup'],ppl:[['nell',20],['leo',20],['kai',20],['nia',20],['omar',20],['sam',20],['wren',20],['bea',20],['mo',20]],first:[20,'Subway'],after:[15,'Walk']}],
      home:[{id:'g4',mode:'Subway',to:'home',tags:['Sound','Wardrobe','Hair & Makeup'],ppl:[['harold',25,630],['nell',40],['leo',35],['kai',25],['nia',30],['omar',35],['sam',30],['wren',40],['mo',35]]}]},
 un:{in:[],mv:[],home:['bea']},
 err:[{id:'e1',ph:'in',what:'Crafty Pickup',who:['mo'],from:'Mo’s home · Bushwick, BK',t:285,where:'Nostrand Av deli',lg1:[15,'Walk'],back:'Walk',lg2:[5,'Walk'],to:'Crew Meet · Nostrand Av'}],
 gear:{'Props':['',''],'Camera':['priya','max'],'Grip':['sal','sal'],'Electric':['jo','jo'],'Sound':['omar','omar'],'Hair & Makeup':['bea',''],'Wardrobe':['wren','wren']},
 change:{veh:'v4',typed:415,forT:420,need:'arsh',needT:360,fix:355}};
const ROUTE_NOTES={'Nostrand Av→Orchard':'Take Fulton to the BQE; the barn gate is the second left after the farm sign.'};
// the Map: positions on the drawn street map (0–1000 × 0–620), Day 1
const MAP1={pins:[{k:'s1',set:1,x:300,y:250},{k:'s2',set:2,x:690,y:360},{k:'meet',t:'meet',x:470,y:180},{k:'mvmeet',t:'meet2',x:760,y:250},{k:'pick',t:'pickup',x:430,y:130},{k:'b1',bk:1,x:180,y:150}],
 places:[{id:'hosp',ty:'hosp',name:'St. Anthony Community Hospital',addr:'15 Maple Ave, Warwick, NY',from:'loc',x:1060,y:120},{id:'park',ty:'park',name:'Field lot by the barn',addr:'Hollow Creek Orchard, Warwick, NY',from:'loc',x:250,y:310},
  {id:'lunch',ty:'lunchp',name:'Barn kitchen',addr:'1830 Orchard Rd, Warwick, NY',day:1,x:350,y:290},{id:'base',ty:'base',name:'Barn yard',addr:'Hollow Creek Orchard, Warwick, NY',from:'ops',x:205,y:255},{id:'bath',ty:'bath',name:'Laundromat restroom',addr:'512 Flatbush Ave, Brooklyn',day:1,x:720,y:400}],
 lunch:'s1',base:null};
// what each department needs that day (Production & Set Needs), carried where its Gear row says
const NEEDS={1:{Props:['Picking bags','Ladder','Picking bag'],Camera:['Camera package','Prime lenses'],Grip:['C-stands','Apple boxes','Sandbags'],Electric:['Battery lights'],Sound:['Sound cart','8 walkies'],'Hair & Makeup':['Makeup kit'],Wardrobe:['June’s work coat','Walt’s cap']},
 2:{Props:['Cider press (practical)','Jugs','Cash box','Price board']},3:{Props:['Coffee pot','Two mugs','Sale papers','Buckets','40 lb apples','Supper plates']},4:{Props:['Sale papers','Orchard ledger (hero)']},5:{Props:['Cash box']}};
const FILM={streets:['Fulton St','Nostrand Ave','Flatbush Ave'],head:'Sample · Orchard Hours',last:5,dirI:'MR',open:1,open2:4,pickup:'Nostrand Av & Fulton St',best:{Camera:['max','priya']},parks:[['loc','Field Lot by the Barn ↗ Locations'],['map:park2','Pacific St Lot · This Day’s Map']],
 legs:{'meet>s1':[10,'Drive'],'s1>s2':[25,'Drive'],'mvmeet>s2':[15,'Walk']},used2:'Nostrand Av',lastUsed:'Dec 17',pers:'tess',
 ops:[['nos','Nostrand Av','Nostrand Av & Fulton St','Crew Meet'],['gap','Grand Army Plaza','Grand Army Plaza','Crew Meet'],['pac','Pacific St Lot','Pacific St','Crew Parking']],
 home:{by:'priya',ops:0},noAd:['ada','AQ'],
 see:[['s1','Dec 17 · Day 1 Planned'],['s4','Dec 20 · The Sample'],['home','Day 1 · Crew Meet at a Home (Example)'],['homev','The Same · Ada Quinn, No Contact Info'],['dir','Max Reyes · Director (View Only)'],['blank','A Blank Production']]};
const HOSPAD='15 Maple Ave, Warwick, NY';
const CC1=315;
