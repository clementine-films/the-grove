/* the elements, scenes, shoot days and script lines are the sample's. Details, quantities, what goes with what, and the ADR sessions are made up. */
let DAYS={"1": "2026-12-19", "2": "2026-12-20", "3": "2026-12-21", "4": "2026-12-22", "5": "2026-12-23"};
const CATS=[["Featured Extras", "#fa5252"], ["Background", "#2f9e44"], ["Stunts", "#f08c00"], ["Props", "#7048e8"], ["Wardrobe", "#0c8599"], ["Makeup & hair", "#c2255c"], ["Set dressing", "#8a6d3b"], ["Vehicles", "#e64980"], ["Animals", "#5c940d"], ["Special effects", "#1971c2"], ["Visual effects", "#12b886"], ["Sound & music", "#a0522d"], ["Special equipment", "#495057"], ["Production notes", "#868e96"], ["Intimacy", "#9c36b5"], ["Minors", "#e8590c"], ["Safety / NYU level", "#c92a2a"], ["Permit / insurance", "#364fc7"], ["Light / weather", "#e0a800"]];
let SC={"1": {"set": "Orchard – Rows", "els": ["emxycygskaz5b", "emxycygsko8t9", "emxycygskuzbm"], "day": 1}, "2": {"set": "Orchard – Rows", "els": ["emxycygsko8t9", "emxycygskay2q"], "day": 1}, "3": {"set": "Farmhouse – Kitchen", "els": ["emxycygsl1ysi", "emxycygslc95v"], "day": 3}, "4": {"set": "Farmhouse – Kitchen", "els": ["emxycygslq59d", "emxycygsl3ror"], "day": 3}, "5": {"set": "Farm Stand", "els": ["emxycygsl4hys", "emxycygslakid", "emxycygslkatf", "emxycygsld9rj"], "day": 2}, "6": {"set": "Farmhouse – June’s Room", "els": ["emxycygsl6fks"], "day": 4}, "7": {"set": "Orchard – Barn", "els": ["emxycygslive5"], "day": 2}, "8": {"set": "Barn", "els": ["emxycygslv62q", "emxycygslltou"], "day": 2}, "9": {"set": "Orchard – Rows", "els": [], "day": 1}, "10": {"set": "Farmhouse – Kitchen", "els": ["emxycygslc5h1", "emxycygslkhho", "emxycygsl6fks"], "day": 3}, "11": {"set": "Farm Stand", "els": ["emxycygsl1hse", "emxycygslxt1c", "emxycygsl4hys"], "day": 5}, "12": {"set": "Truck – Moving", "els": ["emxycygsldi63"], "day": 5}, "13": {"set": "Orchard – Hilltop", "els": [], "day": 1}, "14": {"set": "Farmhouse – Porch", "els": ["emxycygslf132"], "day": 4}};
let EL=[{"id": "emxycygskaz5b", "cat": "Props", "n": "Picking bags", "q": 1}, {"id": "emxycygsko8t9", "cat": "Props", "n": "Ladder", "q": 1}, {"id": "emxycygskuzbm", "cat": "Light / weather", "n": "Overcast is fine", "q": 1}, {"id": "emxycygskay2q", "cat": "Props", "n": "Picking bag", "q": 1}, {"id": "emxycygsl1ysi", "cat": "Props", "n": "Supper plates", "q": 1}, {"id": "emxycygslc95v", "cat": "Props", "n": "Envelope from the buyer", "q": 1}, {"id": "emxycygslq59d", "cat": "Props", "n": "Buckets", "q": 1}, {"id": "emxycygsl3ror", "cat": "Props", "n": "40 lb apples", "q": 1}, {"id": "emxycygsl4hys", "cat": "Props", "n": "Cash box", "q": 1}, {"id": "emxycygslakid", "cat": "Props", "n": "Price board", "q": 1}, {"id": "emxycygslkatf", "cat": "Set dressing", "n": "Stand dressing", "q": 1}, {"id": "emxycygsld9rj", "cat": "Set dressing", "n": "Crates", "q": 1}, {"id": "emxycygsl6fks", "cat": "Props", "n": "Sale papers", "q": 1}, {"id": "emxycygslive5", "cat": "Light / weather", "n": "Dusk window", "q": 1}, {"id": "emxycygslv62q", "cat": "Props", "n": "Cider press (practical)", "q": 1}, {"id": "emxycygslltou", "cat": "Props", "n": "Jugs", "q": 1}, {"id": "emxycygslc5h1", "cat": "Props", "n": "Coffee pot", "q": 1}, {"id": "emxycygslkhho", "cat": "Props", "n": "Two mugs", "q": 1}, {"id": "emxycygsl1hse", "cat": "Featured Extras", "n": "Regular", "q": 1}, {"id": "emxycygslxt1c", "cat": "Background", "n": "6 customers", "q": 1}, {"id": "emxycygsldi63", "cat": "Vehicles", "n": "Walt’s pickup (picture car)", "q": 1}, {"id": "emxycygslf132", "cat": "Props", "n": "Orchard ledger (hero)", "q": 1}];

