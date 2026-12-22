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
const QS={14:{Props:['Do we read the pages on camera? If so, who writes them?','Do we need a second ledger for the reverse?'],'Set dressing':['Can we remove Dale’s own porch furniture?'],'Wardrobe':['Does June change between Sc 6 and Sc 14?']},1:{Props:['How many bags are full, and with real apples?']},3:{Props:['Is the buyer’s logo cleared?']}};
const DN={14:{Props:'Ledger stays dry between setups.'}};   // the department note the breakdown already has
