/* Orchard Hours. The papers, cards, drives and places follow the sample production; people, dates and festivals are made up to fill the pages. */
const DOCIX=[
['Script',[['Screenplay','Max Reyes',['Original screenplay'],'Signed','Owner & Sources'],['Collaboration Agreement',['Max Reyes','Arsh Dhillon'],['Work for hire'],'Signed','Owner & Sources']]],
['Cast Releases',[['June','Tess Albright',[],'Signed','Releases'],['Walt','Harold Brenner',[],'Signed','Releases'],['Marisol','Luz Cardenas',[],'Sent','Releases'],['Regular','Gil Ostrow',['Day 5'],'Not Sent','Releases'],['Background','Ana Reyes',['Day 5'],'Signed','Releases'],['Background','Milo Reyes',['Day 5','Minor, signed by a parent'],'Sent','Releases']]],
['Crew Agreements',[['Director of Photography','Kai Moreno',[],'Signed','Releases'],['Editor','Priya Nair',[],'Signed','Releases'],['Composer','Owen Hale',['Score','All media'],'Sent','Releases']]],
['Music Licenses',[['Radio Song in the Kitchen','',['Sync License','Festivals only'],'Planned','Clearances'],['Radio Song in the Kitchen','',['Master License','Festivals only'],'To Do','Clearances'],['Orchard Hours, Main Theme','Owen Hale',['Original','All media'],'Cleared','Clearances']]],
['On-Screen Clearances',[['Feed Bags in the Barn','',['Replaced with a made-up brand'],'Cleared','Clearances'],['Coffee Can Label','',['Replaced with a made-up brand'],'Cleared','Clearances'],['Truck Badge and Plates','',['Kept out of frame'],'Planned','Clearances'],['Family Photos, Kitchen Wall','Dale Whitcomb',['Permission','All media'],'Cleared','Clearances'],['Farm Stand’s Own Sign','Rosa Whitcomb',['Permission'],'Planned','Clearances']]],
['Location Agreements',[['Orchard','Dale Whitcomb',['Days 1 and 2'],'Signed','Locations'],['Farmhouse','Dale Whitcomb',['Days 3 and 4'],'Signed','Locations'],['Farm Stand','Rosa Whitcomb',['Day 5'],'Sent','Locations']]],
['Registrations',[['Copyright Registration','U.S. Copyright Office',['Screenplay','PAu 4-000-000'],'Nov 9, 2026','Registrations']]]];
const DRV={copies:2,cols:['Drive A, Master','Drive B, Backup'],
 drives:[['Drive A, Master','Kai Moreno','Edit room','Mon, Dec 21'],['Drive B, Backup','Arsh Dhillon','Production office','Mon, Dec 21'],['Drive C, Editor’s Copy','Priya Nair','','Not Checked Yet']],
 days:[['Day 1|Sat, Dec 19',[['A001','Camera A',1,1],['A002','Camera A',1,1],['S001','Sound',1,1]]],['Day 2|Sun, Dec 20',[['A003','Camera A',1,0],['A004','Camera A',1,1],['B001','Camera B',1,1],['S002','Sound',1,1]]],['Day 3|Mon, Dec 21',[['A005','Camera A',1,1],['A006','Camera A',1,1],['S003','Sound',1,1]]],['Day 4|Tue, Dec 22',[['A007','Camera A',0,0],['A008','Camera A',0,0],['S004','Sound',0,0]]]]};
const SUBS=[
['Mar 1, 2027','Hudson Valley Shorts','Narrative Shorts','Fine Cut','$35','FilmFreeway','Accepted','',['Offer came with two passes']],
['Mar 4, 2027','Riverside International Film Festival','Student Competition','Fine Cut','$45','FilmFreeway','Rejected','',[]],
['Mar 9, 2027','First Light Festival','','Fine Cut','Waived','Festival’s own site','Submitted','Nadia Ferro',['Waiver came from the programmer','Asks for a world premiere']],
['Mar 9, 2027','Cape Shorts Week','Under 15 Minutes','Fine Cut','$30','FilmFreeway','Submitted','',[]],
['Mar 22, 2027','Mercer Street Student Showcase','','Picture Lock','No fee','Email','Offer','Prof. Lena Osei',['Answer by Apr 12'],'Invitation'],
['Apr 2, 2027','Northern Lakes Film Festival','Narrative Shorts','Picture Lock','$40','FilmFreeway','Submitted','',[]],
['Apr 18, 2027','Festival de Cortos de la Sierra','Cortometrajes Internacionales','Final','€20','Shortfilmdepot','Submitted','Luz Cardenas',['Needs Spanish subtitles']],
['May 3, 2027','Brooklyn Rooftop Shorts','','Final','$25','FilmFreeway','Withdrawn','',['Dates overlap with Hudson Valley Shorts']],
['Jun 15, 2027','Low Country Film Festival','Family Stories','Final','$35','FilmFreeway','Planned','Nadia Ferro',[]]];
