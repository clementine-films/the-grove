import json,re
R='2026-12-13'
AC='https://www.oscars.org/sites/oscars/files/2026-05/99AA_Shorts%20Qualifying%20Festivals.pdf'
# name, city, country, group, category, oscar award(s) on 99th list or None, extra
F=[
('Sundance Film Festival','Boulder, CO','USA','elite','elite','Short Film Grand Jury Prize; Jury Awards: Intl Fiction, U.S. Fiction, Animation, Nonfiction',{}),
('Cannes Film Festival','Cannes','France','elite','elite',"Palme d'Or – Best Short Film",{'also':['student (La Cinef)']}),
('Berlinale','Berlin','Germany','elite','elite','Golden Bear – Short Film',{}),
('Venice Film Festival','Venice','Italy','elite','elite','Orizzonti – Best Short Film',{}),
('Locarno Film Festival','Locarno','Switzerland','elite','elite','Pardino – Best Intl Short; Pardino – Best Swiss Short',{}),
('International Film Festival Rotterdam','Rotterdam','Netherlands','elite','elite',None,{}),
('Toronto International Film Festival','Toronto','Canada','elite','elite','Best Intl Short; Best Canadian Short',{}),
('SXSW Film & TV Festival','Austin, TX','USA','elite','elite','Shorts Jury Awards: Animated, Documentary, Narrative',{}),
('BFI London Film Festival','London','UK','elite','elite',None,{}),
('Palm Springs ShortFest','Palm Springs, CA','USA','shorts','shorts','Best of Festival; Best Animated; Best Documentary; Best Live Action (15 min and under); Best Live Action (over 15 min)',{}),
('Clermont-Ferrand International Short Film Festival','Clermont-Ferrand','France','shorts','shorts','Grand Prix – Intl; Grand Prix – National',{}),
('Aspen Shortsfest','Aspen, CO','USA','shorts','shorts','Best Animation, Comedy, Documentary, Drama, Short Short',{}),
('Tampere Film Festival','Tampere','Finland','shorts','shorts','Grand Prix – Intl; Best Fiction – Intl; Best Documentary – Intl; Main Prize – National',{}),
('Encounters Film Festival','Bristol','UK','shorts','shorts',None,{}),
('Interfilm Berlin','Berlin','Germany','shorts','shorts','Best Animation; Best Live Action (Intl Competition)',{}),
('HollyShorts Film Festival','Los Angeles, CA','USA','shorts','shorts','Best Short Grand Prize; Animation; Live Action; Documentary',{}),
('LA Shorts International Film Festival','Los Angeles, CA','USA','shorts','shorts','Best of Fest; Animation; Documentary; Best Intl',{}),
('Oberhausen International Short Film Festival','Oberhausen','Germany','shorts','shorts','Grand Prize of the City; Grand Prize – German Competition',{}),
('AFI Fest','Los Angeles, CA','USA','us_oq','second tier','Grand Jury Prize – Animated, Documentary, Live Action Short',{}),
('Austin Film Festival','Austin, TX','USA','us_oq','second tier','Jury Awards – Animated, Documentary, Narrative Short',{}),
('Cleveland International Film Festival','Cleveland, OH','USA','us_oq','second tier','Best Animated, Documentary, Live Action Short',{}),
('Florida Film Festival','Orlando, FL','USA','us_oq','second tier','Grand Jury Award – Animated, Documentary, Narrative Short',{}),
('Atlanta Film Festival','Atlanta, GA','USA','us_oq','second tier','Best Animated, Documentary, Narrative Short',{}),
('Nashville Film Festival','Nashville, TN','USA','us_oq','second tier','Best Animated, Documentary, Narrative Short',{}),
('Seattle International Film Festival','Seattle, WA','USA','us_oq','second tier','Grand Jury Prize – Animated, Documentary, Live Action Short',{}),
('Chicago International Film Festival','Chicago, IL','USA','us_oq','second tier','Gold Hugo – Animated, Documentary, Live Action Short',{}),
('Indy Shorts International Film Festival','Indianapolis, IN','USA','us_oq','shorts','Grand Prize – Animated, Documentary, Narrative',{}),
('Rhode Island International Film Festival','Providence, RI','USA','us_oq','shorts',None,{}),
('Ann Arbor Film Festival','Ann Arbor, MI','USA','us_oq','special focus','Ken Burns Best of Fest; Chris Frayne Animation; Kasdan Narrative',{}),
('BlackStar Film Festival','Philadelphia, PA','USA','us_oq','special focus','Short Documentary Jury; Short Narrative Jury',{}),
('Student Academy Awards','Los Angeles, CA','USA','student','student','Award route: Gold, Silver or Bronze medal qualifies the film (Academy rules)',{'route':True}),
('BAFTA Student Film Awards','Los Angeles, CA','USA','student','student',None,{'route':True}),
('NYU Tisch First Run Film Festival','New York, NY','USA','student','student',None,{'schoolOnly':'NYU'}),
('Savannah Film Festival','Savannah, GA','USA','student','student',None,{}),
('National Film Festival for Talented Youth (NFFTY)','Seattle, WA','USA','student','student',None,{}),
('Sehsüchte International Student Film Festival','Potsdam','Germany','student','student',None,{}),
('Camerimage','Toruń','Poland','student','student','Golden Frog – Short Documentary only',{}),
('Tribeca Festival','New York, NY','USA','nyc','elite','Best Animated; Best Short Documentary; Best Narrative Short',{}),
('New York Film Festival','New York, NY','USA','nyc','elite',None,{}),
('BAMcinemaFest','Brooklyn, NY','USA','nyc','regional',None,{}),
('Brooklyn Film Festival','Brooklyn, NY','USA','nyc','regional',None,{}),
('Urbanworld Film Festival','New York, NY','USA','nyc','special focus','Best Narrative Short (U.S.)',{}),
('NewFest','New York, NY','USA','nyc','special focus',None,{}),
('Asian American International Film Festival','New York, NY','USA','nyc','special focus',None,{}),
('Rooftop Films','New York, NY','USA','nyc','regional',None,{}),
('Hamptons International Film Festival','East Hampton, NY','USA','nyc','regional','Best Narrative Short; Best Documentary Short',{}),
('Woodstock Film Festival','Woodstock, NY','USA','nyc','regional','Best Animated, Narrative, Documentary Short',{}),
('Montclair Film','Montclair, NJ','USA','nyc','regional',None,{}),
('San Sebastián International Film Festival','San Sebastián','Spain','intl','elite',None,{'also':['student (Nest)']}),
('Busan International Film Festival','Busan','South Korea','intl','second tier',None,{}),
('Melbourne International Film Festival','Melbourne','Australia','intl','second tier','City of Melbourne Grand Prix; Best Australian Short; Best Animation; Best Documentary Short',{}),
('Edinburgh International Film Festival','Edinburgh','UK','intl','second tier',None,{}),
('Cork International Film Festival','Cork','Ireland','intl','shorts','Grand Prix – Intl Short; Irish Short; Documentary Short',{}),
('Glasgow Short Film Festival','Glasgow','UK','intl','shorts',None,{}),
('Hamburg International Short Film Festival','Hamburg','Germany','intl','shorts',None,{}),
('VIS Vienna Shorts','Vienna','Austria','intl','shorts','Vienna Short Film Award; ASIFA Austria Award; Austrian Short Film Award',{}),
('Uppsala International Short Film Festival','Uppsala','Sweden','intl','shorts','Uppsala Grand Prix; Best Swedish Short',{}),
('Regard — Saguenay International Short Film Festival','Saguenay','Canada','intl','shorts','Grand Prix; Canadian Grand Prix',{}),
('Sarajevo Film Festival','Sarajevo','Bosnia and Herzegovina','intl','second tier','Heart of Sarajevo – Best Short; Best European Short',{}),
('Palm Springs International Film Festival','Palm Springs, CA','USA','us_more','second tier',None,{}),
('Slamdance Film Festival','Los Angeles, CA','USA','us_more','second tier','Grand Jury Award – Animated, Narrative Short',{}),
('New Orleans Film Festival','New Orleans, LA','USA','us_more','second tier','Helen Hill Animated, Documentary, Narrative Short Jury Awards',{}),
('Outfest Los Angeles','Los Angeles, CA','USA','us_more','special focus',None,{}),
('Santa Barbara International Film Festival','Santa Barbara, CA','USA','us_more','second tier','Best Animated, Live Action, Documentary Short',{}),
('Mill Valley Film Festival','Mill Valley, CA','USA','us_more','regional',None,{}),
('Denver Film Festival','Denver, CO','USA','us_more','regional',None,{}),
('Philadelphia Film Festival','Philadelphia, PA','USA','us_more','regional',None,{}),
('Sarasota Film Festival','Sarasota, FL','USA','us_more','regional',None,{}),
('Fantastic Fest','Austin, TX','USA','genre','special focus',None,{}),
('Sitges Film Festival','Sitges','Spain','genre','special focus','SOFC Best Short; Best Animated Short',{}),
('Fantasia International Film Festival','Montreal','Canada','genre','special focus',None,{}),
('Beyond Fest','Los Angeles, CA','USA','genre','special focus',None,{}),
('Screamfest','Los Angeles, CA','USA','genre','special focus',None,{}),
('Overlook Film Festival','New Orleans, LA','USA','genre','special focus',None,{}),
('Neuchâtel International Fantastic Film Festival','Neuchâtel','Switzerland','genre','special focus',None,{}),
('Brooklyn Horror Film Festival','Brooklyn, NY','USA','genre','special focus',None,{}),
('Popcorn Frights','Miami, FL','USA','genre','special focus',None,{}),
]
# marks the Dec 12 list doc had as Oscar-qualifying
LISTED={'Sundance Film Festival','Cannes Film Festival','Berlinale','Venice Film Festival','Locarno Film Festival','Toronto International Film Festival','SXSW Film & TV Festival','Palm Springs ShortFest','Clermont-Ferrand International Short Film Festival','Aspen Shortsfest','Tampere Film Festival','Encounters Film Festival','HollyShorts Film Festival','LA Shorts International Film Festival','AFI Fest','Austin Film Festival','Cleveland International Film Festival','Florida Film Festival','Atlanta Film Festival','Nashville Film Festival','Seattle International Film Festival','Chicago International Film Festival','Indy Shorts International Film Festival','Rhode Island International Film Festival','Ann Arbor Film Festival','BlackStar Film Festival','Savannah Film Festival','Tribeca Festival','Brooklyn Film Festival','Hamptons International Film Festival','Woodstock Film Festival','Melbourne International Film Festival','Cork International Film Festival','New Orleans Film Festival','Outfest Los Angeles'}
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower().replace('é','e').replace('ü','u').replace('â','a')).strip('-')
out=[];changes=[]
for n,c,co,g,cat,osc,x in F:
  rec={'id':slug(n),'name':n,'city':c,'country':co,'group':g,'category':cat,'sameCity':[],'site':None,
       'oscar':{'qualifies':bool(osc),'awards':osc,'list':'99th','src':AC,'read':R},
       'dates':None,'sections':[],'rows':[],'why':{},'payToPlay':None,'notes':[],'verified':False,'researched':False}
  rec.update(x); out.append(rec)
  was=n in LISTED; now=bool(osc) and not x.get('route')
  if was!=now and not x.get('route'): changes.append((n,'yes' if now else 'no'))
