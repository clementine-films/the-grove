L='https://www.lashortsfest.com/submit-film'; L2='https://filmfreeway.com/LAShortsFest'
N='https://filmfreeway.com/NashFilm'
D={
'la-shorts-international-film-festival':dict(site='https://www.lashortsfest.com',dates=None,
 rows=[('deadline','Shorts','2027: early Oct 23, 2026 $49 · regular Nov 20 $59 · extended Dec 18, 2026 · late Jan 22, 2027; notification Feb 5, 2027',L),
  ('runtime','Shorts','40 minutes or under',L),('completion','All','Completed after Jan 1, 2026',L),
  ('premiere','All','Must not screen in Los Angeles County before the festival (FilmFreeway rules); site says LA screenings are weighed',L2),
  ('online','All','Prefers films not online before the festival',L),('subtitles','All','English subtitles for non-English films',L),
  ('other','All','Works in progress considered if finished 4 weeks before the festival; enter each film separately',L)],
 notes=['Festival dates not on the submit page (usually July). Beware similar names (Los Angeles Short Film Festival, LA Indie Shorts).'],
 why={'prestige':'Large LA shorts program'}),
'nashville-film-festival':dict(site='https://nashvillefilmfestival.org',dates=None,
 rows=[('runtime','Shorts','Under 40 minutes',N),('completion','All','Not premiered to the public (in person or virtually) before Jan 1, 2026 (58th festival)',N),
  ('premiere','All','At least a Tennessee premiere — no public festival screening or any screening in Tennessee before',N),
  ('online','All','Public online/streaming availability or theatrical release before the festival disqualifies',N),
  ('other','All','Alumni directors get full fee waivers for future submissions',N)],
 notes=['58th festival dates and deadlines not read.'],why={}),
}
