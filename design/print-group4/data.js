/* made up: every festival, date, fee, booking and answer. The film is the sample's. */
const FP={now:'2027-05-10',lock:'2027-04-30',online:'2028-04-01',
 T:[['A','Harbor Shorts Festival','New York Shorts','2027-05-14','2027-08-06','2027-09-10','2027-09-12','$45',{ent:'2027-05-03'}],
  ['A','Lakeside Film Festival','Student Shorts','2027-06-04','2027-08-20','2027-10-07','2027-10-10','$35',{pre:'U.S.'}],
  ['B','Fern Valley Film Festival','Short Films','2027-06-18','2027-09-03','2027-10-08','2027-10-11','Free',{}],
  ['B','Millrace Festival','Shorts','2027-07-02','','2027-11-04','2027-11-07','',{ref:1,why:'Premiere rule not posted'}],
  ['C','Quarry Street Student Showcase','Student Films','2027-08-13','2027-10-01','2027-11-12','2027-11-14','$20',{}],
  ['C','Tidewater Shorts','Narrative','2027-09-24','2027-11-19','2028-01-20','2028-01-23','$30',{}]],
 out:[['Northlight Film Festival','Deadline was before picture lock'],['Cinder Genre Festival','Drama isn’t eligible']]};
const SP={f:'Harbor Shorts Festival',city:'New York',fs:'2027-09-10',fe:'2027-09-12',label:'World Premiere',
 slots:[['2027-09-10','7:30 PM','Mercer Street Theater','6:45 PM',['9:00 PM','On stage, about 15 minutes, with the director and lead actor']],['2027-09-12','1:15 PM','The Annex, Screen 2','12:45 PM',null]],
 clash:[['2027-09-10','7:00 PM','Filmmaker Welcome Drinks'],['2027-09-12','12:30 PM','Awards Lunch']],emb:'2027-09-27',embT:'The online premiere date\nWhere the film will be released',
 cov:'Two passes\nHotel for the director, Thu to Sun',
 book:[[['Train to New York','7QK2LM','Sep 9 - 3:00-5:00 PM'],['Train from New York','7QK2LM','Sep 12 - 3:00-5:00 PM']],
  [['Hotel Alder','Brooklyn, NY','Sep 9-12','Check-in: 12:00 PM','Confirmation: HA-20418']],
  [['Bibi Wine Bar','East Village','Cast & Crew Premiere Dinner','Sep 10 - 8:00 PM, Party of 8']]],
 /* the same dinner as a date and time, so the itinerary can check it */
 ev:[['2027-09-10','8:00 PM','Cast & Crew Premiere Dinner']],
 see:[['2027-09-10','3:00 PM','Shorts 1','The Annex, Screen 1'],['2027-09-11','2:00 PM','The Long Field','Feature, Mercer Street Theater'],['2027-09-11','7:00 PM','Student Shorts','The Annex, Screen 2']],
 go:[['2027-09-11','11:00 AM','Producers’ Breakfast','Festival Lounge'],['2027-09-11','4:30 PM','From Short to Feature','Panel, Mercer Street Theater'],['2027-09-12','10:00 AM','Filmmaker Brunch','Festival Lounge']],
 talk:['We shot in five days, in an orchard that was still being worked. The farmers’ schedule set ours.','June never says why she came back. We want the audience to argue about it on the way out.','The ledger is real. It belonged to the family who lent us the farmhouse.'],
 qa:[['Where did the story come from?','The director’s grandfather kept a ledger of every tree he planted. The film started with one page of it.'],['How did you light the night scenes?','Almost everything came from lamps already in the house, with one soft source outside the window.'],['What’s next?','A feature that starts where this film ends. The script is in its second draft.'],['How did you find the lead?','She came in to read for a smaller part and stayed for an hour.']]};
const DL={R:[['NYU Tisch','2027-05-21'],['Harbor Shorts Festival','2027-08-27'],['Lakeside Film Festival','2027-09-17'],['Orchard Lane Distribution','2027-11-01'],['Fern Valley Film Festival','2027-09-24'],['Hudson Public Media','2028-01-14']],
 G:[['Picture',[['Final Master',['ProRes 422 HQ, 1920 × 1080','','','ProRes 422 HQ, 3840 × 2160','','ProRes 422 HQ, 1920 × 1080']],['DCP',['','2K, 24 fps, not encrypted','2K, 24 fps, not encrypted','','2K, 24 fps, not encrypted','']],['Screener',['H.264, under 5 GB','H.264, under 5 GB','H.264, under 10 GB','','H.264, under 5 GB','']],['Textless Elements',['','','','Titles and end credits','','*']]]],
  ['Sound',[['5.1 Mix',['','*','*','48 kHz, 24-bit','*','']],['Stereo Mix',['48 kHz, 24-bit','','','48 kHz, 24-bit','','48 kHz, 24-bit']],['Music and Effects Track',['','','','*','','']]]],
  ['Text on Screen',[['Captions',['SRT file, English','Burned into the DCP','SRT file, English','SDH, SCC file','SRT file, English','SDH, SCC file']]]],
  ['Publicity',[['Stills',['2 stills, 300 dpi','3 stills, 300 dpi','3 stills, 300 dpi','10 stills, 300 dpi, captioned','3 stills, 300 dpi','5 stills, 300 dpi']],['Poster',['','27 × 40 in, PDF','27 × 40 in, PDF','Layered file','27 × 40 in, PDF','']],['Synopsis',['','Under 50 words','Under 75 words','Three lengths','Under 50 words','Under 100 words']],['Trailer',['','Under 60 seconds','','Under 90 seconds','','']]]],
  ['Paperwork',[['Final Credits',['*','','','*','','*']],['Music Cue Sheet',['*','','','*','','*']],['Chain of Title',['','','','*','','*']]]]]};
