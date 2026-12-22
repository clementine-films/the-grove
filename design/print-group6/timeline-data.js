/* Orchard Hours, made up to run from the first draft to the premiere.
   A milestone: date, name, kind (lock | meet | due | show | shoot), status (done | set = locked date | exp = expected date), g = on the grant page too. */
const FT={now:'2026-11-02',director:'Max Reyes',producer:'Arsh Dhillon',kind:'Narrative Short, 14 Minutes',shoot:['2026-12-19','2026-12-23'],done:'2027-05-21',stages:[
 {n:'Development',c:'#86703a',a:'2026-07-06',z:'2026-10-09',act:['Screenplay drafts and notes','Budget and financing plan','Lead cast outreach'],m:[
  ['2026-07-31','First Draft Due','due','done',1],['2026-08-14','Table Read','meet','done'],['2026-09-04','Second Draft Due','due','done'],['2026-09-15','Grant Application Due','due','done'],['2026-09-25','Budget Approved','lock','done',1],['2026-10-09','Script Lock','lock','done',1]]},
 {n:'Pre-Production',c:'#46697a',a:'2026-09-21',z:'2026-12-18',act:['Casting and rehearsals','Location scouting and permits','Crew hiring','Storyboards and shot list'],m:[
  ['2026-10-16','Key Crew Confirmed','lock','done',1],['2026-11-07','Auditions','meet','set'],['2026-11-14','Callbacks','meet','set'],['2026-11-20','Locations Locked','lock','exp',1],['2026-11-24','Cast Confirmed','lock','exp',1],['2026-12-04','Permit Applications Due','due','set',1],['2026-12-07','Shot List Lock','lock','exp'],['2026-12-09','Production Book Due','due','set'],['2026-12-11','Tech Scout','meet','exp',1],['2026-12-14','Final Key Crew Meeting','meet','exp'],['2026-12-17','Shooting Schedule Lock','lock','set']]},
 {n:'Physical Production',c:'#8f5a44',a:'2026-12-19',z:'2027-01-08',act:['Five shoot days','Three locations in the Hudson Valley','Returns and wrap paperwork'],m:[
  ['2026-12-19','First Shoot Day','shoot','set',1],['2026-12-22','Company Move to the Farm Stand','shoot','exp'],['2026-12-23','Last Shoot Day','shoot','set',1],['2026-12-26','Equipment Returns Due','due','set'],['2026-12-28','Footage to the Editor','due','exp',1],['2027-01-04','Final Expenses Due','due','set'],['2027-01-08','Wrap Book Signed','lock','exp',1]]},
 {n:'Post-Production',c:'#5a6b45',a:'2026-12-28',z:'2027-05-21',act:['Picture edit','Feedback screenings','Original score','Sound design and mix','Color grade'],m:[
  ['2027-01-14','Assembly Due','due','exp'],['2027-02-04','Rough Cut Due','due','exp',1],['2027-02-19','Feedback Screening','show','exp',1],['2027-03-05','Fine Cut Due','due','exp'],['2027-03-12','Picture Lock','lock','set',1],['2027-03-15','Music Spotting','meet','exp'],['2027-04-02','Color Grade Approved','lock','exp'],['2027-04-12','Final Mix Approved','lock','exp',1],['2027-04-19','Finished Master','lock','exp',1],['2027-05-21','Final Screening','show','set',1]]},
 {n:'Distribution',c:'#6f4d66',a:'2027-03-01',z:'2027-10-17',act:['Festival submissions','Festival premiere','Community screenings in farm towns'],m:[
  ['2027-03-01','Festival List Agreed','lock','exp'],['2027-03-09','First Festival Entry Due','due','set',1],['2027-04-26','Press Kit Due','due','exp'],['2027-06-01','Fall Festival Entries Due','due','exp',1],['2027-10-09','Festival Premiere','show','exp',1],['2027-10-17','Community Screening','show','exp',1]]}]};
/* Page 1, script to the shoot. ONE order on every film: the order a film is made in. Dates never move a row.
   rows: name: [work [name, start, end], dates [date, end|'', name]] ; a step a film doesn't have is left off, the rest keep their order */
const ORDER=[['Development',['Script','Rights','Preliminary Schedule','Preliminary Budget','Financing']],
 ['Pre-Production',['Schedule','Budget','Crew','Cast','Locations','Insurance and Paperwork','Storyboards and Shot List','Sets, Props and Wardrobe','Equipment','Final Preparation']]];
