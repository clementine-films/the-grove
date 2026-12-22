/* the elements, scenes, shoot days and script lines are the sample's. Details, quantities, what goes with what, and the ADR sessions are made up. */
const DAYS={"1": "2026-12-19", "2": "2026-12-20", "3": "2026-12-21", "4": "2026-12-22", "5": "2026-12-23"};
const CATS=[["Day Players", "#fa5252"], ["Background", "#2f9e44"], ["Stunts", "#f08c00"], ["Props", "#7048e8"], ["Wardrobe", "#0c8599"], ["Makeup & hair", "#c2255c"], ["Set dressing", "#8a6d3b"], ["Vehicles", "#e64980"], ["Animals", "#5c940d"], ["Special effects", "#1971c2"], ["Visual effects", "#12b886"], ["Sound & music", "#a0522d"], ["Special equipment", "#495057"], ["Production notes", "#868e96"], ["Intimacy", "#9c36b5"], ["Minors", "#e8590c"], ["Safety / NYU level", "#c92a2a"], ["Permit / insurance", "#364fc7"], ["Light / weather", "#e0a800"]];
const SC={"1": {"set": "Orchard – Rows", "els": ["emxycygskaz5b", "emxycygsko8t9", "emxycygskuzbm"], "day": 1}, "2": {"set": "Orchard – Rows", "els": ["emxycygsko8t9", "emxycygskay2q"], "day": 1}, "3": {"set": "Farmhouse – Kitchen", "els": ["emxycygsl1ysi", "emxycygslc95v"], "day": 3}, "4": {"set": "Farmhouse – Kitchen", "els": ["emxycygslq59d", "emxycygsl3ror"], "day": 3}, "5": {"set": "Farm Stand", "els": ["emxycygsl4hys", "emxycygslakid", "emxycygslkatf", "emxycygsld9rj"], "day": 2}, "6": {"set": "Farmhouse – June’s Room", "els": ["emxycygsl6fks"], "day": 4}, "7": {"set": "Orchard – Barn", "els": ["emxycygslive5"], "day": 2}, "8": {"set": "Barn", "els": ["emxycygslv62q", "emxycygslltou"], "day": 2}, "9": {"set": "Orchard – Rows", "els": [], "day": 1}, "10": {"set": "Farmhouse – Kitchen", "els": ["emxycygslc5h1", "emxycygslkhho", "emxycygsl6fks"], "day": 3}, "11": {"set": "Farm Stand", "els": ["emxycygsl1hse", "emxycygslxt1c", "emxycygsl4hys"], "day": 5}, "12": {"set": "Truck – Moving", "els": ["emxycygsldi63"], "day": 5}, "13": {"set": "Orchard – Hilltop", "els": [], "day": 1}, "14": {"set": "Farmhouse – Porch", "els": ["emxycygslf132"], "day": 4}};
const EL=[{"id": "emxycygskaz5b", "cat": "Props", "n": "Picking bags", "q": 1}, {"id": "emxycygsko8t9", "cat": "Props", "n": "Ladder", "q": 1}, {"id": "emxycygskuzbm", "cat": "Light / weather", "n": "Overcast is fine", "q": 1}, {"id": "emxycygskay2q", "cat": "Props", "n": "Picking bag", "q": 1}, {"id": "emxycygsl1ysi", "cat": "Props", "n": "Supper plates", "q": 1}, {"id": "emxycygslc95v", "cat": "Props", "n": "Envelope from the buyer", "q": 1}, {"id": "emxycygslq59d", "cat": "Props", "n": "Buckets", "q": 1}, {"id": "emxycygsl3ror", "cat": "Props", "n": "40 lb apples", "q": 1}, {"id": "emxycygsl4hys", "cat": "Props", "n": "Cash box", "q": 1}, {"id": "emxycygslakid", "cat": "Props", "n": "Price board", "q": 1}, {"id": "emxycygslkatf", "cat": "Set dressing", "n": "Stand dressing", "q": 1}, {"id": "emxycygsld9rj", "cat": "Set dressing", "n": "Crates", "q": 1}, {"id": "emxycygsl6fks", "cat": "Props", "n": "Sale papers", "q": 1}, {"id": "emxycygslive5", "cat": "Light / weather", "n": "Dusk window", "q": 1}, {"id": "emxycygslv62q", "cat": "Props", "n": "Cider press (practical)", "q": 1}, {"id": "emxycygslltou", "cat": "Props", "n": "Jugs", "q": 1}, {"id": "emxycygslc5h1", "cat": "Props", "n": "Coffee pot", "q": 1}, {"id": "emxycygslkhho", "cat": "Props", "n": "Two mugs", "q": 1}, {"id": "emxycygsl1hse", "cat": "Day Players", "n": "Regular", "q": 1}, {"id": "emxycygslxt1c", "cat": "Background", "n": "6 customers", "q": 1}, {"id": "emxycygsldi63", "cat": "Vehicles", "n": "Walt’s pickup (picture car)", "q": 1}, {"id": "emxycygslf132", "cat": "Props", "n": "Orchard ledger (hero)", "q": 1}];

