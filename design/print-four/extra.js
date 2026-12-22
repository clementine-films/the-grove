// made-up examples for what the sample doesn't hold yet
const LLC='Orchard Hours Film LLC';
const CHAIN={
 steps:[
  {d:'Jan 12, 2026',f:'Ruth Ames, Author',t:'Max Reyes',p:'Option Agreement',r:'Short story “Windfall,” one short film',ok:1},
  {d:'Aug 3, 2026',f:'Ruth Ames, Author',t:'Max Reyes',p:'Purchase Agreement',r:'Film rights in “Windfall,” worldwide, all media',ok:1},
  {d:'Aug 20, 2026',f:'Max Reyes, Writer',t:LLC,p:'Assignment',r:'All rights above and the screenplay',ok:1}],
 crew:[
  {d:'Oct 2, 2026',f:'Max Reyes, Director',t:LLC,p:'Director Agreement',r:'Work made for hire',ok:1},
  {d:'Oct 9, 2026',f:'Priya Kaur, DP',t:LLC,p:'Crew Deal Memo',r:'Work made for hire',ok:1},
  {d:'Oct 14, 2026',f:'Ada Quinn, Production Designer',t:LLC,p:'Crew Deal Memo',r:'Work made for hire',ok:1},
  {d:'Jan 8, 2027',f:'Jonah Lim, Editor',t:LLC,p:'Editor Agreement',r:'Work made for hire'},
  {d:'Mar 1, 2027',f:'Ines Duarte, Composer',t:LLC,p:'Composer Agreement',r:'Score, all media, worldwide'}],
 reg:[
  {d:'Sep 1, 2026',f:'U.S. Copyright Office',t:'Screenplay',p:'Registration',r:'PAu 0-000-000',ok:1},
  {d:'Apr 12, 2027',f:'U.S. Copyright Office',t:'Finished film',p:'Registration',r:'PA 0-000-000'}],
 lim:[{f:'Radio song in the kitchen',t:'Film festivals only, worldwide',e:'Dec 31, 2028',p:'Sync, Master License'}],
 clear:'Every performer, location, piece of music and third-party work in the film is cleared by a signed release, agreement or license. Copies are available on request.'};
const X=(n)=>n.toLowerCase().replace(/[^a-z ]/g,'').trim().split(' ').join('.')+'@example.com';
const PEOPLE=[
 ['Cast','',[['1 · June','Tess Albright','(917) 555-0142'],['2 · Walt','Harold Brenner','(646) 555-0188'],['3 · Marisol','Luz Cardenas','(347) 555-0102']]],
 ['Cast','Day Players',[['Regular','Gil Ostrow','(845) 555-0177']]],
 ['Crew','Production',[['Director','Max Reyes','(917) 555-0112'],['Producer','Arsh Dhillon','(917) 555-0110'],['Producer','Nell Park','(917) 555-0111'],['1st AD','Leo Marsh','(917) 555-0113'],['Script Supervisor','Ruth Okafor','(917) 555-0115']]],
 ['Crew','Production Staff',[['2nd AD','Ivy Chen','(917) 555-0114'],['Production Assistant','Mo Diallo','(917) 555-0130']]],
 ['Crew','Camera',[['DP','Priya Kaur','(917) 555-0116'],['1st AC','Dev Shah','(917) 555-0117'],['2nd AC','Kai Moreno','(917) 555-0118']]],
 ['Crew','Electric',[['Gaffer','Jo Kim','(917) 555-0119'],['Electrician','Theo Vance','(917) 555-0120']]],
 ['Crew','Grip',[['Key Grip','Sal Romero','(917) 555-0121'],['Grip','Nia Brooks','(917) 555-0122']]],
 ['Crew','Sound',[['Sound Mixer','Omar Haddad','(917) 555-0123'],['Boom Operator','Lena Fox','(917) 555-0124']]],
 ['Crew','Art Department',[['Production Designer','Ada Quinn','(917) 555-0125']]],
 ['Crew','Props',[['Prop Master','Sam Cole','(917) 555-0126']]],
 ['Crew','Wardrobe',[['Costume Designer','Wren Ali','(917) 555-0127']]],
 ['Crew','Hair & Makeup',[['Key Makeup','Bea Lindqvist','(917) 555-0128']]],
 ['Crew','Transportation',[['Driver','Gus Patel','(917) 555-0129']]]];