const PREP={
spring:{film:'Spring Narrative',a:'2026-12-21',shoot:['2027-03-12','2027-03-14'],rows:{
 'Script':[[['Writing and Revisions','2026-12-22','2027-02-17']],[['2027-02-10','','Script Due'],['2027-02-17','','Structural Script Lock']]],
 'Preliminary Schedule':[[['Preliminary Schedule','2027-01-04','2027-01-17']],[]],
 'Preliminary Budget':[[['Preliminary Budget','2027-01-18','2027-01-31']],[]],
 'Schedule':[[['Schedule','2027-02-11','2027-03-10']],[['2027-03-10','','Schedule Lock']]],
 'Budget':[[['Budget','2027-02-18','2027-03-05']],[]],
 'Crew':[[['Crew Asks','2026-12-28','2027-01-31']],[['2027-01-08','','Final Crew Asks Sent'],['2027-01','','All Crew Confirmed']]],
 'Cast':[[['Casting','2027-01-18','2027-02-19']],[['2027-02-12','2027-02-14','Casting Sessions'],['2027-02-19','','Cast Offers Out']]],
 'Locations':[[['Scouting','2027-01-11','2027-02-19'],['Permits','2027-02-20','2027-03-05']],[['2027-02-19','','Park Check'],['2027-02-26','','Park Application and MOME Filed'],['2027-03-05','','Permits and COIs in Hand']]],
 'Insurance and Paperwork':[[],[['2027-02-19','','RM Paperwork, If Level 3'],['2027-02-26','','Production Review Package']]],
 'Storyboards and Shot List':[[['Storyboards and Shot List','2027-02-01','2027-03-02']],[['2027-03-01','2027-03-02','Shot List and Lighting Review'],['2027-03-02','','Shot List Done']]],
 'Sets, Props and Wardrobe':[[['Sets, Props and Wardrobe','2027-02-08','2027-03-10']],[]],
 'Equipment':[[],[['2027-03-05','','Rentals Ordered'],['2027-03-10','2027-03-11','NYU Equipment Checkout']]],
 'Final Preparation':[[],[['2027-02-26','','Table Read'],['2027-03-02','2027-03-04','Tech Scout'],['2027-03-05','2027-03-07','Rehearsal'],['2027-03-08','','Key Unit Meeting'],['2027-03-10','','Call Sheet Out']]]}},
second:{film:'2nd Year Film',a:'2027-07-05',shoot:['2027-11-08','2027-11-13'],rows:{
 'Script':[[['Writing and Revisions','2027-07-05','2027-08-27']],[['2027-08-27','','Script Lock']]],
 'Preliminary Schedule':[[['Preliminary Schedule','2027-07-26','2027-08-08']],[]],
 'Preliminary Budget':[[['Preliminary Budget','2027-08-02','2027-08-15']],[]],
 'Financing':[[['Financing','2027-08-09','2027-08-27']],[['2027-08-27','','Financing Secured']]],
 'Schedule':[[['Schedule','2027-08-30','2027-09-12']],[['2027-09-13','','Shooting Schedule Complete']]],
 'Budget':[[['Budget','2027-09-13','2027-09-26']],[['2027-09-27','','Budget Finalized']]],
 'Crew':[[['Recruiting','2027-08-30','2027-10-03']],[['2027-10-04','','Crew Finalized']]],
 'Cast':[[['Auditions and Callbacks','2027-08-30','2027-10-17']],[['2027-10-18','','Cast Finalized']]],
 'Locations':[[['Scouting and Agreements','2027-08-30','2027-10-24']],[['2027-10-04','','All Locations Secured'],['2027-10-25','','Location Contracts Complete']]],
 'Insurance and Paperwork':[[['Union Contracts','2027-10-11','2027-10-24']],[['2027-09-27','','Insurance Secured'],['2027-10-25','','Union Paperwork Complete']]],
 'Storyboards and Shot List':[[['Storyboards and Shot List','2027-10-18','2027-10-31']],[['2027-11-01','','Storyboards Complete']]],
 'Sets, Props and Wardrobe':[[['Sets, Props and Wardrobe','2027-10-04','2027-10-31']],[['2027-11-01','','Sets, Props and Wardrobe Ready']]],
 'Equipment':[[],[['2027-09-27','','Equipment Rentals Reserved'],['2027-11-05','','Rental Pickup']]],
 'Final Preparation':[[['Rehearsals, Call Sheets','2027-10-25','2027-11-07']],[]]}},
feature:{film:'Feature, 6-Week Shoot',a:'2026-11-02',shoot:['2027-03-08','2027-04-16'],rows:{
 'Script':[[['Writing and Revisions','2026-11-02','2027-01-10'],['Script Changes','2027-01-11','2027-02-26']],[['2027-02-26','','Script Finalized']]],
 'Preliminary Schedule':[[['Preliminary Schedule','2026-11-16','2026-11-29']],[]],
 'Preliminary Budget':[[['Preliminary Budget','2026-11-30','2026-12-13']],[]],
 'Financing':[[['Financing','2026-12-07','2027-01-08']],[['2027-01-08','','Financing Secured']]],
 'Schedule':[[['Schedule','2027-01-11','2027-02-28']],[['2027-03-01','','Final Shooting Schedule']]],
 'Budget':[[['Budget','2027-02-01','2027-02-26']],[['2027-02-19','','Final Budget Review'],['2027-02-26','','Final Budget Signed']]],
 'Crew':[[['Crew Starts','2027-01-11','2027-03-05']],[['2027-01-11','','Line Producer, Locations, Casting'],['2027-01-18','','Production Designer'],['2027-01-25','','1st AD, Costume Designer'],['2027-02-01','','Property Master, Set Decorator'],['2027-02-08','','Director of Photography'],['2027-02-22','','Gaffer, Key Grip, Hair and Makeup'],['2027-03-05','','Sound Mixer']]],
 'Cast':[[['Casting','2027-01-11','2027-02-28']],[['2027-03-01','','Casting Complete, Contracts Sent']]],
 'Locations':[[['Scouting and Permits','2027-01-11','2027-03-05']],[['2027-02-26','','Locations Lock']]],
 'Insurance and Paperwork':[[['Insurance and Unions','2027-01-11','2027-02-28']],[['2027-03-01','','SAG Bond Posted']]],
 'Storyboards and Shot List':[[],[['2027-03-03','','Shot List Review']]],
 'Sets, Props and Wardrobe':[[['Sets, Props and Wardrobe','2027-01-18','2027-03-05']],[['2027-02-26','','Final Changes to the Look']]],
 'Equipment':[[['Bids','2027-02-22','2027-02-28']],[['2027-03-01','','Equipment Ordered'],['2027-03-04','','Equipment Checkout']]],
 'Final Preparation':[[],[['2027-02-22','2027-02-26','Tech Scout'],['2027-03-01','2027-03-05','Rehearsals and Read-Through'],['2027-03-02','','Final Production Meeting']]]}}};
