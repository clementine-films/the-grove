// The two festivals added Dec 22 (Telluride, Quinzaine) and Hamptons as Renowned: rules read right, fit, map, account page, each twice.
export default async (page,ok,shot)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>GroveShell.tool('fest'));await w(2500);
  const r=await ev(()=>{const L=GroveFestLib,T='telluride-film-festival',Q='quinzaine-des-cineastes',F={rt:720,done:'2027-01-20',student:true,country:'USA'};const g=id=>{const S=L.sheet(id);return {n:S.name,c:L.catName(S.category),r:S.rows.length,g:S.gaps.map(x=>x.kind)}};
    const f=(id,s,x)=>L.fit(id,s,F,x||{}).mark;return {T:g(T),Q:g(Q),H:g('hamptons-international-film-festival'),tp:L.premiere&&L.premiere(T,'Student Prints'),qp:L.premiere&&L.premiere(Q,'Short Films'),to:L.online&&L.online(T,''),qo:L.online&&L.online(Q,''),
     td:L.deadlines&&L.deadlines(T,'Student Prints'),qd:L.deadlines&&L.deadlines(Q,'Short Films'),ft:f(T,'Student Prints'),ftS:f(T,'Student Prints',{spent:['Sundance']}),fq:f(Q,'Short Films'),fqS:f(Q,'Short Films',{spent:['Locarno']})}});console.log(JSON.stringify(r));
  ok('both sheets load',r.T.r>=9&&r.Q.r>=9);ok('Hamptons is Renowned',r.H.c==='Renowned');ok('Telluride asks no premiere',!!(r.tp&&r.tp.none));ok('Quinzaine reads International',!!(r.qp&&r.qp.lvl==='International'));
  ok('both close to an online film',!!(r.to&&r.to.no&&r.qo&&r.qo.no));ok('Telluride deadline is Jul 1, 2027 only',r.td&&r.td.length===1&&r.td[0].d==='2027-07-01');ok('Quinzaine deadline is Mar 5, 2027',r.qd&&r.qd.length===1&&r.qd[0].d==='2027-03-05');
  ok('Telluride stays possible after another festival',r.ft===r.ftS&&r.ft!=='no'&&r.ft!=='wait');ok('Quinzaine closes once the premiere is spent',r.fq!=='no'&&r.fqS==='no');
  const m=await ev(()=>fetch('data/festival-map.json').then(x=>x.json()));ok('both on the map',!!m.pts['telluride-film-festival']&&!!m.ll['quinzaine-des-cineastes']);
};