/* made up, to show each upgrade */
{const by=n=>EL.find(x=>x.n.startsWith(n)),set=(n,o)=>Object.assign(by(n),o);
set('Picking bags',{q:6,all:'Canvas, faded green, worn straps'});
set('Ladder',{all:'Wooden tripod ladder, 10 ft, weathered',w:'Rental from the orchard'});
set('Cash box',{all:'Gray steel, dented lid',per:{5:'Full of small bills',11:'Nearly empty'},go:['Price board']});
set('Price board',{go:['Cash box'],per:{5:'Hand-lettered, old prices crossed out'}});
set('Sale papers',{q:2,per:{6:'Clean, still in the envelope',10:'Creased, with a coffee ring'},go:['Envelope from the buyer']});
set('Envelope from the buyer',{go:['Sale papers']});
set('Orchard ledger',{all:'1950s, brown cloth, water-stained',per:{14:'June writes in it: one page needs to be blank'}});
[['Picking bags',{1:['June, Walt and pickers','Worn and filled as they work the row']}],['Ladder',{1:['Walt','Sets it against the tree'],2:['June','Climbs it to reach the top branches']}],['Supper plates',{3:['Walt','Sets the table']}],['Envelope from the buyer',{3:['June','Finds it under the mail']}],['Buckets',{4:['June and Walt','Sort apples into them']}],['Cash box',{5:['Marisol','Makes change'],11:['June','Counts what’s left']}],['Sale papers',{6:['June','Reads them alone'],10:['Walt','Slides them back across the table']}],['Coffee pot',{10:['Walt','Pours for both of them']}],['Orchard ledger',{14:['June','Writes the last entry']}]].forEach(([n,use])=>set(n,{use}));
set('Buckets',{q:4});set('Jugs',{q:12});set('Crates',{q:20});set('Supper plates',{q:3});set('Two mugs',{n:'Mugs',q:2});set('40 lb apples',{n:'Apples, 40 lb'});set('6 customers',{n:'Customers',q:6});
set('Walt’s pickup',{f:[['Driver','Gil Ostrow'],['Plate','JKL 4821']],all:'1994, blue, mud to the doors'});
EL.push({id:'zz1',cat:'Props',n:'Kerosene lantern',q:1});SC['9'].els=['zz1'];SC['9'].day=null}

/* two made-up productions that use many departments. use: scene -> [who uses it, what they do with it] */
const mkProd=(name,days,sc,L)=>{const S={};Object.entries(sc).forEach(([k,[set,day]])=>S[k]={set,day,els:[]});
 const E=L.map(([cat,n,q,ss,o],i)=>{const id='p'+i;ss.forEach(s=>S[s].els.push(id));return {id,cat,n,q,...o}});
 return {name,DAYS:Object.fromEntries(days.map((d,i)=>[i+1,d])),SC:S,EL:E}};
