V1='https://www.labiennale.org/en/cinema/2026/submitting-film'
V2='https://web9.labiennale.org/Selezione26/One?culture=en'
V3='https://www.labiennale.org/en/cinema/2026/information'
L1='https://www.locarnofestival.ch/five-tips-short-films-submissions.html'
L2='https://www.locarnofestival.ch/extra/rules-regulations.html'
D={
'venice-film-festival':dict(site='https://www.labiennale.org/en/cinema',
 dates={'start':None,'end':None,'src':V1,'note':'84th edition (2027) not announced; 2026 ran Sep 2–12. Usually late Aug–early Sep.'},
 sections=[{'name':'Orizzonti Short Films (Orizzonti Corti)','notes':'Competition; own submission form'}],
 rows=[('deadline','Orizzonti Short Films','2026 cycle (reference until 2027 rules post): opens Feb 9; regular Apr 29, €80; late May 28, €100 (late fee from Apr 30)',V2),
  ('runtime','Orizzonti Short Films','20 minutes maximum including credits',V1),
  ('completion','Orizzonti Short Films','2026 cycle: completed after Sep 6, 2025 (about one year before the festival)',V1),
  ('premiere','Orizzonti Short Films','World premiere; never shown publicly in any form, anywhere',V3),
  ('qualifies for','Orizzonti Short Films','Orizzonti Best Short Film qualifies for the Oscars (99th list)',None)],
 why={'prestige':'Highest','buyers':True,'press':True,'prizes':'Orizzonti short award','perks':None}),
'locarno-film-festival':dict(site='https://www.locarnofestival.ch',
 dates={'start':None,'end':None,'src':L2,'note':'Locarno80 (2027); August, exact dates not on the rules page'},
 sections=[{'name':'Pardi di domani – Concorso Internazionale','notes':'Filmmakers who have not yet made a feature'},{'name':'Pardi di domani – Concorso Nazionale','notes':'Swiss productions and co-productions'}],
 rows=[('deadline','Pardi di domani','2027: Early Feb 18, CHF 40 · Regular Apr 8, CHF 60 · Late Apr 22, CHF 80 (all 2 pm Central European time); shorts fee applies up to 40 min',L1),
  ('runtime','Pardi di domani','59 minutes maximum; all genres',L2),
  ('premiere','Pardi di domani','World or international premiere',L2),
  ('other','Pardi di domani','Open only to filmmakers who have not yet made a feature-length film',L2),
  ('qualifies for','Pardi di domani','Pardino – Best Intl Short and Pardino – Best Swiss Short qualify for the Oscars (99th list)',None)],
 why={'prestige':'High','buyers':True,'press':True,'prizes':'Pardino awards (jury of three)','perks':None}),
}
