// Stress-test day for the journey board (cloud harness only, never a live account).
// Sample · Orchard Hours, Day 1 made into: 15 crew + 3 cast (one a 15-year-old with a guardian), two sets with a company move,
// cargo van with 2 seats (Key Grip + Gaffer), sedan (Producer picks up the minor and a cast member), SUV (DP picks up 1st AC + Director, Camera),
// a reimbursed rideshare before 5 AM (Key Makeup), Crew Meets at Nostrand Av (getting in) and Grand Army Plaza (company move),
// camera moving from the DP's home to the Director's. window.__jbOwn() makes the own-way variant (no vehicles).
window.__jb=async function(){const h=GroveBoard.handle();const G=GrovePeople;
  // two sets: Orchard in the morning, Laundromat after lunch
  for(const k of ['2','9'])if(S[k])S[k].loc='Laundromat';LOCS['Laundromat']=Object.assign({},LOCS['Laundromat']||{},{address:'512 Flatbush Ave, Brooklyn'});
  if(S['2'])S['2'].cast=[1,3];
  G.seed(h,{people:[],ops:[{id:'op~nos',type:'Crew Meet',name:'Nostrand Av',address:'Nostrand Av & Fulton St',near:'Bed-Stuy, BK'},{id:'op~gap',type:'Crew Meet',name:'Grand Army Plaza',address:'Grand Army Plaza',near:'Prospect Heights, BK'},{id:'op~pk',type:'Crew Parking',name:'Pacific St lot',address:'Pacific St'}]});
  await new Promise(r=>setTimeout(r,600));
  const byT=t=>{const x=G.crewRoles().find(c=>(c.r.title||'')===t);return x?x.p.id:null};
  const castId=ck=>G.castPP(ck).id;
  // Luz (MARISOL) is 15, with a guardian
  const lz=G.castPP('3');h.put(lz.id,{t:'pp',ar:'people',w:['people','call'],d:Object.assign({},lz,{id:undefined,_new:undefined,minor:true,age:'15',onset:'Carla, guardian',start:{m:'hood',v:'Windsor Terrace, BK'}})});
  const off=['2nd AD','Electrician','Production Designer','Driver','Boom Operator','Script Supervisor'].map(byT).filter(Boolean);
  const kg=byT('Key Grip'),gf=byT('Gaffer'),dp=byT('DP'),ac=byT('1st AC'),dr=byT('Director'),pr=byT('Producer'),mu=byT('Key Makeup'),so=byT('Sound Mixer'),pa=byT('Production Assistant'),wr=byT('Costume Designer');
  for(const id of [kg,pr,dp])if(id){const p=G.get(id);h.put(id,{t:'pp',ar:'people',w:['people','call'],d:Object.assign({},p,{id:undefined,drives:'yes'})})}
  await new Promise(r=>setTimeout(r,400));
  const ppl={};off.forEach(id=>ppl[id]={off:true});
  ppl[gf]={way:'pickup',veh:'van',ord:0,lk:true,pick:'Nostrand Av & Fulton St'};
  ppl[ac]={way:'pickup',veh:'suv',ord:0,lk:true,pick:'Franklin Av–Eastern Pkwy'};ppl[dr]={way:'pickup',veh:'suv',ord:1,lk:true};
  ppl[lz.id]={way:'pickup',veh:'sed',ord:0,lk:true};ppl[castId('1')]={way:'pickup',veh:'sed',ord:1,lk:true,pick:'Prospect Park S'};
  ppl[mu]={way:'pickup',veh:'ride',ord:0,lk:true,rep:'set',call:315};
  const veh=[{id:'van',name:'Cargo van',kind:'Rental',seats:2,driver:kg,start:'home',color:'#2f5d8a'},
    {id:'suv',name:'SUV',kind:'Personal',seats:5,driver:dp,start:'home',skip:true,color:'#3f7a4a'},
    {id:'sed',name:'Sedan',kind:'Personal',seats:4,driver:pr,start:'home',skip:true,color:'#7a3f7a',leave:415,lb:{dl:420}},
    {id:'ride',name:'Rideshare',kind:'Rideshare',seats:1,driver:'',reimb:true}];
  h.put('trv~1',{t:'trv',ar:'call',w:['call'],d:{meet:'op~nos',crewCall:315,ccB:360,loadIn:15,loadOut:30,mvm:{0:'op~gap'},veh,ppl,cargo:{},moves:{},
    gear:{Camera:{last:dp,ton:dr},Grip:{last:kg,ton:kg},Electric:{last:gf,ton:gf},Sound:{last:so,ton:so},'Hair & Makeup':{last:mu,ton:mu},Wardrobe:{last:wr,ton:wr}},
    err:[{id:'e1',ph:'in',what:'Crafty pickup',who:pa,where:'Nostrand Av deli',t:300,to:'Nostrand Av'},{id:'e2',ph:'mv0',what:'Lunch run',who:pa,where:'Cafe Rustica',t:610,to:'Set 2 · Laundromat'}]}});
  // remembered legs (a few left blank on purpose)
  const L={};const per=['before 7 AM','7–10 AM','10 AM–4 PM','4–7 PM','after 7 PM'];const add=(a,b,mode,m)=>{for(const p of per)L[`${a.toLowerCase()}→${b.toLowerCase()}·${mode.toLowerCase()}·${p}`]={m,at:1,a,b,mode,p}};
  const M='Nostrand Av';const hoods=['Fort Greene, BK','Williamsburg, BK','Bushwick, BK','Ridgewood, Queens','Sunset Park, BK','Crown Heights, BK','Flatbush, BK','Bed-Stuy, BK','Greenpoint, BK','Astoria, Queens','Harlem','Clinton Hill, BK','Park Slope, BK','Windsor Terrace, BK','Jackson Heights, Queens'];
  hoods.forEach((x,i)=>{if(x!=='Sunset Park, BK')add(x,M,'Subway',20+(i%4)*5);add(x,'Orchard','Subway',30+(i%3)*5);add('Laundromat',x,'Subway',25+(i%4)*5);add('Orchard',x,'Subway',30)});
  add('Bushwick, BK','Nostrand Av & Fulton St','Car',12);add('Nostrand Av & Fulton St',M,'Car',8);add(M,'Orchard','Car',10);add(M,'Orchard','Subway',14);
  add('Ridgewood, Queens','Franklin Av–Eastern Pkwy','Car',10);add('Franklin Av–Eastern Pkwy','Williamsburg, BK','Car',12);add('Williamsburg, BK','Orchard','Car',13);
  add('Fort Greene, BK','Windsor Terrace, BK','Car',10);add('Windsor Terrace, BK','Prospect Park S','Car',10);
  add('Astoria, Queens','Orchard','Car',35);add('Orchard','Laundromat','Car',25);add('Orchard','Grand Army Plaza','Subway',20);add('Grand Army Plaza','Laundromat','Walk',15);
  add('Laundromat','Bushwick, BK','Car',20);add('Laundromat','Ridgewood, Queens','Car',25);add('Laundromat','Williamsburg, BK','Car',18);add('Laundromat','Fort Greene, BK','Car',12);add('Laundromat','Windsor Terrace, BK','Car',14);add('Windsor Terrace, BK','Fort Greene, BK','Car',10);add('Laundromat',M,'Car',12);add('Laundromat','Nostrand Av & Fulton St','Car',15);add('Nostrand Av & Fulton St','Bushwick, BK','Car',12);add('Williamsburg, BK','Franklin Av–Eastern Pkwy','Car',12);add('Franklin Av–Eastern Pkwy','Ridgewood, Queens','Car',10);add('Laundromat','Prospect Park S','Car',10);add('Prospect Park S','Windsor Terrace, BK','Car',8);add('Bed-Stuy, BK','Orchard','Car',35);
  h.put('legs',{t:'legs',ar:'call',w:['call'],d:{m:L,notes:{}}});
  await new Promise(r=>setTimeout(r,800));return 'ok'};
window.__jbOwn=async function(){const h=GroveBoard.handle();const r=h.get('trv~1');const d=JSON.parse(JSON.stringify(r.d));d.veh=[];for(const k in d.ppl){if(d.ppl[k].off)continue;d.ppl[k]={}}
  h.put('trv~1',{t:'trv',ar:'call',w:['call'],d});await new Promise(r=>setTimeout(r,500));return 'ok'};

// the sample has its own travel plan since Dec 27 (CT30). The older tests were written for a sample without one, so it's taken off here; KEEPTRV=1 keeps it
if(!window.__keepTrv)(()=>{const h=GroveShell.handle();h.quiet(()=>{h.pay&&h.pay();for(const id of ['trv~1','trv~2','trv~3','trv~4','trv~5','legs'])if(h.get(id))h.remove(id);const r=h.get('cscfg');if(r){const d=JSON.parse(JSON.stringify(r.d));delete d.meet;if(Object.keys(d).length)h.put('cscfg',{t:'cscfg',ar:'call',w:['call'],d});else h.remove('cscfg')}h.pay&&h.pay()})})();