const PROD={
tide:mkProd('Low Tide, 1926',['2027-04-10','2027-04-11','2027-04-12','2027-04-13','2027-04-14','2027-04-15','2027-04-16'],
 {1:['Beach – Landing',1],2:['Beach – Dunes',1],3:['Boathouse',2],4:['Boathouse – Loft',2],5:['Speakeasy – Bar',3],6:['Speakeasy – Back Room',3],7:['Coast Road – Moving',4],8:['Coast Road – Ditch',4],9:['Vera’s Kitchen',5],10:['Vera’s Kitchen',5],11:['Church Steps',6],12:['Pier',7],13:['Pier – Water',7],14:['Boathouse – Burned',null]},[
 ['Featured Extras','Bartender',1,[5],{all:'Pours, never speaks'}],['Featured Extras','Federal agents',2,[7,12],{all:'Silent, with Agent Doyle'}],
 ['Background','Speakeasy patrons',24,[5],{all:'1920s evening dress, ages 25 to 60'}],['Background','Mourners',15,[11]],
 ['Stunts','Fall from the loft',1,[4],{f:[['Doubles for','Vera']],per:{4:'12 ft onto pads, two takes at most'}}],['Stunts','Pier fight',1,[12],{f:[['Performers','Vera, Cal and one agent']]}],
 ['Props','Liquor crates',30,[1,3,12],{all:'Pine, rope handles, stenciled “Salt Cod”',per:{1:'10 have bottles in them, 20 are empty'},use:{1:['Cal and crew','Pass them hand to hand up the beach'],3:['Vera','Pries one open'],12:['Cal','Kicks them into the water']}}],
 ['Props','Whiskey bottles',48,[1,3,5],{all:'Brown glass, blank paper labels',use:{3:['Vera','Tastes one and spits it out'],5:['Bartender','Pours under the counter']}}],
 ['Props','Breakaway bottles',6,[6],{all:'Match the whiskey bottles',go:['Whiskey bottles'],use:{6:['Cal','Smashes one on the table edge']}}],
 ['Props','Revolver, rubber',2,[7,12],{all:'Never fires. One is a backup',use:{7:['Agent Doyle','Shows it at the window'],12:['Vera','Takes it off Doyle and throws it in the sea']}}],
 ['Props','Oil lantern',3,[2,3,12],{go:['Lantern glow'],use:{2:['Vera','Signals the boat: two long, one short'],3:['Vera','Hangs it on the hook'],12:['Cal','Drops it']}}],
 ['Props','Account book',2,[6,9,10],{all:'Black leather, pocket size. One gets burned',use:{6:['Cal','Hides it inside his coat'],9:['Vera','Finds the missing page'],10:['Vera','Burns it in the stove']}}],
 ['Props','Funeral wreath',1,[11],{use:{11:['Vera','Lays it down without stopping']}}],['Props','Playing cards',4,[6],{all:'Decks, period backs'}],
 ['Wardrobe','Wool overcoat',3,[2,7,12,13],{f:[['Worn by','Vera']],per:{12:'Dry one for the start',13:'Soaked double'}}],['Wardrobe','Beaded dress',1,[5,6],{f:[['Worn by','Vera']],per:{6:'Strap is torn'}}],['Wardrobe','Mourning veil',1,[11],{f:[['Worn by','Vera']]}],
 ['Makeup & hair','Finger waves',1,[5,6,11],{f:[['Worn by','Vera']],all:'90 minutes in the chair'}],['Makeup & hair','Split lip',1,[7,9,10],{f:[['Worn by','Cal']],per:{7:'Fresh',9:'Scabbed',10:'Scabbed'}}],
 ['Set dressing','Fishing nets',8,[3,4]],['Set dressing','Bar tables',7,[5],{all:'Round, with 28 chairs'}],['Set dressing','Charred beams',5,[14]],
 ['Vehicles','1925 Model T',1,[7,8],{f:[['Driver','Owner, on set']],per:{8:'Nose down in the ditch, engine off'}}],['Vehicles','Rowboats',2,[1,13]],
 ['Animals','Cal’s dog',1,[2,9],{f:[['Handler','On set for every take']],per:{2:'Barks on cue',9:'Asleep by the stove'}}],
 ['Special effects','Lantern glow',1,[2,3],{all:'Flicker bulb, no live flame'}],['Special effects','Stove fire',1,[10],{all:'Gas flame, controlled'}],['Special effects','Radiator steam',1,[8]],
 ['Visual effects','Erase the highway bridge',1,[1,2,12]],['Visual effects','Ship on the horizon',1,[1]],
 ['Sound & music','Jazz trio playback',1,[5],{all:'Trio appears on camera, miming'}],
 ['Special equipment','Car mount',1,[7]],['Special equipment','Splash housing',1,[13]],
 ['Safety / NYU level','Lifeguard and warm tent',1,[12,13]],['Safety / NYU level','Fire extinguishers',3,[10]],
 ['Permit / insurance','Beach permit',1,[1,2]],['Permit / insurance','Road closure',1,[7,8]],
 ['Light / weather','Low tide at dawn',1,[1,2]],['Production notes','Prints must match across Days 1 and 7',1,[1,12]]]),
wedding:mkProd('The Long Reception',['2027-05-15','2027-05-16','2027-05-17','2027-05-18','2027-05-19','2027-05-20'],
 {1:['Garden – Ceremony',1],2:['Garden – Aisle',1],3:['Bridal Suite',2],4:['Bridal Suite – Bathroom',2],5:['Ballroom – Dinner',3],6:['Ballroom – Dance Floor',3],7:['Ballroom – Toasts',4],8:['Hotel Kitchen',4],9:['Parking Lot – Night',5],10:['Room 214',6],11:['Ballroom – Morning',6]},[
 ['Featured Extras','Photographer',1,[1,5]],['Featured Extras','Caterer who drops the tray',1,[8]],
 ['Background','Guests',40,[1,5,6,7],{per:{1:'Seated, 20 on each side',7:'25 is enough'}}],['Background','Caterers',5,[5,8]],
 ['Stunts','Fall into the cake',1,[7],{f:[['Performed by','Uncle Ray’s double']]}],
 ['Props','Wedding cake',3,[5,7],{all:'Four tiers. Two real tops, one foam for wide shots',use:{5:['Nadia and Theo','Cut the first slice'],7:['Uncle Ray','Falls into it']}}],
 ['Props','Champagne flutes',60,[5,7,11],{all:'Ginger ale in them',per:{11:'Half empty, on every table'},use:{7:['Guests','Raise them for the toast']}}],
 ['Props','Breakaway flutes',8,[7],{go:['Champagne flutes'],use:{7:['Theo','Grips one until it breaks']}}],
 ['Props','Wedding rings',2,[1,4,10],{use:{1:['Pilar','Carries them down the aisle'],4:['Nadia','Drops hers by the drain'],10:['Nadia','Leaves hers on the nightstand']}}],
 ['Props','Handwritten vows',4,[3,7],{all:'Same card four times. Three get torn',use:{3:['Nadia','Finds Theo’s, addressed to someone else'],7:['Nadia','Reads them aloud, then tears them']}}],
 ['Props','Bouquet',2,[1,3,9],{per:{9:'Wilted'},use:{1:['Nadia','Holds it too tightly'],9:['Pilar','Picks it up off the ground']}}],['Props','Dinner plates',40,[5]],
 ['Wardrobe','Wedding dress',3,[1,3,4,5,6,7,9],{f:[['Worn by','Nadia']],per:{1:'Clean',7:'Wine down the front',9:'Hem torn and muddy'}}],['Wardrobe','Bridesmaid dresses',4,[1,3,6,7]],
 ['Makeup & hair','Running mascara',1,[7,9],{f:[['Worn by','Nadia']]}],
 ['Set dressing','Round tables',5,[5,6,7,11],{all:'Eight seats each',per:{11:'Two tipped over'}}],['Set dressing','Flower arch',1,[1,2]],['Set dressing','String lights',12,[1,6,9],{all:'50 ft strands'}],
 ['Vehicles','Getaway car',1,[9],{all:'White convertible, “Just Married” on the back',f:[['Driver','Theo, parked only']]}],['Animals','Doves',6,[2],{f:[['Handler','On set, releases them']]}],
 ['Special effects','Sprinklers go off',1,[7],{all:'One take a day: the room needs three hours to dry'}],['Visual effects','More guests in the back rows',1,[1,5]],
 ['Sound & music','First dance playback',1,[6]],['Sound & music','Working DJ microphone',1,[7]],['Special equipment','Steadicam',1,[2,6]],
 ['Intimacy','Kiss and undressing',1,[10],{all:'Coordinator on set, closed set'}],
 ['Minors','Pilar, age 9',1,[1,2,9],{all:'Guardian and permit on set. Short hours',per:{9:'Has to finish early, so shoot her side first'}}],
 ['Safety / NYU level','Wet floor plan',1,[7]],['Permit / insurance','Hotel insurance certificate',1,[3,5,8,10]],['Light / weather','Rain cover for the garden',1,[1,2]]]),
orchard:{name:'Orchard Hours',DAYS,SC,EL}};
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
