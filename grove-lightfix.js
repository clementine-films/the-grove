/* The Grove · ways to put a scene in its light, and Split Scene (Stage C 2, Part 2, Dec 28, 2026), from the approved mock in design/schedule-look.
   Light fixes: Reorder, Move Crew Call, Insert Hold, each worked out as the day it would make and run through the live rules (evaluate) before
   it is shown. Split Scene: she picks the script line where the next part starts; pages, time and shots follow.
   Nothing here has a record of its own. A fix writes the Board and a day's one crew call (DAYS[d].call). A split writes the Board's own parts,
   {t:'STRIP', sc, pt, n, ids, e8}, with, for a split made here: lb = the number the part shows, la and lz = its first and last script line,
   jn = 1 until its shots are in a shooting order (grove-seqsync.js, grove-flow.js). A shot made because its lines cross the split has
   po = the id of the shot it came from, and is named after it: C pt 2.
   Never on, or onto, a day that has been shot (GS62). */
(function(){
  'use strict';
  const G=GroveSched,{e,el,ico,phone,dura,can}=G,RL=()=>GroveSun;
  const LIM_CALL=300,strip=r=>r&&r.t==='STRIP',c24=t=>clock(((Math.round(t)%1440)+1440)%1440),up5=t=>Math.ceil(t/5-1e-9)*5,dn5=t=>Math.floor(t/5+1e-9)*5;
  const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
  // a day that has been shot: its As Shot is there, its date has gone by, or it is being shot now
  function shot(d){const D=DAYS[d];if(!D)return false;try{if(window.GroveLive&&GroveLive.asShot&&GroveLive.asShot(d))return true;if(D.iso&&D.iso===today()&&window.GroveLive&&GroveLive.has&&GroveLive.has(d))return true}catch(x){}return !!D.iso&&D.iso<today()}

  // ---------- a day taken apart: what stays first and last, and what can move
  const loc=r=>(S[r.sc]||{}).loc||'';
  function apart(d,rows){const w=rows.findIndex(r=>r.t==='WRAP'),z=w>=0?w:(i=>i<0?rows.length:i)(rows.findIndex(r=>r.t==='END'));let a=0;while(a<z&&(rows[a].t==='DAY'||rows[a].t==='PREP'))a++;
    const mid=rows.slice(a,z),items=[],pool=[];mid.forEach((r,i)=>{if(r.t==='MOVE'){const p=mid.slice(0,i).filter(strip).at(-1),n=mid.slice(i+1).find(strip);if(p&&n&&loc(p)&&loc(n)&&loc(p)!==loc(n)){pool.push({r,k:loc(p)+'>'+loc(n)});return}}items.push(r)});
    return {head:rows.slice(0,a),items,tail:rows.slice(z),pool}}
  // does this production put a MOVE banner in where the location changes? A day without one is left as it is
  function movesIn(B){let ch=0,mv=0;for(const d in B){const A=apart(d,B[d]);mv+=A.pool.length;let l='';for(const r of B[d])if(strip(r)&&loc(r)){if(l&&loc(r)!==l)ch++;l=loc(r)}}return !ch||mv>=ch}
  function join(A,items,auto){const out=[...A.head],pool=A.pool.slice();let l='';
    for(const r of items){if(strip(r)&&loc(r)){if(l&&loc(r)!==l&&auto){const k=l+'>'+loc(r);let i=pool.findIndex(p=>p.k===k);if(i<0&&pool.length)i=0;const m=i>=0?pool.splice(i,1)[0].r:{t:'MOVE',label:'COMPANY MOVE'};let at=out.length;while(at>0&&out[at-1].t==='HOLD')at--;out.splice(at,0,m)}l=loc(r)}out.push(r)}
    return out.concat(A.tail)}
  // how long a row runs on a day, asked once
  function lens(){const M=new Map();return (r,d)=>{if(strip(r)){const k=d+'|'+r.sc+'|'+(r.pt?rowE8(r):'');let v=M.get(k);if(v==null){v=est(r.sc,{[d]:[{t:'STRIP',sc:r.sc}]}).total;if(r.pt)v=v*rowE8(r)/(S[r.sc].e8||1);M.set(k,v)}return v}return P.rows[r.t]?(r.ovr!=null?r.ovr:P.rows[r.t]):0}}
  function run(rows,d,call,len){let t=call;return rows.map(r=>{const s=t;t+=r.t==='HOLD'?Math.max(0,r.until-t):len(r,d);return {r,s,e:t}})}
  // the light a scene needs on a day, by which light: Morning and Evening apart, everything else as one
  function groups(sc,d){const W=RL().needs(sc,d);if(!RL().real(S[sc])&&!RL().typedRule(sc)||!W.length)return [];return W.length===2&&RL().TWICE.test(RL().litDn(sc))?[['Morning',[W[0]]],['Evening',[W[1]]]]:[['',W]]}

  // ---------- each way a row can sit on day d inside its light W; the cheapest few of each
  function options(me,d,A,W,X){const {len,auto}=X,call0=DAYS[d].call,L0=X.base[d]||(X.base[d]=run(BOARD[d],d,call0,len)),late=L0.length&&L0.at(-1).e>1440,V=W.flatMap(w=>late?[w,[w[0]+1440,w[1]+1440]]:[w]).filter(w=>w[1]>0),ml=len(me,d),out={},rest=A.items;
    const fine=(s,z)=>W.some(w=>[0,-1440].some(o=>ml>w[1]-w[0]+1?s+o>=w[0]-1&&s+o<=w[0]+15:s+o>=w[0]-1&&z+o<=w[1]+1));
    const mis=X.mis[d]||(X.mis[d]=(()=>{const m={};for(const x of L0)if(strip(x.r)&&x.r!==me){const q=RL().status(x.r.sc,d,x.s,x.e);if(q&&q.st!=='NS')m[x.r.sc+'#'+(x.r.pt||0)]=q.st==='PASS'}return m})());
    const add=(k,items,call,hold,cost)=>{if(call<0||call>=1440)return;const rows=join(A,items,auto),Q=run(rows,d,call,len),m=Q.find(x=>x.r===me);if(!fine(m.s,m.e))return;let c=cost,meal=null;const end=Q.at(-1).e;
      for(const x of Q){if(x.r.t==='MEAL'&&meal==null)meal=x.s;if(strip(x.r)&&x.r!==me&&mis[x.r.sc+'#'+(x.r.pt||0)]){const q=RL().status(x.r.sc,d,x.s,x.e);if(q&&(q.st==='FAIL'||q.st==='WARN'))c+=1000}}
      if(call<LIM_CALL)c+=1000;if(end-call>P.maxDay*60)c+=1000+(end-call-P.maxDay*60);if(meal!=null&&meal-call>P.meal*60)c+=1000;(out[k]=out[k]||[]).push({k,d,rows,call,was:call0,hold,s:m.s,e:m.e,c})};
    const ix=new Map(rest.map((r,i)=>[r,i])),inv=p=>{let n=0;const o=p.filter(r=>r!==me).map(r=>ix.get(r));o.forEach((x,i)=>{for(let j=i+1;j<o.length;j++)if(o[j]<x)n++});return n};
    // Reorder: every order on a short day; on a long one the scene anywhere, with one other row moved
    if(rest.length<6){const perms=l=>l.length<2?[l]:l.flatMap((x,i)=>perms([...l.slice(0,i),...l.slice(i+1)]).map(p=>[x,...p]));for(const p of perms([me,...rest]))add('Reorder',p,call0,0,inv(p)*12)}
    else{const seen=new Set(),go=l=>{const k=l.map(r=>r===me?'m':ix.get(r)).join();if(seen.has(k))return;seen.add(k);add('Reorder',l,call0,0,inv(l)*12)};for(let k=0;k<=rest.length;k++){go([...rest.slice(0,k),me,...rest.slice(k)]);for(let i=0;i<rest.length;i++){const l=rest.filter((_,j)=>j!==i);for(let j=0;j<=l.length;j++){const q=[...l.slice(0,j),rest[i],...l.slice(j)];go([...q.slice(0,k),me,...q.slice(k)])}}}}
    for(let k=0;k<=rest.length;k++){const it=[...rest.slice(0,k),me,...rest.slice(k)],Q=run(join(A,it,auto),d,call0,len),bf=Q.find(x=>x.r===me).s-call0;
      for(const w of V){/* on the five minutes when that fits, to the minute when it doesn't */const fit5=up5(w[0]-bf)<=w[1]-ml-bf+1||ml>w[1]-w[0]+1,lo=fit5?up5(w[0]-bf):Math.ceil(w[0]-bf),hi=fit5?Math.max(lo,dn5(w[1]-ml-bf)):lo;for(const c of new Set([lo,hi,...(fit5?[Math.min(hi,up5((lo+hi)/2))]:[]),Math.max(lo,Math.min(hi,call0))]))if(c!==call0)add('Move Crew Call',it,c,0,Math.abs(c-call0));
        const from=up5(w[0])+ml<=w[1]+1||ml>w[1]-w[0]+1?up5(w[0]):Math.ceil(w[0]);if(k>0&&from>call0+bf){const h=Math.round(from-call0-bf);add('Insert Hold',[...rest.slice(0,k),{t:'HOLD',label:`Hold for Light, Sc ${ptLab(me.sc,me.pt)}`,until:from},me,...rest.slice(k)],call0,h,h*1.5)}}}
    for(const k in out)out[k]=out[k].sort((x,y)=>x.c-y.c).slice(0,9);return out}

  // ---------- the live rules on a Board that isn't kept
  function test(rows,calls,fn){const was={};for(const d in calls){was[d]=DAYS[d].call;DAYS[d].call=calls[d]}try{return onBoard(Object.assign({},BOARD,rows),fn)}finally{for(const d in was)DAYS[d].call=was[d]}}
  const look=()=>{const E=evaluate(BOARD);return {F:new Map(E.res.filter(r=>r.src!=='Sequencer'&&(r.st==='FAIL'||r.st==='ACC'||r.st==='WARN')).map(r=>[(r.k||'')+'|'+r.text,r])),L:E.L,mv:Object.values(BOARD).flat().filter(r=>r.t==='MOVE').length,ct:E.ct,amb:new Set(Object.entries(window._LIGHT||{}).filter(([,x])=>x.some(q=>q.st==='WARN')).map(([k])=>k))}};
  const who=k=>CAST[k]?castName(CAST[k].ch):'Cast';
  function say(r,L){const d=r.day,l=L[d];switch(r.k){case 'len':return `Day ${d} Is ${dura(l.wrap-l.call)} Long`;case 'meal':return `Day ${d} Meal ${dura(l.meal.start-l.call)} After Call`;case 'hasmeal':return `No Meal on Day ${d}`;case 'crest':return `${r.brief.replace(/ of rest$/,'')} of Crew Rest Before Day ${d}`;case 'castrest':return `${r.brief.split(' · ')[1]||''} Rest for ${r.brief.split(' (#')[0]} Before Day ${d}`;case 'avail':return `${r.brief.split(' (#')[0]} Isn’t Available on Day ${d}`;case 'light':return `Sc ${r.hs!=null?r.hs:r.sc} Loses Its Light`}return r.rule?(r.st==='WARN'?'':'Breaks a Rule: ')+gridText(r.rule):r.text}
  function judge(rows,calls,was,me){return test(rows,calls,()=>{const now=look(),why=[],fix=[];
      for(const [k,r] of now.F){const q=was.F.get(k),worse=q&&r.k==='len'&&now.L[r.day].wrap-now.L[r.day].call>was.L[r.day].wrap-was.L[r.day].call+15;if(r.k==='light'&&me.has(String(r.hs)))continue;if(!q||worse)why.push({t:say(r,now.L),bad:r.st==='FAIL'})}
      for(const [k,r] of was.F)if(r.k==='light'&&r.st==='FAIL'&&!now.F.has(k)&&!me.has(String(r.hs)))fix.push(`Also Fixes Sc ${r.hs}`);for(const k of now.amb)if(!was.amb.has(k)&&!me.has(k))why.push({t:`Sc ${k} Leaves Its Light`,bad:false});
      for(const d in calls)if(calls[d]<LIM_CALL)why.push({t:`${clock(calls[d])} Crew Call`,bad:false});if(now.mv>was.mv)why.push({t:now.mv-was.mv===1?'Adds a Company Move':`Adds ${now.mv-was.mv} Company Moves`,bad:false});
      const n=(ct,c)=>Object.values(ct).filter(x=>x[c]).length;for(const c in CAST)if(n(now.ct,c)>n(was.ct,c))why.push({t:`Adds a Day for ${who(c)}`,bad:false});
      return {why,fix,L:now.L,n:why.length}})}
  // shots placed by hand in the Sequencer stay where they are until the move is accepted there
  function byHand(sc,d,ids){try{for(const x in SEQ.days)if(+x!==+d)for(const r of SEQ.days[x].rows||[])if(r.t==='SHOT'&&SEQ.shots[r.id]&&String(SEQ.shots[r.id].sc)===String(sc)&&(!ids||ids.includes(r.id))&&!r.au)return true}catch(x){}return false}

  // ---------- the ways to fix one scene, or one part of it
  let memo={k:null};
  function plans(sc,d){const key=dataSnap()+'|'+sc+'|'+d+'|'+today();if(memo.k===key)return memo.v;let v=[];try{v=plans0(String(sc),+d)}catch(x){console.error('light fixes',x)}memo={k:key,v};return v}
  const cx=()=>({len:lens(),auto:movesIn(BOARD),base:{},mis:{}});
  function plans0(sc,oi){if(!DAYS[oi]||shot(oi))return [];const me=(BOARD[oi]||[]).find(r=>strip(r)&&String(r.sc)===sc);if(!me)return [];const X=cx(),was=test({},{},look),D=G.days().filter(d=>!shot(d)&&DAYS[d].iso&&(d===oi||!BOARD[d].some(r=>strip(r)&&String(r.sc)===sc))),N=[...new Set(D.flatMap(d=>groups(sc,d).map(g=>g[0])))],mine=new Set([sc]);
    const base={};for(const d of D){const A=apart(d,BOARD[d]);A.items=A.items.filter(r=>r!==me);base[d]=A}const left=join(base[oi]||apart(oi,BOARD[oi]),(base[oi]||apart(oi,BOARD[oi])).items.filter(r=>r!==me),X.auto);
    return N.map(w=>{const C={};for(const d of D){const g=groups(sc,d).find(x=>x[0]===w);if(!g)continue;const o=options(me,d,base[d],g[1],X);for(const k in o)(C[k]=C[k]||[]).push(...o[k].map(p=>Object.assign(p,{c:p.c+(d===oi?0:40)})))}
      const best={};for(const k in C){for(const p of C[k].sort((x,y)=>x.c-y.c).slice(0,8)){const rows=p.d===oi?{[p.d]:p.rows}:{[p.d]:p.rows,[oi]:left},j=judge(rows,{[p.d]:p.call},was,mine),g=groups(sc,p.d).find(x=>x[0]===w),ov=g?Math.min(...g[1].map(q=>[0,-1440].map(o=>Math.abs(p.s+o-q[0])<=q[1]-q[0]+1?p.e+o-q[1]:1e9)).flat()):0;if(ov>1&&ov<1e9){j.why.unshift({t:`Runs ${dura(ov)} Past Its Light`,bad:true});j.n++}const c=j.n*1000-j.fix.length*150+p.c%1000;if(!best[k]||c<best[k].c)best[k]=Object.assign({},p,j,{B:rows,calls:{[p.d]:p.call},c,wait:p.d!==oi&&byHand(sc,p.d,me.pt?me.ids:null)})}}
      const H=best['Insert Hold'];if(H)H.fill=fill(H,sc,X,was,mine);return {w,best,c:Math.min(1e9,...Object.values(best).map(b=>b.c))}})}
  // another scene at the same place, with no light of its own to keep, that fits inside the hold
  function fill(H,sc,X,was,mine){let f=null;for(const d of G.days()){if(d===H.d||shot(d))continue;for(const r of BOARD[d]){if(!strip(r)||r.pt||String(r.sc)===sc||loc(r)!==(S[sc]||{}).loc||groups(r.sc,H.d).length)continue;const l=X.len(r,H.d);if(l>H.hold||f&&l<=f.l)continue;
        const rows=Object.assign({},H.B),i=rows[H.d].findIndex(x=>x.t==='HOLD'&&x.until!=null&&/^Hold for Light/.test(x.label||'')&&!BOARD[H.d].includes(x)),q=rows[H.d].slice();q.splice(i,l>H.hold-5?1:0,r);rows[H.d]=q;const A=apart(d,rows[d]||BOARD[d]);rows[d]=join(A,A.items.filter(x=>x!==r),X.auto);
        const j=judge(rows,H.calls,was,mine);if(j.why.filter(y=>y.bad).length<=H.why.filter(y=>y.bad).length&&j.n<=H.n+1)f=Object.assign({sc:r.sc,l,B:rows,calls:H.calls},j)}}return f}
  // a fix makes the page shorter: the scene it was for stays in sight
  const inSight=()=>{const x=document.querySelector('.sk-lf');if(x&&x.getClientRects().length&&x.getBoundingClientRect().bottom<200)x.scrollIntoView({block:'start'})};
  function keep(p,msg){for(const d in p.B)BOARD[d]=p.B[d].map(r=>Object.assign({},r));for(const d in p.calls)DAYS[d].call=p.calls[d];memo.k=null;G.open(p.d);render();inSight();toast(msg+'. ⌘Z undoes it.',3200)}

  // ---------- the cards
  const mini=(L,d,sc,pt)=>{const R=(L[d]||{rows:[]}).rows.filter(r=>r.t!=='DAY'&&r.t!=='END'&&r.end>r.start);return `<span class="sk-mini">${R.map(r=>strip(r)?`<i class="${String(r.sc)===String(sc)&&(pt==null||r.pt===pt)?'me':''}" style="flex:${Math.max(12,r.end-r.start)} 1 0;background:${stripColor(S[r.sc])};color:${stripFg(S[r.sc])}" title="Scene ${e(String(ptLab(r.sc,r.pt)))}, ${c24(r.start)}">${e(String(ptLab(r.sc,r.pt)).split(' ')[0])}</i>`:`<i class="b${r.t==='HOLD'?' h':''}" style="flex:${Math.max(12,r.end-r.start)} 1 0" title="${e(G.low(r.t))}">${ico(r.t,13)}</i>`).join('')}</span>`};
  const tags=p=>`<div class="wy">${p.why.map(y=>`<span class="gz-tag ${y.bad?'r':'a'}">${e(y.t)}</span>`).join('')||'<span class="gz-tag ok">No Conflicts</span>'}${p.fix.map(y=>`<span class="gz-tag ok">${e(y)}</span>`).join('')}${p.wait?'<span class="gz-tag k">Waits on the Sequencer</span>':''}</div>`;
  const facts=(p,d)=>`Crew Call ${p.call===p.was?clock(p.call):`${clock(p.was)} → <b>${clock(p.call)}</b>`}${p.hold?`<br>Hold <b>${dura(p.hold)}</b>`:''}<br>Wrap ${c24(p.L[d].wrap)}`;
  let W0={k:'',w:''};
  function cards(sc,d){const L=plans(sc,d);if(!L.length)return '';const key=sc+'|'+d;if(W0.k!==key)W0={k:key,w:L.reduce((a,b)=>b.c<a.c?b:a).w};const q=L.find(x=>x.w===W0.w)||L[0],B=q.best,ed=can(),r=BOARD[d].find(x=>strip(x)&&String(x.sc)===String(sc)),far=canSplit(sc,r)&&tooLong(sc,d,r);
    return `<div class="sk-fxh"><span class="g">Ways to Fix It</span>${L.length>1?`<span class="gz-sw">${L.map(x=>`<button type="button" class="${x===q?'on':''}" aria-pressed="${x===q}" data-fxw="${x.w}">${x.w}</button>`).join('')}</span>`:''}</div><div class="sk-pls">${['Reorder','Move Crew Call','Insert Hold'].map(k=>{const p=B[k];if(!p)return `<div class="no"><span class="g">${k}</span>Can’t Reach This Light</div>`;
      return `<div data-fxk="${k}"><span class="g">${k}</span><b>Day ${p.d}</b> · ${c24(p.s)} to ${c24(p.e)}${mini(p.L,p.d,sc)}${facts(p,p.d)}${tags(p)}${ed?`<span class="bt"><button type="button" class="btn ${p.why.length?'':'or'}" data-fxu="${k}">Use This</button>${p.fill?`<button type="button" class="btn" data-fxf>Fill Hold with Sc ${e(p.fill.sc)}</button>`:''}</span>`:''}</div>`}).join('')}
      ${far&&ed?`<div data-fxk="Split Scene"><span class="g">Split Scene</span>${dura(X1.len(r,d))} long, ${dura(tooLong(sc,d,r))} of light<span class="bt"><button type="button" class="btn ${SP&&SP.sc===String(sc)&&SP.light?'on':''}" data-spo aria-expanded="${!!(SP&&SP.sc===String(sc)&&SP.light)}">Choose Where It Splits</button></span></div>`:''}</div>${SP&&SP.sc===String(sc)&&SP.light?`<div class="sk-spw">${splitHTML()}</div>`:''}`}
  const X1={len:(r,d)=>lens()(r,d)};
  // minutes of light when the scene runs longer than it; 0 when it fits
  function tooLong(sc,d,r){const g=groups(sc,d);if(!g.length||!r)return 0;const m=Math.max(...g.flatMap(x=>x[1].map(w=>w[1]-w[0])));return X1.len(r,d)>m+1?Math.round(m):0}

  // ---------- Split Scene
  let SP=null,spM={k:null};
  function canSplit(sc,r){return !!r&&!!S[sc]&&rowE8(r)>=2&&!S[sc].cut}
  const LN=sc=>{try{return GroveLined.lines(sc)}catch(x){return []}};
  // the script lines a part holds: the ones it was split on, or the ones its shots cover, else the whole scene
  function range(sc,r){const n=LN(sc).length;if(!r.pt)return [0,n-1];if(r.la!=null)return [r.la,Math.min(r.lz,n-1)];const c=(r.ids||[]).flatMap(id=>SEQ.shots[id]?[...GroveLined.covers(SEQ.shots[id])]:[]);return c.length?[Math.min(...c),Math.max(...c)]:[0,n-1]}
  function start(sc,d,light){const r=(BOARD[d]||[]).find(x=>strip(x)&&String(x.sc)===String(sc));if(!canSplit(sc,r))return;const [a,z]=range(sc,r),lines=LN(sc),text=z-a>=1&&lines.length>1;SP={sc:String(sc),d:+d,pt:r.pt||0,light:!!light,text,a,z,cuts:[],days:{},sh:{},nm:{},w:light?W0.w:null};
    if(text){const w=GroveLined.weights(sc),tot=w.slice(a,z+1).reduce((p,q)=>p+q,0);let s=0,k=a+1;for(let i=a;i<z;i++){s+=w[i];if(s>=tot/2){k=i+1;break}}while(k<z&&(lines[k].k==='dlg'||lines[k].k==='par'))k++;if(k>=z)k=Math.max(a+1,Math.round((a+z)/2));SP.cuts=[k];
      // as many parts as its light asks for, three at the most
      const m=light?tooLong(sc,d,r):0;if(m&&X1.len(r,d)>2*m&&rowE8(r)>2&&z-a>2){const at=f=>{let q=0;for(let i=a;i<z;i++){q+=w[i];if(q>=tot*f)return i+1}return z};const p=at(1/3),q=Math.max(p+1,at(2/3));if(q<=z)SP.cuts=[p,q]}}else SP.cuts=[Math.floor(rowE8(r)/2)];spM.k=null}
  const row=()=>SP&&(BOARD[SP.d]||[]).find(x=>strip(x)&&String(x.sc)===SP.sc&&(x.pt||0)===SP.pt);
  // eighths for each part: by its script lines, at least 1/8 each, adding up to what is being split
  function share(E,w){const t=w.reduce((a,b)=>a+b,0)||1,raw=w.map(x=>E*x/t),o=raw.map(x=>Math.max(1,Math.round(x)));for(let g=0;g<40;g++){const df=E-o.reduce((a,b)=>a+b,0);if(!df)break;const i=raw.map((x,k)=>[df>0?x-o[k]:o[k]>1?o[k]-x:-1e9,k]).sort((p,q)=>q[0]-p[0])[0][1];o[i]+=df>0?1:-1}return o}
  const TW=/^(.*?)( pt (\d+))$/i,stem=sh=>String(sh??'').replace(TW,'$1');
  const sentD=d=>{try{const r=GroveBoard.handle().get('cs~'+d),c=r&&r.d||{};return !!(Object.keys(c.sent||{}).length||(c.hist||[]).length)}catch(x){return false}};
  // once a call sheet with the scene has gone out, or any of it is shot, or Script Desk numbered it, nothing already named changes
  function fixedNo(sc){if(S[sc].pt)return true;const B=dayBoard();for(const X of [B,BOARD])for(const d in X)if(X[d].some(r=>strip(r)&&String(r.sc)===sc)&&(shot(d)||sentD(d)))return true;return false}
  const lbOf=r=>r.lb||r.pt||1;
  // the parts as they would be: rows for the Board, shots for each, names
  function parts(){const r=row();if(!r)return null;const sc=SP.sc,E=rowE8(r),n=SP.cuts.length+1,old=partsOf(sc),keepN=fixedNo(sc);let e8,rg;
    if(SP.text){const w=GroveLined.weights(sc),c=[SP.a,...SP.cuts,SP.z+1];rg=c.slice(0,-1).map((a,i)=>[a,c[i+1]-1]);e8=share(E,rg.map(([a,z])=>w.slice(a,z+1).reduce((p,q)=>p+q,0)))}else{const c=[0,...SP.cuts,E];rg=[];e8=c.slice(0,-1).map((a,i)=>c[i+1]-a)}
    if(E<n)return {err:'Too Short to Split Again'};
    const sib=scSibs(sc),me=r.pt?lbOf(r):S[sc].pt||1,used=[...sib.flatMap(k=>[+S[k].pts||0,+S[k].pt||0]),...sib.flatMap(k=>partsOf(k)).map(lbOf)],mx=Math.max(1,...used),num=Array.from({length:n},(_,i)=>i===0?me:keepN?mx+i:me+i),ren={};if(!keepN)for(const p of old)if(lbOf(p)>me)ren[lbOf(p)]=lbOf(p)+n-1;
    const all=seqShots().filter(x=>String(x.sc)===sc&&(!r.pt||(r.ids||[]).includes(x.id))),sh=all.map(x=>{const ln=[...GroveLined.covers(x)],on=rg.map(([a,z],i)=>ln.some(l=>l>=a&&l<=z)?i:-1).filter(i=>i>=0),to=SP.sh[x.id]||(on.length?on:[0]);return {x,to:to.filter(i=>i<n).length?to.filter(i=>i<n):[0],cross:on.length>1}});
    const nm=(x,i)=>SP.nm[x.id+'.'+i]??`${stem(x.sh)} pt ${num[i]}`;return {n,num,ren,e8,rg,sh,nm,r,name:i=>`${scBase(sc)} pt ${num[i]}`,rows:e8.map((q,i)=>Object.assign({t:'STRIP',sc:r.sc,pt:i+1,n,ids:sh.filter(s=>s.to[0]===i).map(s=>s.x.id),e8:q,jn:1,lb:num[i]},SP.text?{la:rg[i][0],lz:rg[i][1]}:{}))}}
  // the days each part can take: hers when she has picked one, else, in Light, the ones that put every part in its light
  function plan(){const PT=parts();if(!PT||PT.err)return PT;const key=dataSnap()+JSON.stringify([SP.sc,SP.cuts,SP.days,SP.sh,SP.w,today()]);if(spM.k===key)return spM.v;const X=cx(),was=test({},{},look),sc=SP.sc,r=PT.r,D=G.days().filter(d=>!shot(d)&&(d===SP.d||!BOARD[d].some(q=>strip(q)&&String(q.sc)===sc))),base={},mine=new Set([sc]);
    for(const d of D){const A=apart(d,BOARD[d]);if(d===SP.d)A.at=A.items.indexOf(r);A.items=A.items.filter(q=>q!==r);base[d]=A}
    const opt=(i,d)=>{const me=PT.rows[i],A=base[d],g=groups(sc,d),W=g.length?(SP.light&&SP.w!=null?g.filter(x=>x[0]===SP.w):g).flatMap(x=>x[1]):[],o=[];if(W.length)for(const l of Object.values(options(me,d,A,W,X)))o.push(...l);if(o.length)return o.sort((p,q)=>p.c-q.c).slice(0,4);
      const it=A.items.slice();it.splice(d===SP.d?A.at:it.length,0,me);const rows=join(A,it,X.auto),Q=run(rows,d,DAYS[d].call,X.len),m=Q.find(x=>x.r===me);return [{k:'',d,rows,call:DAYS[d].call,was:DAYS[d].call,hold:0,s:m.s,e:m.e,c:W.length?3000:d===SP.d?0:60,out:!!W.length}]};
    const pickD=PT.rows.map((_,i)=>SP.days[i]!=null&&D.includes(+SP.days[i])?[+SP.days[i]]:SP.light||i>0?D:[SP.d]),O=new Map(),get=(i,d)=>{const k=i+'.'+d;if(!O.has(k))O.set(k,opt(i,d));return O.get(k)},C=[];
    const go=(i,from,p)=>{if(C.length>4000)return;if(i===PT.n){C.push({p,c:p.reduce((a,q)=>a+q.c,0)+p.reduce((a,q,j)=>a+(j?0:q.d===SP.d?0:40),0)});return}for(const d of pickD[i])if(d>from||SP.days[i]!=null&&!p.some(q=>q.d===d))for(const o of get(i,d))go(i+1,d,[...p,o])};go(0,0,[]);
    let best=null;for(const c of C.sort((a,b)=>a.c-b.c).slice(0,8)){const B={},calls={};if(!c.p.some(q=>q.d===SP.d))B[SP.d]=join(base[SP.d]||apart(SP.d,BOARD[SP.d]),(base[SP.d]||apart(SP.d,BOARD[SP.d])).items.filter(q=>q!==r),X.auto);for(const q of c.p){B[q.d]=q.rows;calls[q.d]=q.call}const j=judge(B,calls,was,mine),k=j.n*1000-j.fix.length*150+c.c%1000+c.p.filter(q=>q.out).length*3000;if(!best||k<best.k)best=Object.assign({p:c.p,B,calls,k},j)}
    if(best){for(const [i,q] of best.p.entries())if(!q.out){const g=groups(sc,q.d).flatMap(x=>x[1]);if(!g.length)continue;const ov=Math.min(...g.flatMap(w=>[0,-1440].map(o=>q.s+o>=w[0]-1&&q.s+o<=w[1]+1?q.e+o-w[1]:1e9)));if(ov>1)best.why.unshift({t:ov<1e9?`${PT.name(i)} Runs ${dura(ov)} Past Its Light`:`${PT.name(i)} Is Outside Its Light`,bad:true})}for(const q of best.p)if(q.out)best.why.unshift({t:`${PT.name(best.p.indexOf(q))} Is Outside Its Light`,bad:true});best.wait=best.p.some((q,i)=>byHand(sc,q.d,PT.rows[i].ids))}
    spM={k:key,v:Object.assign({best,D},PT)};return spM.v}
  function splitHTML(){const Q=plan();if(!Q)return '';if(Q.err)return `<p>${Q.err}</p>`;const L=LN(SP.sc),b=Q.best,opts=i=>`<select data-spd="${i}" aria-label="Day for ${e(Q.name(i))}">${Q.D.map(d=>`<option value="${d}" ${b&&b.p[i].d===d?'selected':''}>Day ${d}${DAYS[d].iso?' · '+fmtShort(DAYS[d].iso):''}</option>`).join('')}</select>`;
    const lines=SP.text?`<div class="sk-spt" tabindex="0" role="group" aria-label="Script. Pick the line where the next part starts">${L.slice(SP.a,SP.z+1).map((l,k)=>{const i=k+SP.a,c=SP.cuts.indexOf(i),p=SP.cuts.filter(x=>x<=i).length;return `${c>=0?`<div class="cut"><b>${e(Q.name(c+1))}</b>${SP.cuts.length>1?`<button type="button" data-spx="${i}" aria-label="Take this split out">✕</button>`:''}</div>`:''}<button type="button" class="l ${l.k} p${p%2}" data-spl="${i}" ${i===SP.a?'disabled':''}>${e(l.t)}</button>`}).join('')}</div>`
      :`<div class="sk-spe">${Q.e8.map((q,i)=>`<label>${e(Q.name(i))}${i<Q.n-1?`<select data-spe="${i}">${Array.from({length:Q.e8.reduce((a,x)=>a+x,0)-Q.n+1},(_,k)=>k+1).map(k=>`<option value="${k}" ${k===q?'selected':''}>${pages(k)}</option>`).join('')}</select>`:`<b>${pages(q)}</b>`}</label>`).join('')}</div>`;
    const more=SP.cuts.length<2&&Q.e8.some(q=>q>1)&&Q.D.length>2;
    return `<div class="sk-sph"><span class="g">Split Scene</span>${SP.text?`<span class="gz-sw" role="group" aria-label="Parts">${[2,3].filter(k=>k===Q.n||k<Q.n||more).map(k=>`<button type="button" class="${Q.n===k?'on':''}" data-spn="${k}" aria-pressed="${Q.n===k}">${k===2?'Two':'Three'} Parts</button>`).join('')}</span>`:''}<button type="button" class="x" data-spc aria-label="Close Split Scene">✕</button></div>
      <div class="sk-spg">${lines}<div class="sk-spp">${Q.D.length<Q.n?`<p>Needs ${Q.n} days that haven’t been shot</p>`:!b?'<p>No Days Fit in This Order</p>':''}${Q.rows.map((r,i)=>{const p=b&&b.p[i],S_=Q.sh.filter(s=>s.to.includes(i));return `<div class="pt"><div class="h"><b class="g">${e(Q.name(i))}</b><span>${pages(r.e8)} ${r.e8>8?'pages':'page'}${p?` · ${dura(p.e-p.s)}`:''}</span></div>${b?opts(i):''}${p?`<div class="f"><b>${c24(p.s)} to ${c24(p.e)}</b>${mini(b.L,p.d,SP.sc,b.L[p.d].rows.filter(strip).find(x=>x.lb===r.lb&&String(x.sc)===SP.sc)?.pt)}${facts(Object.assign({L:b.L},p),p.d)}</div>`:''}${S_.length?`<div class="s">${S_.map(s=>`<span>${s.to[0]===i?e(shotNm(s.x)):`${e(scBase(SP.sc))}<input data-spm="${e(s.x.id)}.${i}" value="${e(Q.nm(s.x,i))}" aria-label="Name of the rest of shot ${e(shotNm(s.x))}">`}</span>`).join('')}</div>`:''}</div>`}).join('')}
      ${Q.sh.length?`<details class="sh" ${SP.so?'open':''}><summary>Shots <b>${Q.sh.length}</b></summary><table>${Q.sh.map(s=>`<tr><th>${e(shotNm(s.x))}</th><td>${Array.from({length:Q.n},(_,i)=>`<label><input type="checkbox" data-sps="${e(s.x.id)}.${i}" ${s.to.includes(i)?'checked':''}> pt ${Q.num[i]}</label>`).join('')}</td></tr>`).join('')}</table></details>`:''}
      ${b?tags(b):''}<div class="bt"><button type="button" class="btn ${b&&!b.why.length?'or':''}" data-spu ${b?'':'disabled'}>Use This</button></div></div></div>`}
  function cutLn(x,a,z,sc){const L=GroveLined.lines(sc),o=[];for(const l of x.ln||[]){const p=Math.max(l.a,a),q=Math.min(l.b,z);if(p>q)continue;o.push({a:p,ac:p===l.a?l.ac||0:0,b:q,bc:q===l.b&&l.bc!=null?l.bc:L[q].t.length})}return o.length?GroveLined.merge(o,L):[]}
  function use(){const Q=plan();if(!Q||!Q.best)return;const sc=SP.sc,b=Q.best,bad=Q.sh.flatMap(s=>s.to.slice(1).map(i=>Q.nm(s.x,i))),have=new Set(Object.values(SEQ.shots).filter(x=>scBase(x.sc)===scBase(sc)).map(x=>String(x.sh).toUpperCase()));
    try{GroveSeqSync.incoming(false)}catch(x){}
    // parts after this one move up a number, their shots with them, unless something with their names is already out
    const re=sh=>{const m=TW.exec(String(sh));return m&&Q.ren[+m[3]]?`${m[1]} pt ${Q.ren[+m[3]]}`:sh};for(const x of Object.values(SEQ.shots))if(String(x.sc)===sc&&re(x.sh)!==x.sh){have.delete(String(x.sh).toUpperCase())}for(const x of Object.values(SEQ.shots))if(String(x.sc)===sc)have.add(String(re(x.sh)).toUpperCase());
    for(const n of bad){const u=String(n).trim().toUpperCase();if(!u){toast('Give the new shot a name');return}if(have.has(u)){toast(`There is already a shot ${scBase(sc)}${n}`);return}have.add(u)}
    for(const x of Object.values(SEQ.shots))if(String(x.sc)===sc)x.sh=re(x.sh);const ids=Q.rows.map(r=>r.ids.slice());
    for(const s of Q.sh){if(s.to.length<2)continue;const x=s.x,src=JSON.parse(JSON.stringify(x));for(const i of s.to.slice(1)){const id=seqId(),y=JSON.parse(JSON.stringify(src));for(const k of ['sd','spk','spx','off','ov','tot'])delete y[k];y.id=id;y.sh=String(Q.nm(x,i)).trim();y.po=x.id;if(SP.text)y.ln=cutLn(src,...Q.rg[i],sc);SEQ.shots[id]=y;ids[i].push(id);
          // beside the shot it came from, until its part moves
          for(const d in SEQ.days){const R=SEQ.days[d].rows||[],k=R.findIndex(q=>q.id===x.id);if(k>=0){R.splice(k+1,0,{t:'SHOT',id,ov:{},tot:null,...(R[k].au?{au:1}:{})});break}}}
        if(SP.text&&(x.ln||[]).length)x.ln=cutLn(src,...Q.rg[s.to[0]],sc)}
    const mine=new Set();for(const d in b.B)BOARD[d]=b.B[d].map(r=>{const i=Q.rows.indexOf(r),o=Object.assign({},r,i>=0?{ids:ids[i]}:{});if(i>=0)mine.add(o);return o});for(const d in b.calls)DAYS[d].call=b.calls[d];
    for(const d in BOARD)for(const r of BOARD[d])if(strip(r)&&String(r.sc)===sc&&r.pt&&!mine.has(r))r.lb=Q.ren[lbOf(r)]||lbOf(r);
    renum(sc);const n=Q.n,d=b.p[0].d;SP=null;memo.k=null;G.open(d);render();inSight();toast(`Scene ${ptLab(sc)} Is in ${n} Parts. ⌘Z undoes it.`,3200)}
  // a part's place among the parts is the order they are on the Board; the number it shows (lb) stays its own
  function renum(sc){const L=[];for(const d of G.days())for(const r of BOARD[d])if(strip(r)&&String(r.sc)===String(sc))L.push(r);L.forEach((r,i)=>{r.pt=i+1;r.n=L.length})}
  // Join the Parts: one strip again, where the first part is; a shot made for the split goes back into the one it came from
  function joinable(sc){const L=partsOf(sc);return L.length>1&&L.every(r=>r.lb)&&!L.some(r=>{const d=Object.keys(BOARD).find(d=>BOARD[d].includes(r));return shot(d)})}
  function rejoin(sc){sc=String(sc);if(!joinable(sc))return;const L=partsOf(sc),a=L.reduce((p,q)=>lbOf(q)<lbOf(p)?q:p),home=Object.keys(BOARD).find(d=>BOARD[d].includes(a));for(const x of Object.values(SEQ.shots).filter(x=>String(x.sc)===sc&&x.po)){const y=SEQ.shots[x.po];if(!y)continue;if((x.ln||[]).length&&!(x.po===x.id))y.ln=GroveLined.merge((y.ln||[]).concat(x.ln),GroveLined.lines(sc));delete SEQ.shots[x.id];for(const d in SEQ.days)SEQ.days[d].rows=SEQ.days[d].rows.filter(r=>r.id!==x.id)}
    const moved=[];for(const d in SEQ.days){if(d===home)continue;SEQ.days[d].rows=SEQ.days[d].rows.filter(r=>{if(r.t==='SHOT'&&SEQ.shots[r.id]&&String(SEQ.shots[r.id].sc)===sc){moved.push(r);return false}return true})}
    if(SEQ.days[home]||moved.length){const R=seqDayOf(+home).rows,at=R.map(r=>r.t==='SHOT'&&SEQ.shots[r.id]&&String(SEQ.shots[r.id].sc)===sc);const k=at.lastIndexOf(true);if(moved.length)k>=0?R.splice(k+1,0,...moved):seqByMeal(home,moved);const m=R.filter((r,i)=>r.t==='SHOT'&&SEQ.shots[r.id]&&String(SEQ.shots[r.id].sc)===sc);if(m.length){const f=R.indexOf(m[0]);SEQ.days[home].rows=[...R.slice(0,f),...m,...R.slice(f).filter(r=>!m.includes(r))]}}
    for(const d in BOARD)BOARD[d]=BOARD[d].flatMap(r=>strip(r)&&String(r.sc)===sc?(r===a?[{t:'STRIP',sc:r.sc}]:[]):[r]);if(SEQ.base)SEQ.base[sc]=home;for(const k in SEQ.inc||{})if(k.startsWith(sc+'#'))delete SEQ.inc[k];delete SEQ.lastSplit;SEQ.lastSplit='';SP=null;render();toast(`Scene ${sc} Is One Strip Again. ⌘Z undoes it.`,3200)}

  // ---------- presses
  const focus=q=>requestAnimationFrame(()=>{const x=document.querySelector(q);if(x)x.focus({preventScroll:true})}),again=q=>{const b=document.querySelector('.sk-spt'),t=b&&b.scrollTop;render();const c=document.querySelector('.sk-spt');if(c&&t!=null)c.scrollTop=t;if(q)focus(q)};
  document.addEventListener('click',ev=>{const h=s=>ev.target.closest&&ev.target.closest(s);if(!h('.sk-lx,.sk-spw,.sk-pp'))return;let t;
    if(t=h('[data-fxw]')){W0.w=t.dataset.fxw;if(SP&&SP.light)SP.w=W0.w;again(`[data-fxw="${t.dataset.fxw}"]`)}
    else if(t=h('[data-fxu]')){const [sc,d]=[G.light.at(),G.light.day()],q=plans(sc,d).find(x=>x.w===W0.w),p=q&&q.best[t.dataset.fxu];if(p&&can())keep(p,`Scene ${ptLab(sc)} Is Now in Its Light, Day ${p.d}`)}
    else if(h('[data-fxf]')){const [sc,d]=[G.light.at(),G.light.day()],q=plans(sc,d).find(x=>x.w===W0.w),p=q&&q.best['Insert Hold'];if(p&&p.fill&&can())keep(Object.assign({d:p.d},p.fill),`Scene ${p.fill.sc} Fills the Hold on Day ${p.d}`)}
    else if(t=h('[data-spo]')){const sc=t.dataset.spo||G.light.at(),d=t.dataset.d||G.light.day(),lt=!t.dataset.spo;if(SP&&SP.sc===String(sc)&&SP.light===lt)SP=null;else start(sc,d,lt);again(SP?'.sk-spt [data-spl]:not([disabled])':'[data-spo]')}
    else if(h('[data-spc]')){SP=null;again('[data-spo]')}else if(h('[data-spu]')){if(can())use()}else if(t=h('[data-spj]')){if(can())rejoin(t.dataset.spj)}
    else if(t=h('[data-spx]')){SP.cuts=SP.cuts.filter(x=>x!==+t.dataset.spx);SP.sh={};SP.days={};again()}
    else if(t=h('[data-spn]')){const k=+t.dataset.spn;if(k===2)SP.cuts=SP.cuts.slice(0,1);else if(SP.cuts.length<2){const c=[SP.a,...SP.cuts,SP.z+1],g=c.slice(1).map((x,i)=>x-c[i]),i=g.indexOf(Math.max(...g));if(g[i]>1)SP.cuts=[...SP.cuts,c[i]+Math.floor(g[i]/2)].sort((x,y)=>x-y)}SP.sh={};SP.days={};again(`[data-spn="${k}"]`)}
    else if(t=h('[data-spl]')){const i=+t.dataset.spl;if(SP.cuts.includes(i))return;let k=0;SP.cuts.forEach((c,j)=>{if(Math.abs(c-i)<Math.abs(SP.cuts[k]-i))k=j});SP.cuts[k]=i;SP.cuts.sort((x,y)=>x-y);SP.sh={};again(`[data-spl="${i}"]`)}});
  document.addEventListener('change',ev=>{const t=ev.target,D=t.dataset||{};if(!SP)return;if(D.spd!=null){SP.days[D.spd]=+t.value;again(`[data-spd="${D.spd}"]`)}else if(D.spe!=null){const Q=parts(),e8=Q.e8.slice();e8[D.spe]=+t.value;SP.cuts=[e8[0]];again(`[data-spe="${D.spe}"]`)}else if(D.spm!=null){SP.nm[D.spm]=t.value;again()}
    else if(D.sps!=null){const k=D.sps.lastIndexOf('.'),id=D.sps.slice(0,k),i=+D.sps.slice(k+1),Q=parts(),s=Q.sh.find(x=>x.x.id===id);let to=s.to.filter(x=>x!==i);if(t.checked)to.push(i);if(!to.length)to=[i];SP.sh[id]=to.sort((x,y)=>x-y);again(`[data-sps="${D.sps}"]`)}});
  document.addEventListener('toggle',ev=>{if(SP&&ev.target.matches&&ev.target.matches('.sk-spp details.sh'))SP.so=ev.target.open},true);
  // ↑ ↓ through the script's lines, Return puts the split there
  document.addEventListener('keydown',ev=>{const b=document.activeElement;if(!SP||!b||!b.closest||!b.closest('.sk-spt,.sk-spw,.sk-pp .sk-sps'))return;if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();SP=null;again('[data-spo]');return}if(b.dataset.spl==null||!/^Arrow(Up|Down)$/.test(ev.key))return;const L=[...document.querySelectorAll('.sk-spt [data-spl]:not([disabled])')],n=L[L.indexOf(b)+(ev.key==='ArrowUp'?-1:1)];ev.preventDefault();ev.stopPropagation();if(n)n.focus()},true);

  // in a scene's panel on the Board: its parts, Split Scene and Join the Parts
  function panel(sc){sc=String(sc);const L=partsOf(sc),at=L.length?L.map(r=>[r,+Object.keys(BOARD).find(d=>BOARD[d].includes(r))]):[[null,dayOf(BOARD,sc)]].filter(x=>x[1]),ed=can();if(!at.length)return null;const on=SP&&SP.sc===sc&&!SP.light;
    const B=at.map(([r,d])=>{const q=r||BOARD[d].find(x=>strip(x)&&String(x.sc)===sc);return `<div class="r"><span><b>${r?e(ptLab(sc,r.pt)):'Day '+d}</b>${r?` Day ${d} · `:' · '}${pages(rowE8(q))} ${rowE8(q)>8?'pages':'page'}</span>${ed&&!shot(d)&&canSplit(sc,q)?`<button type="button" class="btn ${on&&SP.d===d?'on':''}" data-spo="${e(sc)}" data-d="${d}" aria-expanded="${!!(on&&SP.d===d)}">Split Scene</button>`:''}</div>`}).join('');
    if(!L.length&&!/data-spo/.test(B))return null;return el('div','sk-sps',B+(ed&&joinable(sc)?`<button type="button" class="btn" data-spj="${e(sc)}">Join the Parts</button>`:'')+(on?`<div class="sk-spw">${splitHTML()}</div>`:''))}
  window.GroveFix={renum,run,lens:lens,shot,cards,plans,panel,judge,test,look,apart,join,movesIn,say,mini,state:()=>SP,close:()=>{SP=null}};
})();
