// Producer Hat part 1 (Dec 14 rebuild): a part 1 record moves to the new model. Cloud harness only.
// Run: STEPS=./hat2b.mjs node jb.mjs out
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);
  // a part 1 record (Dec 14, 12:25 AM model)
  await ev(()=>GroveShell.tool('hat','Producer’s Brief'));await w(2500);
  await ev(()=>{const h=GroveBoard.handle();h.put('phb',{t:'phb',ar:'hat',w:['hat'],d:{core:[
      {id:'c1',n:'June’s performance',dept:'Cast',cr:5,ad:1,own:'joint',links:{sc:['7'],role:['1'],loc:[]},req:[{id:'r1',n:'Lead in every scene',lv:'E'}],bk:{acc:1,why:'No other June',at:1}},
      {id:'c2',n:'The cider press',dept:'Art',cr:2,ad:4,own:'mine',links:{sc:['8']},req:[],fb:'Any old press'},
      {id:'c3',n:'Vintage primes',dept:'Camera & Lighting',cr:4,ad:4,own:'theirs',ownW:'Priya Kaur',links:{},req:[],bk:{v:'House primes'}}],
    kinds:[{id:'k1',n:'Three shoot days',note:'Hard maximum',kind:'Fixed'},{id:'k2',n:'Merging scenes',kind:'Ask first',who:'Max'}],
    acm:{'2506':'Fixed','3314':'Ask first'},sw:{'7':{w:5,land:['June says she won’t let him sell'],ch:[{id:'x',k:'pickup',det:'inserts',at:1}]}},scored:{at:1,dir:'Max'},locks:{sched:'2027-03-08'},
    roles:{'2':[{id:'t1',n:'Sixties',lv:'E',bk:{v:'Frank Doyle'}}]},dayreq:{'3':[{id:'d1',n:'Light before 9:30 AM',lv:'E'}]},log:[]}})});
  await w(1500);await ev(()=>GroveShell.tool('hat','Producer’s Brief'));await w(2500);
  const o=await ev(()=>GroveHat.rec());const by=n=>o.el.find(x=>x.n===n);
  ok('migrated in memory: version 2, elements made',o.v===2&&o.el.length===7);
  ok('core elements keep their tier from the old meters',by('June’s performance').tier==='Protect'&&by('The cider press').tier==='Gives first'&&by('Vintage primes').tier==='Flex');
  ok('importance from Critical',by('June’s performance').imp===5);
  ok('departments mapped to People’s list',by('June’s performance').home==='CAST'&&by('The cider press').home==='ART DEPARTMENT'&&by('Vintage primes').home==='CAMERA');
  ok('role link becomes the role’s scenes',by('June’s performance').srv.sc.includes('7')&&by('June’s performance').srv.sc.length>5);
  ok('decision owner → Check with (joint = the director, theirs = their call)',/Max/.test(by('June’s performance').cw)&&by('Vintage primes').cw==='Priya Kaur'&&by('Vintage primes').their);
  ok('second choice / accepted without / fallback → Plan B',by('June’s performance').pb.k==='none'&&by('Vintage primes').pb.v==='House primes'&&by('The cider press').pb.k==='less');
  ok('role traits → a role element with requirements',by('Walt')&&by('Walt').req[0].n==='Sixties'&&by('Walt').pb.v==='Frank Doyle'&&by('Walt').ck==='2');
  ok('day requirements → a day element',o.el.some(x=>x.srv.day.includes('3')&&x.req[0].n==='Light before 9:30 AM'));
  ok('her own items: Fixed stays Fixed, Ask first → To place with Check with',by('Three shoot days').tier==='Fixed'&&!by('Merging scenes').tier&&/Max/.test(by('Merging scenes').cw));
  ok('scene weights, scoring and locks carried over',o.sw['7'].w===5&&!!o.scored&&o.locks.sched==='2027-03-08');
  ok('old marks still read in the Cap Solver until set there',await ev(()=>GroveHat.acctMark('2506')==='Fixed'));
  ok('the old record is kept untouched',!!(o.old&&o.old.core.length===3));
  await ev(()=>GroveHat.tab('el'));await w(800);
  await page.locator('.hb-erow:has(.hb-nm:text-is("Walt"))').click();await w(600);await page.locator('.hb-pan button[aria-label="Importance 4"]').click();await w(1200);
  ok('first edit saves the new model',await ev(()=>{const r=GroveBoard.handle().get('phb');return r.d.v===2&&r.d.el.length===7&&r.d.el.find(x=>x.n==='Walt').imp===4}));
  await shot('c02-migrated');ok('no page errors',!errs.length);
};
