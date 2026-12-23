/* The Grove · Clearances Log, the Casting prints and Skins (approved by Arsh Dhillon Dec 22, 2026, 10:56 PM; the mock
   design/print-casting is the spec). The tools hand over plain data; each function here returns a section GrovePrint
   lays out through GroveHouse.lay, in the shared header, type and footer.
   GrovePages.clear · sign · room · form · brk · skins · cand */
(function(){
  'use strict';
  const G=GroveHouse,e=s=>G.e(G.blank(s)),br=s=>e(s).replace(/\n/g,'<br>');
  const css=`/* shared pieces: a name in the margin with its rows beside it, answer boxes, lines to write on */
.kq0{color:#b00012;font-weight:700}
.kqst{display:grid;grid-auto-flow:column;grid-auto-columns:auto;justify-content:space-between;gap:26px;margin:-2px 0 18px;font-size:13.5px;font-weight:700;line-height:1.35}.kqst span{display:block;font:400 11.5px/1.35 Lato,sans-serif}.kqst>div{min-width:0;overflow-wrap:anywhere}
.kqg{display:grid;grid-template-columns:128px minmax(0,1fr);gap:0 16px}.kqg.a{border-top:2px solid var(--t);margin-top:7px}.hd+.kqg.a,.run+.kqg.a,.kqh+.kqg.a,.kqst+.kqg.a{margin-top:0}.hd+.kqg.a,.run+.kqg.a,.kqh+.kqg.a{border-top:0}
.kqg h3{font:600 22px/1.05 "EB Garamond",serif;margin:0;padding-top:9px;overflow-wrap:break-word}.kqg h3 small{display:block;font:700 12.5px/1.35 Lato,sans-serif;margin-top:3px}
.kqg>div{min-width:0;border-top:1px solid var(--ln);padding:8px 0 9px}.kqg.a>div{border-top:0}
.kqh{display:flex;justify-content:space-between;align-items:baseline;gap:16px;border-bottom:2px solid var(--t);padding:18px 0 6px;font:600 28px/1.05 "EB Garamond",serif}.hd+.kqh,.run+.kqh{padding-top:0}.kqh span{font:700 13px Lato,sans-serif}
.kqb{display:inline-flex;gap:6px;align-items:center;font-weight:700;font-size:13.5px;white-space:nowrap}.kqb i{width:16px;height:16px;border:1.5px solid #111;flex:none}.kqb.on{font-weight:900}.kqb.on i{background:#111}
.kqy{display:flex;gap:16px}
.kqs{display:inline-flex;gap:6px;align-items:flex-start;font-weight:700;font-size:13px}.kqs i{flex:none;width:12px;height:12px;margin-top:3px;border:1.5px solid currentColor}.kqs.s0,.kqs.sx{color:#b00012}.kqs.s1 i{border-style:dashed}.kqs.s3{color:#1f6b2a}.kqs.s3 i{background:currentColor}.kqs.sx i{background:linear-gradient(135deg,transparent 42%,currentColor 42% 58%,transparent 58%)}
.kqn{font:600 27px/1.15 "EB Garamond",serif;margin:0;padding:6px 0}
/* clearances */
.kqo{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr) 104px;gap:14px;font-size:13px;line-height:1.35}.kqo>*{min-width:0;overflow-wrap:anywhere}.kqo b{display:block;font-size:14.5px;line-height:1.25}.kqo .do{font-weight:700;font-size:13.5px}.kqo small,.kqr1 small{display:block;font-size:12px}
.kqr1{display:grid;grid-template-columns:minmax(0,1fr) 136px 112px 80px;gap:12px;font-size:13px;line-height:1.35}.kqr1>*{min-width:0;overflow-wrap:anywhere}.kqr1 b{font-size:14px}.kqr1.h{font:900 12px/1.3 Lato,sans-serif}.kqg.t>div{padding:4px 0 5px}.kqg.t.a{margin-top:0;border-top:1px solid #111}.kqg.t h3{font-size:17.5px;padding:4px 0 3px}.kqg.th{background:var(--t1);border-bottom:1px solid #111}.kqg.th>div{border:0;padding:6px 0 6px}.kqg.th+.kqg.t.a,.kqh+.kqg.t.a{border-top:0}
/* sign-in */
.kqi{display:grid;grid-template-columns:104px minmax(0,1fr) 126px 98px 98px 70px;align-items:stretch;border-bottom:1px solid #111;min-height:39px;font-size:14px}.kqi>*{padding:0 9px;display:flex;align-items:center;min-width:0;overflow-wrap:anywhere;border-left:1px solid var(--ln)}.kqi>:first-child{border-left:0;padding-left:0;font:600 21px/1 "EB Garamond",serif;white-space:nowrap}.kqi b{font-size:15px;line-height:1.2}
.kqi.h{min-height:0;border-bottom:2px solid var(--t)}.kqi.h>*{border-color:transparent;font:900 12px/1.3 Lato,sans-serif!important;padding-bottom:5px}
/* tapes and the room */
.kqm{display:grid;grid-template-columns:104px minmax(0,196px) minmax(0,1fr);gap:0 16px;border-top:1px solid var(--ln);padding:8px 0 10px}.kqm.a{border-top:0;padding-top:0}.kqm>*{min-width:0;overflow-wrap:anywhere}.kqm .t{font:600 23px/1.05 "EB Garamond",serif;white-space:nowrap}.kqm b{display:block;font-size:15.5px;line-height:1.2}.kqm span.r{display:block;font-size:13px}.kqm .p{font-size:13px;margin-top:3px}.kqm .kql{border-bottom:1px solid #111;height:21px}.kqm p{margin:5px 0 0;font-size:13px}
.kqop{display:grid;grid-template-columns:104px minmax(0,1fr);gap:16px;border-top:1px solid var(--ln);padding:5px 0;font-size:13px}.kqop b{font:600 16px/1.1 "EB Garamond",serif}.kqop.l{grid-template-columns:auto minmax(0,1fr)}
/* audition form */
.kqwho{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:34px;align-items:end;margin:0 0 18px}.kqwho b{display:block;font:600 34px/1.05 "EB Garamond",serif;overflow-wrap:anywhere}.kqwho b.s{font-size:24px}.kqwho b.e{border-bottom:1px solid #111;min-width:150px;height:34px}.kqwho span{font-size:12px}
.kqf{display:grid;grid-template-columns:142px minmax(0,1fr) minmax(0,1fr);gap:0 22px;padding-bottom:7px}.kqf.a{border-top:2px solid var(--t);margin-top:9px;padding-top:9px}.kqf h3{font:600 21px/1.05 "EB Garamond",serif;margin:0;overflow-wrap:break-word}.kqf>div{min-width:0;font-size:12.5px;font-weight:700}.kqf>.x{grid-column:2/-1}.kqf i.l{display:block;border-bottom:1px solid #111;height:27px}.kqf .kqy{flex-wrap:wrap;gap:6px 20px;padding:7px 0 4px}.kqf .kqb{font-weight:400}
/* breakdown */
.kqlog{font:600 25px/1.22 "EB Garamond",serif;margin:0 0 16px;text-wrap:pretty}
.kqro{display:grid;grid-template-columns:204px minmax(0,1fr);gap:20px;border-top:1px solid var(--ln);padding:9px 0 10px}.kqro.a{border-top:0}.kqro>*{min-width:0;overflow-wrap:anywhere}.kqro h3{font:600 25px/1.05 "EB Garamond",serif;margin:0}.kqro h3 small{display:block;font:700 13px/1.4 Lato,sans-serif;margin-top:4px}.kqro p{margin:2px 0 0;font-size:14.5px;line-height:1.45}.kqro p+p{margin-top:6px}
.kqsub{--o:var(--t);border:2px solid var(--o);padding:11px 16px 13px;margin-top:12px;font-size:15px;line-height:1.4}.kqsub b{color:var(--o);display:block;font:600 23px/1.1 "EB Garamond",serif;margin-bottom:3px}
/* skins */
.kqh.k{align-items:flex-end;border-bottom:0;padding-bottom:6px;font-size:26px}.kqh.k small{display:block;font:700 13px/1.35 Lato,sans-serif;margin-top:3px}.kqh.k .m{display:flex;gap:8px;align-items:center;padding-bottom:1px}.kqh.k .m i:not(.bx){width:76px;border-bottom:1px solid #111;height:16px}
.kqk{display:grid;grid-template-columns:26px minmax(0,1fr) 112px 72px 92px 78px 82px 66px;border-bottom:1px solid #111;min-height:41px;font-size:13px}.kqk>*{min-width:0;overflow-wrap:anywhere;padding:5px 8px;border-left:1px solid var(--ln);display:flex;flex-direction:column;justify-content:center}.kqk>:first-child,.kqk>:nth-child(2){border-left:0;padding-left:0}.kqk>:first-child{font-weight:700}.kqk b{font-size:15px;line-height:1.2}.kqk small{display:block;font-size:12px;line-height:1.3;margin-top:1px}.kqk .bx{width:16px;height:16px}.kqk .c{align-items:center}.kqk .in{flex-direction:row;align-items:center;justify-content:flex-start;gap:6px;font-size:12px}.kqk .no{padding:0;border:0}.kqh.k .m b{font:700 13px Lato,sans-serif}
.kqk.h{min-height:0;background:var(--t1);border-top:2px solid var(--t);border-bottom:1px solid #111;font:900 12px/1.2 Lato,sans-serif}.kqk.h>*{border-color:transparent}.kqk.h>:first-child{padding-left:0}
/* candidates */
.kqc{display:grid;grid-template-columns:104px repeat(var(--n),minmax(0,1fr));gap:0 18px;border-bottom:1px solid var(--ln);padding:8px 0 9px;font-size:13.5px;line-height:1.4}.kqc>*{min-width:0;overflow-wrap:anywhere}.kqc>:first-child{font-weight:400;font-size:12.5px;padding-top:1px}.kqc.h{border-bottom:2px solid var(--t);padding-top:0}.kqc.h b.s{font-size:20px}.kqc.h b{display:block;font:600 27px/1.05 "EB Garamond",serif}.kqc.h em{display:block;width:fit-content;font:700 13px/1.3 Lato,sans-serif;color:#fff;padding:3px 9px 4px;margin-bottom:6px}.kqc.h .c1{background:#bd5103}.kqc.h .c2{background:#1f3a5f}.kqc.h .c3{background:#2f6b3a}.kqc b{font-size:14px}.kqc p{margin:2px 0 0;font-size:13px}.kqc a{color:#111}
.kqpk{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1.3fr) minmax(0,.7fr);gap:24px;padding:34px 0 2px}.kqpk span{border-top:1px solid #111;padding-top:3px;font:700 12px Lato,sans-serif}
.kqnx{border:2px solid var(--t);padding:10px 14px 12px;margin-bottom:16px;font-size:14px}.kqnx b{display:block;font:600 24px/1.1 "EB Garamond",serif;margin-bottom:2px}
.kqe .kq0{display:block}.kqe{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr) 62px 62px minmax(0,1.2fr) 104px;gap:12px;border-bottom:1px solid var(--ln);padding:6px 0 7px;font-size:13px;line-height:1.35}.kqe>*{min-width:0;overflow-wrap:anywhere}.kqe b{font-size:14px}.kqe.h{font:900 12px/1.3 Lato,sans-serif;border-bottom:2px solid var(--t);padding-top:0}.kqe small{display:block;font-size:12px}
.kqv{width:14px;height:14px;fill:none;stroke:#111;stroke-width:2.4;vertical-align:-2px;margin-right:5px}
`;
  G.css(css+'.hd .r b.kqfn{width:fit-content;margin-left:auto}','.pgx.hz.ink .hz-kqsub{--o:#bd5103}.pgx.hz .hz-kqchk{width:11px;height:11px;margin:1.5px;display:block;stroke-width:2.6}');
  const fdt=(s,o)=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]).toLocaleDateString('en-US',o):''};
  const long=s=>fdt(s,{weekday:'short',month:'short',day:'numeric',year:'numeric'}),wd=s=>fdt(s,{weekday:'short',month:'short',day:'numeric'}),md=s=>fdt(s,{month:'short',day:'numeric'});
  const plur=(n,w)=>`${n} ${w}${n===1?'':'s'}`,T=s=>String(s==null?'':s).trim();
  const by=(L,f)=>{const m=new Map();L.forEach(x=>{const k=f(x);m.has(k)||m.set(k,[]);m.get(k).push(x)});return [...m]};
  const hd=(t,s,r)=>`<header class="hd"><div><h1>${e(t)}</h1><div class="s">${e(s)}</div></div><div class="r">${r||''}</div></header>`,film=()=>G.film();
  const bx='<i class="bx"></i>',bxon='<i class="bx"><svg class="kqv kqchk" viewBox="0 0 14 14" role="img" aria-label="Yes"><path d="M1.5 7.5 5.3 11.5 12.5 2.5"/></svg></i>',bk=v=>v?bxon:bx;
  const bar=(t)=>({k:'bar',h:`<div class="kqh"><b style="font-weight:600">${t}</b></div>`});
  const none=t=>({h:`<p class="kqn">${t}</p>`});
  /* a run of rows with its name in the margin; the name comes back on the next page */
  const grp=(name,small,rows,cls,note)=>rows.map((r,i)=>({k:'row',h:`<div class="kqg${cls?' '+cls:''}${i?'':' a'}">${i?'<span></span>':`<h3>${e(name)}${small?`<small>${e(small)}</small>`:''}${note?`<small class="kq0">${note}</small>`:''}</h3>`}<div>${r}</div></div>`,cont:`<div class="kqg a${cls?' '+cls:''}"><h3>${e(name)}<small>${i?'Continued':e(small||'')}</small></h3><div>${r}</div></div>`}));
  const facts=L=>{L=L.filter(x=>T(G.blank(x[1])));return L.length?`<div class="kqst">${L.map(([a,b])=>`<div><span>${e(a)}</span>${br(b)}</div>`).join('')}</div>`:''};
  const box=t=>`<span class="kqb"><i></i>${t}</span>`,ymn=()=>`<div class="kqy">${box('Yes')}${box('Maybe')}${box('No')}</div>`;
  const crew=d=>[['Director',d.dir],[/,/.test(d.prod||'')?'Producers':'Producer',d.prod]];
  const range=d=>d.from&&d.to?`${d.from} to ${d.to}`:d.from||'';
  const when=d=>`<b>${d.date?(d.tape?'Due ':'')+long(d.date):'No Date Yet'}</b>`;
  const kind=d=>d.tape?'Self-Tapes':d.cb?'Callbacks':'Auditions';
  const sides=s=>T(s)?'Sides: Sc '+T(s):'';

  /* ---------- 1. Clearances Log {items:[{n,k,plan,st,lic,st2,holder,asked,holder2,asked2,sc,days,own,note,where,then,w,copy}], iso(day), today} */
  function steps(c){const h1=T(G.blank(c.holder)),h2=T(G.blank(c.holder2));
    const ask=(what,who,on)=>on?`${who||'The rights holder'} was asked ${md(on)}. Get the signed ${what} back.`:who?`Ask ${who} for ${what==='license'?'the license':'signed permission'}.`:`Find who can give ${what==='license'?'the license':'permission'}.`;const L=[];
    if(cst(c)===4)L.push(c.then?({Replace:'Replace it'+(c.w?' with '+c.w:''),'Keep out of frame':'Keep it out of frame',Remove:'Remove it','Cut the moment':'Cut the moment'}[c.then]||c.then).replace(/\.?$/,'.'):'Choose what replaces it.');
    else if(c.lic){if(c.st<3)L.push('Sync: '+ask('license',h1,c.asked));if(c.st2<3)L.push('Master: '+ask('license',h2,c.asked2))}
    else L.push({License:ask('license',h1,c.asked),Permission:ask('permission',h1,c.asked),Replace:'Replace it.','Keep out of frame':'Keep it out of frame.',Remove:'Remove it.',Original:'Finish the original.'}[c.plan]||'Choose a plan.');return L}
  const cst=c=>c.lic?(c.st===4||c.st2===4?4:Math.min(c.st,c.st2)):c.st;
  const CS={1:['s0','To Do'],2:['s1','Planned'],3:['s3','Cleared'],4:['sx','Not Cleared']};const stt=n=>`<span class="kqs ${CS[n][0]}"><i></i>${CS[n][1]}</span>`;
  const dayL=d=>d.length?`Day ${d.join(', ')}`:'';
  function clear(D){const C=D.items,A=C.filter(c=>cst(c)!==3),Z=C.filter(c=>cst(c)===3),b=[];
    const up=[...new Set(A.flatMap(c=>c.days.slice(0,1)))].map(d=>[d,D.iso(d)]).filter(x=>x[1]&&x[1]>=D.today).sort((x,y)=>x[1].localeCompare(y[1]))[0];
    b.push({h:hd('Clearances Log',film(),C.length?`<b>${A.length?A.length+' Still Open':'Everything Is Cleared'}</b>${up?`Day ${up[0]} shoots ${wd(up[1])}`:A.length&&Z.length?`${Z.length} Cleared`:''}`:'')});
    if(!C.length)b.push(none('Nothing to Clear Yet'));
    for(const [d,L] of by(A,c=>c.days[0]||0).sort((x,y)=>(x[0]||1e6)-(y[0]||1e6)))b.push(...grp(d?'Day '+d:'No Shoot Day',d?wd(D.iso(d)):'',L.map(c=>`<div class="kqo"><div><b>${e(c.n)}</b>${[[c.sc.length?'Sc '+c.sc.join(', '):'',c.days.length>1?'also Day '+c.days.slice(1).join(', '):''].filter(Boolean).join(', '),c.k].filter(Boolean).map(e).join('<br>')}${T(G.blank(c.where))?`<small>${e(c.where)}</small>`:''}</div><div>${steps(c).map(s=>`<div class="do">${e(s)}</div>`).join('')}${cst(c)!==4&&c.then?`<div>If it doesn’t clear: ${e(c.then.toLowerCase()+(c.w?' with '+c.w:'')).replace(/\.?$/,'.')}</div>`:''}${T(G.blank(c.note))?`<div>${br(c.note)}</div>`:''}</div><div>${stt(cst(c))}${c.own?`<div>${e(c.own)}</div>`:'<div class="kq0">No Owner</div>'}</div></div>`),'',d&&D.iso(d)&&D.iso(d)<D.today?'Already Shot':''));
    if(Z.length){b.push(bar('Cleared'),{k:'ch',h:'<div class="kqg th"><span></span><div><div class="kqr1 h"><span>Item</span><span>Where</span><span>Plan</span><span>Signed Copy</span></div></div></div>'});
      for(const [k,L] of by(Z,c=>c.k))b.push(...grp(k,'',L.map(c=>{const who=[c.holder,c.holder2,c.where].map(x=>T(G.blank(x))).filter(Boolean).join(', ');
        return `<div class="kqr1"><div><b>${e(c.n)}</b>${who?`<small>${e(who)}</small>`:''}${T(G.blank(c.note))?`<small>${br(c.note)}</small>`:''}</div><div>${e([dayL(c.days),c.sc.length?'Sc '+c.sc.join(', '):''].filter(Boolean).join(', '))}</div><div>${e(G.ttl(c.plan||''))}</div><div>${c.copy?(c.copy==='On File'?'On File':`<span class="kq0">${c.copy}</span>`):''}</div></div>`}),'t'))}
    return G.sec({run:'Clearances Log',b})}

  /* ---------- 2. Audition Sign-In. A session: {cb, tape, date, from, to, place, reader, dir, prod, th, sl:[{t, n, r, sides, w, wr, note}]} */
  function sign(S){const run=S.cb?'Callback Sign-In':'Audition Sign-In';const P=new Map();S.sl.forEach(x=>{if(!x.n)return;const a=(id,n,r)=>{if(n&&!P.has(id))P.set(id,[x.t,n,r])};a(x.id,x.n,x.r);a(x.wid,x.w,x.wr)});
    const row=(t,n,r)=>({k:'row',h:`<div class="kqi"><span>${e(t)}</span><b>${e(n)}</b><span>${e(r)}</span><span></span><span></span><span></span></div>`});
    return G.sec({run,th:S.th,lines:row('','','').h,b:[{h:hd(run,film(),when(S)+range(S))+facts([['Where',S.place],...crew(S)])},{k:'ch',h:`<div class="kqi h">${['Time','Name','Role','Time In','Time Out','Initials'].map(x=>`<span>${x}</span>`).join('')}</div>`},...[...P.values()].map(r=>row(...r))]})}

  /* ---------- 3. Room Schedule. Open times are one thin row, so the day still adds up */
  function room(S){const L=S.sl,b=[{h:hd('Room Schedule',film(),when(S)+[kind(S),range(S)].filter(Boolean).join(', '))+facts([['Where',S.place],['Reader',S.reader],...crew(S)])}];
    if(!L.length)b.push(none('No One Is Scheduled Yet'));let first=1;
    for(let i=0;i<L.length;i++){const x=L[i];if(!x.n){let j=i;while(L[j+1]&&!L[j+1].n)j++;const end=j+1<L.length?L[j+1].t:S.to;b.push({k:'row',h:j>i&&end?`<div class="kqop l"><b>${x.t} to ${end}</b><span>Open</span></div>`:`<div class="kqop"><b>${x.t}</b><span>Open</span></div>`});i=j;first=0;continue}
      b.push({k:'row',h:`<div class="kqm${first?' a':''}"><div class="t">${e(x.t)}</div><div><b>${e(x.n)}</b><span class="r">${e(x.r)}</span><span class="r">${e(sides(x.sides))}</span>${x.w?`<div class="p">With <b style="display:inline;font-size:13.5px">${e(x.w)}</b>${x.wr?', '+e(x.wr):''}</div>`:''}</div><div>${ymn()}${T(x.note)?`<p>${br(x.note)}</p>`:''}<div class="kql"></div><div class="kql"></div></div></div>`});first=0}
    return G.sec({run:'Room Schedule',th:S.th,b})}

  /* ---------- 4. Audition Form: one for each actor, and a blank one for walk-ins. qs = Info Forms' Audition questions */
  function form(S,qs){const seen=new Map();S.sl.forEach(x=>{if(!x.n)return;const o=seen.get(x.id);if(o){if(x.r&&!o.r.includes(x.r))o.r.push(x.r)}else seen.set(x.id,{n:x.n,t:x.t,r:x.r?[x.r]:[]})});const b=[];
    const Q=qs.filter(q=>q.map!=='name'&&!['Page break','Section note','Agreement terms'].includes(q.t));
    [...seen.values(),{n:'',t:'',r:[]}].forEach((x,k)=>{const nm=x.n,r=x.r.join(', '),run='Audition Form'+(nm?', '+nm:'');if(k)b.push({k:'page',part:1});
      b.push({h:hd('Audition Form',film(),when(S)+kind(S))+`<div class="kqwho"><div>${nm?`<b${nm.length>26?' class="s"':''}>${e(nm)}</b>`:'<b class="e"></b>'}<span>Name</span></div><div>${r?`<b class="s">${e(r)}</b>`:'<b class="e"></b>'}<span>Role</span></div>${S.tape?'':`<div>${x.t?`<b class="s">${e(x.t)}</b>`:'<b class="e" style="min-width:100px"></b>'}<span>Time</span></div>`}</div>`});
      for(const [sec,L] of by(Q,q=>q.sec||'')){const rows=[];let two=[];const fl=()=>{if(two.length){rows.push(two.join('')+(two.length===1?'<div></div>':''));two=[]}};
        for(const q of L){const lab=e(q.f)+(q.req?' *':'');
          if(q.t==='Long text'){fl();rows.push(`<div class="x">${lab}<i class="l"></i><i class="l"></i></div>`)}
          else if(['Yes/No','Choose one','Choose any'].includes(q.t)){fl();const o=q.t==='Yes/No'?['Yes','No']:String(q.opt||'').split(';').map(T).filter(Boolean);rows.push(`<div class="x">${lab}<div class="kqy">${o.map(y=>box(e(y))).join('')}</div></div>`)}
          else{two.push(`<div>${lab}<i class="l"></i></div>`);if(two.length===2)fl()}}fl();
        rows.forEach((h,i)=>b.push({k:'row',rn:run,h:`<div class="kqf${i?'':' a'}">${i||!sec?'<span></span>':`<h3>${e(G.ttl(sec))}</h3>`}${h}</div>`,cont:`<div class="kqf"><h3>${e(G.ttl(sec))}</h3>${h}</div>`}))}});
    return G.sec({run:'Audition Form',th:S.th,own:1,b})}

  /* ---------- 5. Casting Breakdown: the film's own name leads, because it goes to agents and actors */
  const vl=s=>T(s).split(/\s*·\s*|\.\s+/).map(x=>x.replace(/\.$/,'')).filter(Boolean).map(x=>x[0].toUpperCase()+x.slice(1)).join('\n');
  function brk(D){const b=[{h:hd(D.title||film(),'Casting Breakdown','')+(T(D.log)?`<p class="kqlog">${e(D.log)}</p>`:'')+facts([['Film',[T(D.format).split(/\s*·\s*/).join(', '),D.genre].filter(Boolean).join('\n')],['Union Status',D.union],['Pay and Perks',vl(D.pay)]])+facts([['Auditions',wd(D.aud)],['Callbacks',wd(D.cb)],['Shoot',[T(D.shoot).replace(/\s*–\s*/g,' to '),D.place].filter(Boolean).join('\n')],...crew(D)])},bar('Roles')];
    if(!D.roles.length)b.push({k:'row',h:'<p class="kqn">No Roles Yet</p>'});
    D.roles.forEach((r,i)=>b.push({k:'row',h:`<div class="kqro${i?'':' a'}"><h3>${e(r.n)}<small>${e([r.size,r.need?r.need+(r.need===1?' Person':' People'):'',r.days?plur(r.days,'Shoot Day'):''].filter(Boolean).join(', '))}</small>${r.ga?`<small style="font-weight:400;margin:0">${e(r.ga)}</small>`:''}</h3><div>${T(r.desc)?`<p>${br(r.desc)}</p>`:''}${T(r.req)?`<p><b>Needs:</b> ${br(r.req)}</p>`:''}</div></div>`}));
    if(D.by||T(D.how))b.push({h:`<div class="kqsub"><b>${D.by?'Submit by '+long(D.by):'How to Submit'}</b>${br(D.how)}</div>`});
    return G.sec({run:'Casting Breakdown',th:D.th,b})}

  /* ---------- 6. Skins: the day's background and stand-ins, a table for each group.
     {day, date, where, by, th, groups:[{n, si, count, call, scs, meal, mealT, rows:[{n, cell, minor, gd, call, in, inT, ward, out, rel}]}]}; no day = a blank sheet */
  function skins(D){const b=[{h:hd('Skins',film(),(D.day?`<b>Day ${D.day}${D.date?', '+long(D.date):''}</b>`:'<b>Day ________</b>')+'Background and Stand-Ins')+facts([['Where',D.where],['Scenes',(L=>L.length?'Sc '+L.join(', '):'')([...new Set(D.groups.flatMap(g=>T(g.scs).split(/\s*,\s*/)).filter(Boolean))])],['Kept By',D.by]])}];
    const HD='<div class="kqk h">'+['','Name','Cell','Call','Checked In','Wardrobe OK','Release','Out'].map(x=>`<span>${x}</span>`).join('')+'</div>';
    const row=(i,x)=>`<div class="kqk"><span>${i}</span><div>${x.n?`<b>${e(x.n)}</b>`:''}${x.minor?`<small><b style="font-size:12px">Under 18.</b> Guardian: ${x.gd?e(x.gd):'______________'}</small>`:''}</div><span>${e(x.cell||'')}</span><span>${e(x.call||'')}</span><span class="in">${bk(x.in)}${x.inT?e(x.inT):''}</span><span class="c">${bk(x.ward)}</span><span>${x.rel==null?'':x.rel===3?'Signed':x.rel===0?'Not Needed':`<span class="kq0 no">Not Signed</span>`}</span><span>${e(x.out||'')}</span></div>`;
    const head=(n,small,g)=>{const m=`<span class="m">${bk(g.meal)} Meal Break ${g.mealT?`<b>${e(g.mealT)}</b>`:'<i></i>'}</span>`,f=c=>`<div class="kqh k"><div>${n}${c?' · Continued':''}<small>${small}</small></div>${m}</div>`;return {k:'bar',h:f(0),again:f(1)}};
    for(const g of D.groups){b.push(head(e(g.n),e([`${g.count} ${g.si?'Stand-In'+(g.count===1?'':'s'):'Background'}`,g.call?'Call '+g.call:'',T(g.scs)?'Sc '+T(g.scs):''].filter(Boolean).join(', ')),g),{k:'ch',h:HD});g.rows.forEach((x,i)=>b.push({k:'row',h:row(i+1,x)}))}
    if(!D.groups.length){b.push(head('Group: ____________________','Call ____________',{}),{k:'ch',h:HD});for(let i=0;i<14;i++)b.push({k:'row',h:row(i+1,{})})}
    return G.sec({run:D.day?`Skins, Day ${D.day}`:'Skins',own:1,b})}

  /* ---------- 7. Candidates: the top choices side by side, one line for the pick, everyone else under it.
     {role, id, days, sc, th, cast, next, priv, links, top:[person], rest:[person]}
     person {n, ch, stage, w, aud, audw, cb, cbw, reads:[{w,note}], dy:{day:'free'|'no'}, conf, un, home, trav, cell, u:[[name,url]], priv, also} */
  const MK={y:'<svg class="kqv" viewBox="0 0 14 14" role="img" aria-label="Yes"><path d="M1.5 7.5 5.3 11.5 12.5 2.5"/></svg>',n:'<svg class="kqv" viewBox="0 0 14 14" role="img" aria-label="No"><path d="M2 2 12 12M12 2 2 12"/></svg>',m:'<b>Maybe</b> '};
  const CHN={1:'First Choice',2:'Second Choice',3:'Third Choice'};
  // no answer yet: a dash when they weren't moved forward to this stage, otherwise the date they read or will read
  const ans=(a,w,here)=>MK[a]?MK[a]+(w?`(${e(w)})`:''):w?`${here==='up'?'':'Not Marked '}(${e(w)})`:here?'Not Marked':'–';
  function cand(D){const R=D.days,Tp=D.top,n=Tp.length,b=[{h:hd('Candidates',film(),`<b class="fn kqfn">${D.id?e(D.id)+' - ':''}${e(D.role)}</b>${dayL(R)}${D.sc.length?(R.length?'<br>':'')+'Sc '+e(D.sc.join(', ')):''}`)}];
    const C=(lab,f,skip)=>{if(skip)return;const V=Tp.map(x=>f(x)||'');if(!V.some(Boolean))return;b.push({k:'row',h:`<div class="kqc" style="--n:${n}"><span>${lab}</span>${V.map(x=>`<div>${x}</div>`).join('')}</div>`})};
    const no=x=>R.filter(d=>x.dy[d]==='no'),free=x=>R.length>0&&R.every(d=>x.dy[d]==='free');
    if(!n&&!D.rest.length&&!D.cast)b.push(none('No Candidates Yet'));
    if(D.cast)b.push({h:`<div class="kqnx"><b>Cast: ${e(D.cast)}</b>${D.next?`If that changes: ${e(D.next.n)} is next${no(D.next).length?', with a conflict on Day '+no(D.next).join(', '):free(D.next)?', free on Day '+R.join(', '):R.length?'. Ask about Day '+R.filter(d=>x0(D.next,d)).join(', '):''}.`:'No second choice yet.'}</div>`});
    if(n){b.push({k:'ch',h:`<div class="kqc h" style="--n:${n}"><span></span>${Tp.map(x=>`<div><em class="c${x.ch}">${CHN[x.ch]}</em><b${/\S{14,}/.test(x.n)?' class="s"':''}>${e(x.n)}</b></div>`).join('')}</div>`});
      C('Casting Stage',x=>`<b>${e(x.stage)}</b>`);C('Audition',x=>ans(x.aud,x.audw,x.audh));C('Callback',x=>ans(x.cb,x.cbw,x.cbh));C('Read With',x=>x.reads.map(r=>e(r.w)+(T(r.note)?`<p>${br(r.note)}</p>`:'')).join('<br>'));
      C('Shoot Days',x=>R.map(d=>x.dy[d]==='no'?`<div class="kq0">Day ${d}: Conflict</div>`:`<div>Day ${d}: ${x.dy[d]==='free'?'Free':'<b>Not Asked</b>'}</div>`).join(''));
      C('Conflicts',x=>[no(x).length?`<span class="kq0">Day ${no(x).join(', ')}</span>`:'',br(x.conf||'')].filter(Boolean).join('<br>')||(free(x)?'None':'<b>Not Asked</b>'));
      C('Union',x=>e(x.un));C('Home Base',x=>[e(x.home),x.trav?'<b>Has to Travel</b>':''].filter(Boolean).join('<br>'));C('Cell',x=>e(x.cell||''));
      C('Links',x=>x.u.map(([l,u])=>`<div><a href="${G.e(u)}">${e(l)}</a></div>`).join(''),!D.links);C('Private Notes',x=>br(x.priv||''),!D.priv)}
    if((n||D.rest.length)&&!D.cast)b.push({h:'<div class="kqpk"><span>The Role Goes To</span><span>If They Can’t</span><span>Date</span></div>'});
    if(D.rest.length){b.push(bar(n?'Other Candidates':'Everyone Being Met'),{k:'ch',h:'<div class="kqe h" style="padding-top:9px"><span>Name</span><span>Casting Stage</span><span>Audition</span><span>Callback</span><span>Union, Home Base</span><span>Cell</span></div>'});
      D.rest.forEach(x=>b.push({k:'row',h:`<div class="kqe"><div><b>${e(x.n)}</b>${x.also?`<small>Also reading for ${e(x.also)}</small>`:''}${no(x).length?`<small class="kq0">Conflict on Day ${no(x).join(', ')}</small>`:''}${D.priv&&T(x.priv)?`<small>${br(x.priv)}</small>`:''}</div><div>${e(x.stage)}${x.w?', '+e(x.w):''}</div><div>${MK[x.aud]||(x.audh?'Not Marked':'–')}</div><div>${MK[x.cb]||(x.cbh?'Not Marked':'–')}</div><div>${e(x.un)}<small>${e(x.home)}${x.trav?' <b style="font-size:12px">Has to Travel</b>':''}</small></div><div>${e(x.cell||'')}</div></div>`}))}
    return G.sec({run:`Candidates, ${D.role}`,th:D.th,b})}
  const x0=(x,d)=>!x.dy[d];

  window.GrovePages={clear,sign,room,form,brk,skins,cand};
})();
