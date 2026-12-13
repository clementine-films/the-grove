S='https://filmfreeway.com/SIFF'
C='https://www.chicagofilmfestival.com/festival/submit/'
D={
'seattle-international-film-festival':dict(site='https://www.siff.net',dates={'start':'2027-05-13','end':'2027-05-23','src':S},
 rows=[('deadline','Shorts','2027: Oct 1, 2026 $60 · Dec 17, 2026 $80 · late Jan 7, 2027 $100; notification about Apr 9, 2027',S),
  ('runtime','Shorts','40 minutes or less (narrative, animated, experimental, documentary)',S),('completion','Shorts','Premiered on or after January 2026',S),
  ('premiere','Shorts','At least a Western Washington premiere; preference for films not yet shown in the Pacific Northwest',S),
  ('online','Shorts','Already broadcast or on U.S. VOD/virtual cinema = ineligible',S),('screener format','Shorts','Secure online screener (e.g. Vimeo); later updates may not be viewed',S),
  ('qualifies for','Shorts','Festival states Oscar qualifier in all three short categories; Canadian Screen Awards',S),
  ('other','Shorts','Three $2,500 jury prizes (Live Action, Animation, Documentary); audience Golden Space Needle awards',S)],
 why={'prestige':'One of the largest U.S. festivals','prizes':'$2,500 × 3'}),
'chicago-international-film-festival':dict(site='https://www.chicagofilmfestival.com',dates={'start':None,'end':None,'src':C,'note':'October; 2026 ran Oct 14–25'},
 sections=[{'name':'Shorts competition','notes':''},{'name':'City & State','notes':'Illinois filmmakers'}],
 rows=[('runtime','Shorts','Under 40 minutes',C),('completion','All','Reference (62nd/2026 call): completed after Aug 1, 2025',C),
  ('premiere','All','At least a Chicago premiere; U.S. premieres get priority; private cast/crew screenings OK',C),
  ('prior festivals','All','No public theatrical screening in the Chicago area, U.S. theatrical run or U.S. TV airing before the festival',C),
  ('online','Shorts','Shorts under 40 min may be available online',C)],
 notes=['2027 call and fees not read.'],why={'prestige':'North America’s longest-running competitive festival'}),
}