const PLACES=[['Orchard','Hollow Creek Orchard, Warwick, NY','Dale H.','(845) 555-0141','dale.h@example.com'],['Farmhouse','Hollow Creek farmhouse, Warwick, NY','Dale H.','(845) 555-0141','dale.h@example.com'],['Farm Stand','Route 94 farm stand, Warwick, NY','Stand owner','(845) 555-0172','']];
const VENDORS=[['Grip & Electric Rental','Bowery Grip & Electric','Hana Ortiz','(212) 555-0161','rentals@example.com','212 Bowery, New York'],['Prop Rental','Hudson Valley Prop House','Carl Dunne','(845) 555-0163','props@example.com','18 Mill St, Newburgh'],['Van Rental','Greenpoint Van Co.','Front desk','(718) 555-0165','vans@example.com','90 Kent Ave, Brooklyn'],['Catering','Warwick Valley Kitchen','Joan Pell','(845) 555-0167','kitchen@example.com','6 Main St, Warwick'],['Hardware','Halsey Hardware','','(718) 555-0169','','355 Halsey St, Brooklyn'],['Wardrobe','Second Act Vintage','','(845) 555-0171','','22 Railroad Ave, Warwick']];
// story day for each scene, made up: the sample doesn't hold them
const SDAY={1:'1',2:'1',3:'1',4:'2',5:'2',6:'2',7:'3',8:'3',9:'3',10:'4',11:'5',12:'5',13:'6',14:'6'};
const CASTN={1:['June','Tess Albright'],2:['Walt','Harold Brenner'],3:['Marisol','Luz Cardenas']};
// per item, per scene: age, color, size, condition, what it does. Items with no entry print blank cells to write in.
const DET={
 '1|Picking bags':{q:4,a:'1990s',c:'Faded green canvas',s:'Half bushel',k:'Worn straps',w:'Both wear one. Walt’s is full, June’s stays empty'},
 '1|Ladder':{q:1,a:'Old',c:'Bare wood',s:'10 ft, three legs',k:'Safe to climb',w:'Leans on the last tree. Nobody climbs it here'},
 '3|Supper plates':{q:4,a:'1970s',c:'White, blue rim',s:'Dinner size',k:'One chipped',w:'Food goes cold on them'},
 '3|Envelope from the buyer':{q:3,a:'New',c:'White, printed logo',s:'Letter',k:'Sealed',w:'Walt slides it to June. She doesn’t open it'},
 '10|Sale papers':{q:2,a:'New',c:'White, yellow sign-here tabs',s:'Letter, about 12 pages',k:'Same folds as Sc 6',w:'June puts them down unsigned'},
 '14|Orchard ledger (hero)':{q:1,a:'1950s',c:'Dark green cloth, red spine',s:'About 9 × 14 in',k:'Worn corners, full of writing',w:'Walt hands it to June. She opens it and reads'}};
const ADDTAG={14:{'Set dressing':'Porch rocking chairs, Practical lamps','Wardrobe':'Walt’s coveralls, June’s work jacket'},1:{'Wardrobe':'Walt’s coveralls, June’s work jacket'}};
Object.assign(DET,{'14|Porch rocking chairs':{q:2,a:'1960s',c:'Peeling white',s:'',k:'Must not creak',w:'Both sit. The scene plays in them'},'14|Practical lamps':{q:2,a:'',c:'Warm bulbs',s:'',k:'',w:'Porch light, on the whole scene'},'14|Walt’s coveralls':{q:2,a:'',c:'Washed blue',s:'',k:'Clean, end of day',w:''},'14|June’s work jacket':{q:1,a:'',c:'',s:'',k:'Dirtier than Sc 1',w:''},'1|Walt’s coveralls':{q:2,a:'',c:'Washed blue',s:'',k:'Muddy knees',w:''},'1|June’s work jacket':{q:1,a:'',c:'',s:'',k:'Brand new, too clean',w:'It shows she’s been away'}});
// Scene 1 filled up on purpose, to see the breakdown on a busy scene. All made up past the sample's first line
Object.assign(SCENES[1],{cast:[1,2,3],bg:4,syn:'June walks the rows with her father for the first time in six years, and half the trees are unpicked. Marisol and four pickers stop work to look at her. Walt hands June a bag, and she puts it on without a word.',
 d:{Background:'4 pickers',Props:'Picking bags, Ladder, Loose apples, Work gloves, Thermos, Pocketknife','Set dressing':'Picking crates, Apple bins, Hand cart, Fallen apples, Irrigation hose','Special equipment':'Dolly, Track, Pop-up tent','Light / weather':'Overcast is fine'}});
ADDTAG[1]={Wardrobe:'June’s work jacket, June’s jeans, Walt’s coveralls, Walt’s boots, Marisol’s apron, Marisol’s sun hat, Background’s work clothes'};
Object.assign(DET['1|Picking bags'],{w:'Walt’s full, June’s empty'});Object.assign(DET['1|Ladder'],{w:'Nobody climbs it here'});
Object.assign(DET,{'1|Loose apples':{q:40,c:'Red, some bruised'},'1|Work gloves':{q:3},'1|Thermos':{q:1,c:'Dented steel'},'1|Pocketknife':{q:1},
 '1|Picking crates':{q:12,c:'Stenciled farm name'},'1|Apple bins':{q:4,k:'Two full, two empty'},'1|Hand cart':{q:1},'1|Fallen apples':{w:'Under every tree'},'1|Irrigation hose':{q:1},
 '1|Dolly':{q:1},'1|Track':{q:6,s:'8 ft sections'},'1|Pop-up tent':{q:1},
 '1|June’s jeans':{q:1},'1|Walt’s boots':{q:1},'1|Marisol’s apron':{q:1},'1|Marisol’s sun hat':{q:1},'1|Background’s work clothes':{q:4,c:'Muted, no logos'}});
const QS={14:{Props:['Do we read the pages on camera? If so, who writes them?','Do we need a second ledger for the reverse?'],'Set dressing':['Can we remove Dale’s own porch furniture?'],'Wardrobe':['Does June change between Sc 6 and Sc 14?']},1:{Props:['Real apples in the bags?']},3:{Props:['Is the buyer’s logo cleared?']}};
// for each scene: setting and key requirements are typed by hand. Risk level (lv) and risk stand in for the Safety / NYU level tag in Elements, note for its department note. Made up
const SN={1:{set:'Late harvest. Long rows of old trees, half still heavy with fruit, the grass wet and full of drops.',req:'Unpicked trees on camera side\nRoom for a long walking shot\nQuiet from the road',lv:'2',risk:'Tall ladder on uneven ground',note:'Nobody climbs it. A grip stays with it between setups.'},
 2:{lv:'2',risk:'June climbs a ladder',note:'Rehearse the climb. A spotter stands just out of frame.'},3:{lv:'1'},12:{lv:'3',risk:'Actors in a moving truck',note:'Plan the route and who drives before the tech scout.'}};
const DN={14:{Props:'Ledger stays dry between setups.'}};   // the department note the breakdown already has
