// "Orchard Hours", from the sample. What's made up is said on the What Changes tab.
const DAYN={1:'Fri, Dec 18',2:'Sat, Dec 19',3:'Sun, Dec 20',4:'Mon, Dec 21',5:'Tue, Dec 22'};
const CO={now:'2026-12-24',by:'2027-01-08',
 ret:['4 Things Still Out','','2026-12-24'],
 // job, item, detail, status, date
 dl:[['Send','Returns receipts to the producer','','','2026-12-23'],['Send','Final budget to NYU','','','2026-12-31'],['Return','Farmhouse keys','','','2026-12-28']],
 sig:[['Cast','Luz Cardenas','Performer Release','Sent, Not Signed'],['Cast','Gil Ostrow','Day Player Release','Not Sent'],['Background','4 customers','Background Release','Not Sent'],['Locations','Route 94 farm stand','Location Release','Sent, Not Signed'],['Crew Deal Memos','Mo Diallo','Production Assistant','Not Sent'],['Crew Deal Memos','Nia Brooks','Grip','Sent, Not Signed']],
 money:[['Pay','Hollow Creek Orchard','Balance On Wrap','$1,250.00','2026-12-23'],['Get Back','Lensworks Rentals','Damage Deposit','$500.00','2026-12-26'],['Pay','Ninth Street Sound','Net 30 After The Mix','$1,200.00',''],['Pay Back','Sam Cole','Prop Purchases','$86.40',''],['Find Receipt','Halsey Hardware','Expendables','$41.17','']],
 bought:[['Orchard ledger (hero)','Props'],['Practical lamps × 2','Props'],['Cash box','Props'],['June’s cardigan','Wardrobe'],['Rain ponchos × 24','Production']],
 pap:[['Sign','Day 5 DPR','Tue, Dec 22','Not Signed'],['Approve','Day 4 DPR','Mon, Dec 21','Not Approved'],['File','Location Condition, After','Day 5 · Farm Stand','Missing'],['Copy','Card A008','Day 4','On One Drive']],
 ld:[['Settle','Walkie belt clip','Day 3 · Bowery Grip & Electric','Damaged'],['Close','Incident 1','Day 2 · Turned ankle on the hill','Open']]};
