O='https://www.kurzfilmtage.de/de/festival/reglements/'
T1='https://tamperefilmfestival.fi/en/industry/competitions/regulations-international-competition-2027/'
T2='https://tamperefilmfestival.fi/en/industry/competitions/'
T3='https://tamperefilmfestival.fi/en/last-chance-to-enter-the-national-competition-submission-closes-on-1-december-2026/'
T4='https://tamperefilmfestival.fi/en/international-genre-competition-the-final-deadline-is-3-november/'
D={
'oberhausen-international-short-film-festival':dict(site='https://www.kurzfilmtage.de',dates={'start':'2027-04-27','end':'2027-05-02','src':O,'note':'73rd edition'},
 sections=[{'name':'International Competition','notes':''},{'name':'German Competition','notes':'German productions/co-productions'},{'name':"Children's and Youth Film Competition",'notes':''},{'name':'Music Video Competition','notes':'Own deadline'}],
 rows=[('deadline','All','2027: films Jan 18, 2027; music videos Feb 22, 2027. First five entries free, then €20 each',O),
  ('runtime','International Competition','35 minutes maximum (rare exceptions)',O),('runtime','German Competition','45 minutes maximum',O),
  ('completion','All','Completed after Jan 1, 2026 (2027 edition)',O),
  ('premiere','International Competition','Must not have screened at any German festival before Oberhausen',O),
  ('premiere',"Children's and Youth Film Competition",'No premiere required for international entries',O),
  ('online','International Competition','Selected films may stream 24 hours on THIS IS SHORT; consent not required to compete',O),
  ('qualifies for','International Competition','Jury nominates one film for the European Film Awards',O),
  ('other','International Competition','Grand Prize of the City €8,000; Main Prize €4,000; Förderpreis €1,500',O)],
 why={'prestige':'Experimental/formally bold shorts','prizes':'Cash (jury)'}),
'tampere-film-festival':dict(site='https://tamperefilmfestival.fi',dates={'start':'2027-03-10','end':'2027-03-14','src':T3},
 sections=[{'name':'International Competition','notes':''},{'name':'Genre Competition','notes':''},{'name':'National Competition','notes':'Finnish director or producer'}],
 rows=[('deadline','International & Genre','2027: final Nov 3, 2026, €20 (early-bird price until early September)',T4),
  ('runtime','International Competition','30 minutes maximum including credits',T1),
  ('completion','International Competition','Completed Jan 1, 2025 or later',T1),('premiere','All','Premiere not required',T1),
  ('one entry','All','A film can be submitted only once; working copies only if agreed in advance',T1),
  ('screener format','All','FilmFreeway or Shortfilmdepot; one 300 dpi still',T1),
  ('exhibition format','All','DCP or digital file (ProRes 422 or H.264)',T1),('subtitles','All','English or English subtitles throughout',T1),
  ('qualifies for','All','Festival states Oscar, BAFTA, Goya and EFA qualifying; FIAPF-accredited',T2),
  ('other','All','Submitting commits the film to screen if selected; no screening fee paid',T1)],
 why={'prestige':'Major European shorts competition','prizes':'Grand Prix (jury)'}),
}