/* made up, to show each upgrade */
{const by=n=>EL.find(x=>x.n.startsWith(n)),set=(n,o)=>Object.assign(by(n),o);
set('Picking bags',{q:6,all:'Canvas, faded green, worn straps'});
set('Ladder',{all:'Wooden tripod ladder, 10 ft, weathered',w:'Rental from the orchard'});
set('Cash box',{all:'Gray steel, dented lid',per:{5:'Full of small bills',11:'Nearly empty'},go:['Price board']});
set('Price board',{go:['Cash box'],per:{5:'Hand-lettered, old prices crossed out'}});
set('Sale papers',{q:2,per:{6:'Clean, still in the envelope',10:'Creased, with a coffee ring'},go:['Envelope from the buyer']});
set('Envelope from the buyer',{go:['Sale papers']});
set('Orchard ledger',{all:'1950s, brown cloth, water-stained',per:{14:'June writes in it: one page needs to be blank'}});
set('Buckets',{q:4});set('Jugs',{q:12});set('Crates',{q:20});set('Supper plates',{q:3});set('Two mugs',{n:'Mugs',q:2});set('40 lb apples',{n:'Apples, 40 lb'});set('6 customers',{n:'Customers',q:6});
set('Walt’s pickup',{f:[['Driver','Gil Ostrow'],['Plate','JKL 4821']],all:'1994, blue, mud to the doors'});
EL.push({id:'zz1',cat:'Props',n:'Kerosene lantern',q:1});SC['9'].els=['zz1'];SC['9'].day=null}

const ADR=[
 {who:'Tess Albright',as:'June',d:'2027-03-10',t:'6:00 PM',by:'Omar Haddad',at:'Tisch, 721 Broadway, Room 1104',
  L:[{sc:'5',l:'Who set the prices?',why:'Truck on Route 94 covers the end of the line',at:'3 min 12 sec'},
     {sc:'7',l:'You didn’t tell me it was this bad.',why:'Wind on the microphone',at:'6 min 40 sec'},
     {sc:'7',l:'Then sell it. Sell all of it. I’ll sign.',why:'Wind on the microphone',at:'7 min 5 sec'},
     {sc:'12',l:'Slow down.',why:'New line, over the shot of the road',at:'10 min 31 sec'}]},
 {who:'Harold Brenner',as:'Walt',d:'2027-03-11',t:'11:00 AM',by:'Omar Haddad',at:'Tisch, 721 Broadway, Room 1104',
  L:[{sc:'7',l:'Now it’s late.',why:'Wind on the microphone',at:'6 min 58 sec'},
     {sc:'7',l:'That’s not what I asked you either.',why:'Wind on the microphone',at:'7 min 11 sec'}]},
 {who:'Luz Cardenas',as:'Marisol',d:'',t:'',by:'',at:'',L:[{sc:'5',l:'Watch the box. Don’t give anybody the old price.',why:'Car door slams over it',at:'3 min 26 sec'}]}];