# same-city groups
cities={}
for r in out: cities.setdefault(r['city'].replace('Brooklyn, NY','New York, NY'),[]).append(r['id'])
for r in out:
  r['sameCity']=[i for i in cities[r['city'].replace('Brooklyn, NY','New York, NY')] if i!=r['id']]
doc={'kind':'grove-festival-rules','cycle':'2027','built':R,
 'about':'Starter festival rule sheets for Rules & Requirements. Read from each festival\'s own site (and the Academy for Oscar marks). Every row carries its source and date read; nothing is verified until the user ticks it; flag when the year turns.',
 'academy':{'list':'99th Academy Awards Short Films Qualifying Festival List','window':'2025-10-01 to 2026-09-30','updated':'2026-04-10','src':AC,'read':R,
   'note':'The 100th list (wins Oct 1, 2026–Sep 30, 2027, which covers most 2027 festivals) is not published yet; re-check when it is.',
   'rules':'A short qualifies by winning a listed award (regardless of prior non-theatrical exhibition) or a Student Academy Award medal; submitted once, in the year it qualifies; must be identical to the qualifying version.'},
 'festivals':out}
json.dump(doc,open('/home/claude/the-grove/data/festival-rules-2027.json','w'),indent=1,ensure_ascii=False)
print(len(out)); [print(*c) for c in changes]
