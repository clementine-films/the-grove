// an old saved film, written the way The Grove saved it before Dec 22: one goal, rounds A / B / C, Reach / Realistic / Safety, one plan's online date
export const OLD={film:{rt:1440,student:true,focus:['New York story'],city:'New York, NY'},early:{ready:'2027-01-22'},cur:'p1',
 plans:[{id:'p1',n:'Plan 1',goal:'premiere',lock:'2027-01-22',online:'2028-04-01',onlWhere:'',count:'',t:[
  ['tribeca-festival','Student shorts','A','Reach'],['quinzaine-des-cineastes','Short Films','A','Reach'],['palm-springs-shortfest','Live Action','A','Realistic'],['locarno-film-festival','Pardi di domani – Concorso Internazionale','A','Reach'],['sundance-film-festival','U.S. Short Films','A','Reach'],
  ['deadcenter-film-festival','Live Action or Animated','B',''],['st-louis-international-film-festival','Narrative Short','B',''],['new-hampshire-film-festival','Student Short','B',''],['santa-fe-international-film-festival','Narrative Short','B',''],['hamptons-international-film-festival','Narrative Short / Documentary Short competitions','B','Reach'],
  ['telluride-film-festival','Student Prints','C','Reach'],['sxsw-film-tv-festival','Shorts competition','C','Reach']].map(([fid,sec,rd,tag],i)=>({id:'t'+i,fid,sec,rd,yo:0,dl:'',nt:'',fs:'',fe:'',fee:'',my:'',tag}))},
  {id:'p2',n:'Plan 2',goal:'awards',lock:'',online:'',onlWhere:'',count:'10',t:[{id:'u1',fid:'deadcenter-film-festival',sec:'Live Action or Animated',rd:'A',yo:0,tag:'Safety'},{id:'u2',fid:'hollyshorts-film-festival',sec:'Short Live Action',rd:'B',yo:0,tag:''}]}],
 subs:[],pt:{},scr:[],aw:[],att:{},rep:{},bud:{},den:{}};
export const seed=(page,o)=>page.evaluate(o=>{const h=GroveShell.handle();h.put('fsp',{t:'fsp',ar:'fest',w:['fest'],d:o})},o||OLD);
