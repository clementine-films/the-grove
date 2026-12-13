I1='https://iffr.com/en/iffr-pro-submissions/film-entry'
I2='https://iffr.com/en/wp-content/uploads/sites/2/2026/05/Terms-Conditions-submissions-IFFR-2027.pdf'
I3='https://iffr.com/en/awards-competitions/tiger-short-competition'
I4='https://iffr.com/en/frequently-asked-questions/professionals-faq/film-entry-films-eligible-for-submission'
T1='https://www.tiff.net/submissions'; T2='https://tiff.net/awards'
X1='https://sxsw.com/film-submissions/'; X2='https://support.sxsw.com/hc/en-us/articles/206421345-SHORTS-What-is-the-SXSW-premiere-and-eligibility-policy-for-short-films'
X3='https://cart.sxsw.com/products/filmapp-short'; X4='https://sxsw.com/film-tv-festival/'
F1='https://www.bfi.org.uk/explore-our-festivals/70th-bfi-london-film-festival-submissions'
F2='https://www.bfi.org.uk/explore-our-festivals/69th-bfi-london-film-festival-submissions-are-open'
D={
'international-film-festival-rotterdam':dict(site='https://iffr.com',
 dates={'start':'2027-01-28','end':'2027-02-07','src':I3},
 sections=[{'name':'Tiger Short Competition','notes':'22 films; three equal awards; open to all filmmakers, not only emerging'},{'name':'Short & mid-length programme (non-competitive)','notes':'Shorts also play in combined programmes and installations'}],
 rows=[('deadline','All shorts','2027 edition: early Jun 15, 2026 €40 · standard Aug 31, 2026 €55 · final Sep 15, 2026 (all ex. VAT, 17:00 CEST) (closed)',I1),
  ('runtime','All shorts','Under 64 minutes (1–63 min)',I4),
  ('completion','All shorts','Completed after Jan 1 of the year before the festival (2027: after Jan 1, 2026)',I1),
  ('premiere','Tiger Short Competition','World premiere in Rotterdam',I4),
  ('premiere','Short & mid-length programme (non-competitive)','World, international or European premiere; a Dutch-premiere-only short is not considered or refunded',I2),
  ('one entry','All shorts','A film submitted before and not selected is not reconsidered',I4),
  ('exhibition format','All shorts','Finished screening copy due six weeks before the festival',I1),
  ('other','Tiger Short Competition','Three Tiger Short Awards of €5,000 each',I3)],
 why={'prestige':'High','buyers':True,'press':True,'prizes':'3 × €5,000 (jury)','perks':None}),
'toronto-international-film-festival':dict(site='https://www.tiff.net',
 dates={'start':None,'end':None,'src':T1,'note':'52nd festival, September 2027; dates not posted'},
 sections=[{'name':'Short Cuts','notes':'Shorts section still runs (48 films in 2025)'}],
 rows=[('deadline','Short Cuts','2027 submissions not open yet; rules and deadlines to be posted',T1),
  ('qualifies for','Short Cuts','Best Intl Short and Best Canadian Short qualify for the Oscars (99th list)',None),
  ('other','Short Cuts','Awards: Best International Short, Best Canadian Short, Best Animated Short; each a $10,000 CAD bursary',T2)],
 notes=['Re-check runtime, premiere and fee rules when 2027 submissions open (usually spring).'],
 why={'prestige':'Highest','buyers':True,'press':True,'prizes':'$10,000 CAD bursaries (jury)','perks':None}),
'sxsw-film-tv-festival':dict(site='https://sxsw.com',
 dates={'start':'2027-03-15','end':'2027-03-21','src':X4},
 sections=[{'name':'Shorts competition','notes':'Narrative, Documentary, Animated (plus other shorts programs)'}],
 rows=[('deadline','All shorts','2027 edition: opened Jul 28, 2026; first Aug 25; second Sep 15 ($70); final Oct 1, 2026 ($90) (closed; late entry by coupon only)',X1),
  ('runtime','All shorts','Under 40 minutes',X3),
  ('completion','All shorts','Completed in 2025, 2026, or on track for early 2027',X2),
  ('premiere','All shorts','Premiere status tiers (World, North American, U.S.); none may have been broadcast/streamed on TV in any country',X2),
  ('online','All shorts','Not available on the Internet for any period before SXSW',X2),
  ('screener format','All shorts','Private online link (Vimeo, unlisted YouTube) working before you apply and kept unchanged until March; submissions only via sxsw.com',X3),
  ('exhibition format','All shorts','Invited films screen on DCP (2026 rules)',X3),
  ('qualifies for','Shorts competition','Narrative, Documentary and Animated short jury winners qualify for the Oscars; also BAFTA and Spirit Awards qualifying',X4)],
 why={'prestige':'High','buyers':True,'press':True,'prizes':'Jury awards','perks':None}),
'bfi-london-film-festival':dict(site='https://www.bfi.org.uk/london-film-festival',
 dates={'start':None,'end':None,'src':F1,'note':'71st edition, October 2027; dates not posted'},
 sections=[{'name':'Short Film Competition','notes':'Shortlisted from across the festival programme'}],
 rows=[('deadline','UK & Ireland shorts','2026 edition closed; 2025 reference: UK and Ireland shorts (25 min or less) and mid-length (26–50 min) by May 23, 17:00 BST',F2),
  ('runtime','UK & Ireland shorts','Shorts 25 minutes or less; mid-length 26–50 minutes',F2),
  ('other','All shorts','Open submissions are listed for UK and Ireland shorts only; a U.S. short likely enters by invitation. Confirm with the festival.',F2)],
 notes=['Important for NYU films: open submission appears limited to UK/Irish shorts.'],
 why={'prestige':'High','buyers':True,'press':True,'prizes':'Short Film Award (jury)','perks':None}),
}