const DIR='Max Reyes';
const WM={5:['Essential','The Film Doesn’t Work Without It'],4:['Major','Clearly Weaker Without It'],3:['Supporting','Could Be Reshaped Or Shortened'],2:['Minor','Could Be Trimmed Hard'],1:['Optional','Could Go']};
// scene, set, day, weight, why, must land, agreed ahead, departments with something in it
const SC=[[1,'Orchard, Rows',1,4,'Sets up what she’d be selling.',['June sees how far the orchard has fallen'],'Play the walk and talk as one moving shot','PROPS'],
[2,'Orchard, Rows',1,2,'Pays off in Scene 9.',['June can’t do this yet'],'','PROPS'],
[3,'Farmhouse, Kitchen',3,4,'The pressure arrives.',['The buyer is real and close'],'Cut lines 6 to 9','PROPS'],
[4,'Farmhouse, Kitchen',3,1,'Atmosphere only.',['Walt is still working the harvest'],'','PROPS'],
[5,'Farm Stand',2,3,'Shows the orchard can pay.',['The stand makes real money'],'','PROPS'],
[6,'Farmhouse, June’s Room',4,3,'Her private doubt.',['June reads what she’d be giving up'],'No reading aloud, just her face','PROPS'],
[7,'Orchard, Barn',2,5,'The fight. Everything at stake gets said.',['June says she won’t let him sell','Walt says he can’t keep it'],'Send the barn door inserts to a pickup','CAMERA'],
[8,'Barn',2,2,'Marisol sees value where Walt sees junk.',['The press is worth something'],'','PROPS'],
[9,'Orchard, Rows',1,3,'June has caught up with Scene 2.',['June has learned the work'],'','PROPS'],
[10,'Farmhouse, Kitchen',3,5,'The turn.',['June tells him she isn’t signing'],'','PROPS'],
[11,'Farm Stand',5,3,'Proof the plan works.',['They sell out'],'','PROPS'],
[12,'Truck, Moving',5,3,'They’re a team again.',['Father and daughter laugh together'],'','TRANSPORTATION'],
[13,'Orchard, Hilltop',1,4,'The image the film is remembered by.',['June is keeping it'],'Any low sun, dawn or dusk','CAMERA'],
[14,'Farmhouse, Porch',4,5,'The ending. He trusts her with it.',['Walt hands June the orchard ledger','He trusts her with it'],'Cut lines 3 to 5 (rewrite needed)','PROPS CAMERA']].map(([n,set,day,w,why,ml,ag,dp])=>({n,set,day,w,why,ml,ag,dp:dp.split(' ')}));
const BO={1:[13,1,2,9],2:[8,7,5],3:[10,4,3],4:[6,14],5:[11,12]};
const DP={PRODUCTION:'Production',CAST:'Cast',PROPS:'Props',LOCATIONS:'Locations',CAMERA:'Camera',STORY:'Story',WARDROBE:'Wardrobe',TRANSPORTATION:'Transportation',MUSIC:'Music',ELECTRIC:'Electric'};
// name, department, tier, importance, essentials, plan B ('-' = none, accepted; '' = none yet), check with, scenes
const EL=[['5 shoot days','PRODUCTION','Fixed',5,[],'n'],['$18,500 cap','PRODUCTION','Fixed',5,[],'n'],['Stay at NYU Level 2','PRODUCTION','Fixed',5,[],'n'],
['June, Tess Albright','CAST','Protect',5,['Late 20s to mid 30s, reads as Walt’s daughter','Climbs a 12 ft orchard ladder','Free all 5 shoot days'],'Maya Lindgren, second in Casting',DIR],
['Walt, Harold Brenner','CAST','Protect',5,['Sixties, a working farmer’s hands'],'',DIR],
['Orchard ledger (hero)','PROPS','Protect',5,['Hand-written, decades of entries'],'A new ledger aged by Props','',[14]],
['Hollow Creek Orchard','LOCATIONS','Protect',5,['Rows of old trees, half unpicked','Barn faces west'],'-No other orchard within an hour',''],
['Hollow Creek farmhouse','LOCATIONS','Protect',5,['Kitchen with east morning light'],'Pine Hill house, on hold',''],
['The ending, as written','STORY','Protect',5,['No words about the sale'],'-It is the film',DIR+' Decides'],
['Coffee pot and two mugs','PROPS','Flex',5,['Two mugs that match'],'Any worn enamel pair','',[10]],
['Sale papers','PROPS','Flex',5,['Readable in close-up'],'Reprint from the art file','',[6,10]],
['Marisol, Luz Cardenas','CAST','Flex',3,[],'Ana Ruiz, second in Casting',DIR],
['June’s cardigan','WARDROBE','Flex',4,[],'Any worn cardigan in the same green',''],
['Cargo van','TRANSPORTATION','Flex',4,['Fits the camera and lighting packages'],'Gus’s SUV and a second run',''],
['Vintage primes','CAMERA','Flex',3,[],'House primes with a diffusion filter','Priya Kaur',[7,13,14]],
['Radio song in the kitchen','MUSIC','Flex',2,[],'Original cue by Theo Lang',''],
['Walt’s pickup (picture car)','TRANSPORTATION','Gives First',3,[],'Parked, engine running',''],['6 farm stand customers','CAST','Gives First',3,[],'4 customers',''],['Haze machine, Day 4','ELECTRIC','Gives First',2,[],'',''],
['Cider press (practical)','PROPS','',2,[],'','',[8]],['Composer, Theo Lang','MUSIC','',null,[],'','']].map(([n,d,t,im,es,pb,cw,sc])=>({n,d,t,im,es,pb,cw:cw||'',sc:sc||[]}));
// pitch: scene -> time of day, what happens
const PS={2:['Day','Orchard, Rows','June climbs a ladder alone and fills a bag, badly.','EXT'],3:['Night','Farmhouse, Kitchen','Over cold supper Walt says the buyer called again. June doesn’t answer.','INT'],5:['Day','Farm Stand','Marisol runs the stand like she owns it. June learns the prices.','EXT'],9:['Magic Hour','Orchard, Rows','June picks alone, faster now.','EXT'],10:['Morning','Farmhouse, Kitchen','June makes coffee for two. She tells him she isn’t signing.','INT'],12:['Day','Truck, Moving','Driving the last crates to the stand, neither speaks, then both laugh.','INT']};
const PF={log:'After six years away, June comes home to help her father sell the family orchard, and decides to keep it.',tone:'Quiet, warm, dry',aud:'Festival audiences, 25 to 45',shoot:'December 18 to 22, 2026',where:'Warwick, New York',rel:'Festivals from fall 2027',ct:['Arsh Dhillon','Producer','(917) 555-0110','arsh.dhillon@example.com']};
const BR={'Harrow Enamelware':{to:'Dana Whitlock',us:'June’s decision happens over coffee. Your mugs would be the first thing she reaches for in her father’s kitchen, and they’d look as if they had always been there.',
  sc:[[10,'June handles both mugs and the coffee pot, 20 seconds'],[3,'The supper plates are on the table between them'],[5,'A mug sits by the cash box']],
  ask:['A loan of two enamel mugs, a coffee pot and four supper plates.','With us by December 11. Back to you by December 24.'],get:['End credit: “Enamelware by Harrow.”','Stills from each scene once the picture is locked, to use with our approval.','A link to the finished film.']},
 'Fieldhand Gloves':{to:'Owen Pike',us:'June arrives with the wrong shoes and no gloves. By the end she works like her father does, and a worn pair of yours would show it.',
  sc:[[2,'June pulls on a stiff new pair'],[9,'The same pair, broken in']],
  ask:['A gift of four pairs of leather work gloves, two sizes.','With us by December 11.'],get:['End credit: “Gloves by Fieldhand.”','Stills from both scenes once the picture is locked, to use with our approval.']}};
const OPEN=[[10,'Coffee, mugs, a kettle'],[2,'Work gloves, a ladder'],[5,'Paper goods, a scale'],[12,'Work gloves, a thermos']];
