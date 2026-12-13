E1='https://www.encounters.film/submissions'; E2='https://filmfreeway.com/EncountersFilmFestival'
H='https://filmfreeway.com/HollyShortsFilmFestival'
I1='https://www.interfilm.de/en/service/submit-films-at-interfilm/'; I2='https://www.interfilm.de/en/interfilm-festival/about-the-festival/'
D={
'encounters-film-festival':dict(site='https://www.encounters.film',dates={'start':'2027-09-29','end':'2027-10-03','src':E1},
 sections=[{'name':'International Competition','notes':'Live Action, Animated, Documentary'},{'name':'Music Video','notes':''},{'name':'DepicT!','notes':'90 seconds or less; free'}],
 rows=[('deadline','All','2027: Dec 21, 2026 £25 (student £20) · Mar 8, 2027 £30/£25 · May 10 £40/£35 · final May 31 £40/£35; notification Jul 22, 2027',E2),
  ('runtime','All','40 minutes maximum including credits (DepicT! 90 seconds)',E2),('completion','All','Completed on or after Jan 1, 2026',E2),
  ('premiere','All','None required',E2),('online','All','Films already online are eligible',E2),('subtitles','All','English subtitles if selected',E2),
  ('qualifies for','All','BAFTA, BIFA, Grierson, Canadian Screen Awards, Goya; UK nominating festival for the European Film Awards',E1),
  ('other','All','£8,000 in cash prizes shared by winners',E1)],
 why={'prestige':'UK’s longest-running intl short competition','prizes':'£8,000 cash','buyers':True}),
'hollyshorts-film-festival':dict(site='https://www.hollyshorts.com',dates={'start':'2027-08-12','end':'2027-08-22','src':H},
 sections=[{'name':'Short Live Action','notes':'Plus animation, documentary and genre categories'}],
 rows=[('deadline','All','2027: early Jan 29 · regular Apr 2 · late May 7 · extended Jun 1, 2027; notification Jul 13 (fees not read)',H),
  ('runtime','Short Live Action','40 minutes or less',H),('premiere','All','Selected films must be a Los Angeles premiere (first LA screening)',H),
  ('qualifies for','Short Live Action','Best Short Live Action winner qualifies for the Oscars (99th list)',H)],
 notes=['Beware look-alike FilmFreeway listings (Hollywood ShortsFest, Holly Shorts Fest - HSF) — not the same festival.'],
 why={'prestige':'LA shorts with industry crowds','buyers':True}),
'interfilm-berlin':dict(site='https://www.interfilm.de',dates={'start':None,'end':None,'src':I1,'note':'November each year; 2026 ran Nov 10–15'},
 sections=[{'name':'International Competition','notes':'All forms and countries'},{'name':'KUKI (young audiences)','notes':'Sister festival; entries considered for both'}],
 rows=[('deadline','All','Reference 2026: Jan 26 – May 29 via Shortfilmdepot only',I1),('runtime','All','20 minutes maximum',I1),
  ('qualifies for','International Competition','Best Live Action and Best Animation winners eligible for the Oscars',I1),
  ('other','All','7,000+ submissions a year, about 500 selected; KUKI entry €8',I2)],
 why={'prestige':'Berlin’s oldest shorts festival'}),
}
