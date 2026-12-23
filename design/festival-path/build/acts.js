  // ---------- what a click writes. An answer is the entry in Submissions, a prize is the award in Screenings, a choice is the target in Festivals
  const clearC=()=>{C=null};
  function commit(fn){before=null;I().mut(o=>{const p=I().plan(o);p.fp=p.fp||{};return fn(o,p)},true);clearC()}
  const tgt=(p,k)=>{const t0=cx().T[k];return t0?p.t.find(t=>t.id===t0.id):null};
  function addT(o,p,k,rd){const f=cx().FEST[k];let t=tgt(p,k);if(t){t.rd=rd;return t}t={id:I().nid(),fid:f.fid,sec:f.sec,rd,yo:0,dl:'',nt:'',fs:'',fe:'',fee:'',my:'',tag:''};p.t.push(t);setTimeout(()=>{try{L().target(f.fid,GroveShell.handle().id,true)}catch(x){}},0);return t}
  function subFor(o,p,t,f,inv){let s=I().subOf(o,p,t);if(!s){s={id:I().nid(),d:I().today(),tid:t.id,fid:t.fid,sec:t.sec||'',kind:inv?'Invitation':'Entry',cut:(I().cuts().slice(-1)[0]||{}).n||'',fee:'',plat:inv?'Invitation':'FilmFreeway',st:'Planned',by:'',wv:'',last:'',notes:''};o.subs.push(s)}return s}
  const STV={yes:'Offer',in:'Accepted',pass:'Declined',no:'Rejected',sent:'Submitted'};
  function answer(o,p,k,v){const {FEST,P,q}=cx(),t=tgt(p,k)||addT(o,p,k,'B'),f=FEST[k],old=I().subOf(o,p,t),was=old?old.st||'Planned':'Planned',s=subFor(o,p,t,f);
    if(was==='Planned'){s.ey=v==='sent'?f.ey:edition(f,q.film.lock);if(!I().T(s.fee))s.fee=(P.dlOf(q,k)||P.dls(q,k)[0]||[])[1]||''}
    s.st=STV[v];if(v==='in')I().onAccept(o,s);else I().unAccept(o,s);if(v!=='sent')o.last={k:t.fid,s:v};return s}
  function setPrize(o,p,k,v){const t=tgt(p,k),fid=t.fid,f=cx().FEST[k],s=I().subOf(o,p,t);const mine=a=>a.fid===fid&&a.pth;o.aw=o.aw.filter(a=>!mine(a));if(s)delete s.np;
    // an award she typed herself in Screenings is kept: the mark on it changes, not the award
    const typed=o.aw.filter(a=>a.fid===fid&&!/mention|nomination|selection/i.test(a.kind||''));
    if(v==='won'||v==='other'){if(typed.length)typed[0].q=v==='won';else o.aw.push({id:I().nid(),fid,d:f.nd?'':f.se,n:v==='won'?'Qualifying Prize':'Prize',kind:'Jury win',cash:'',laurel:false,q:v==='won',pth:1})}
    else{typed.forEach(a=>a.q=false);if(v==='lost'&&s&&!typed.length)s.np=1}
    if(v)o.last={k:fid,s:v==='won'?'won':'lost'}}
  function setSaa(o,v){let s=o.subs.filter(z=>z.fid===SAAID).slice(-1)[0];const A=cx().SAA;if(!s){s={id:I().nid(),d:I().today(),tid:'',fid:SAAID,sec:'',kind:'Entry',cut:(I().cuts().slice(-1)[0]||{}).n||'',fee:A.fee||'',plat:'Festival site',st:'Planned',by:'',wv:'',last:'',notes:'',ey:A.ey};o.subs.push(s)}
    o.aw=o.aw.filter(a=>!(a.fid===SAAID&&a.pth));s.st=v==='lost'?'Rejected':v==='won'?'Accepted':'Submitted';if(v==='won')o.aw.push({id:I().nid(),fid:SAAID,d:A.an||'',n:'Medal',kind:'Jury win',cash:'',laurel:false,q:true,pth:1})}
  // the same festival, on whichever screen it was marked: one move, one step for Undo
  function act(s){const {q,P,FEST:F}=cx(),i=s.indexOf('_'),a=i<0?s:s.slice(0,i),k=i<0?'':s.slice(i+1);
    if(s==='undo'){before=null;wi=rule=null;if(typeof undo==='function')undo();clearC();return s}
    if(a==='tab'){tab=k;return s}
    if(s==='disc'){wi=null;return 'wk'}if(s==='post'){GroveShell.tool('postsch','Timeline');return ''}
    if(ro())return '';
    if(s==='rule'){const x=P.main(q).find(z=>!q.res[z]&&!P.shut(q,z));rule=x?{k:x,t:'world',v:''}:null;return 'rk'}if(s==='rno'){rule=null;return 'rule'}
    const old=P.clone(q),done=(f,r)=>{commit(f);return r===undefined?s:r},changed=(f,r)=>{commit(f);before=old;return r===undefined?s:r};
    if(s==='keep'){const w=wi;wi=null;if(!w||!w.v)return 'wk';if(w.k==='in'||w.k==='no')return changed((o,p)=>{answer(o,p,w.v,w.k==='in'?'yes':'no')},'wk');if(w.k==='drop')return done((o,p)=>{const t=tgt(p,w.v);p.t=p.t.filter(z=>z!==t)},'wk');
      if(w.k==='rt')return done(o=>{const m=+w.v;if(!(m>0))return false;o.film=o.film||{};o.film.rt=Math.round(m*60)},'wk');return done((o,p)=>{p[w.k]=w.v},'wk')}
    if(s==='rok'){const r=rule;rule=null;if(r.t==='date')return changed((o,p)=>{const t=tgt(p,r.k);if(!t)return false;t.nt=r.v||F[r.k].ad;t.rc=1},'rule');const ok=L().changeRule(F[r.k].fid,r.t);clearC();if(ok)before=old;return 'rule'}
    if(a==='yes'||a==='no'){if(q.res[k]===a)return done((o,p)=>{const x=I().subOf(o,p,tgt(p,k));x.st='Submitted';delete x.ask;delete o.last});return changed((o,p)=>{delete answer(o,p,k,a).ask})}
    if(a==='clr')return done((o,p)=>{const x=I().subOf(o,p,tgt(p,k));if(!x)return false;setPrize(o,p,k,'');I().unAccept(o,x);x.st='Submitted';delete x.ask;delete o.last},'yes_'+k);
    if(a.startsWith('pl-')){const id=a.slice(3),D=P.decide(q,k);
      if(id==='exit'||id==='trade')return done((o,p)=>{const x=I().subOf(o,p,tgt(p,k));x.ask={f:D.ask,[id]:'asked'}},(id==='exit'?'ex1_':'tr1_')+k);
      return changed((o,p)=>{if(id==='oscar'){const G=I().goalsOf(p);p.extra=G.x;p.goals=['o',...G.g.filter(g=>g!=='o')];p.fp.q1='oscar'}answer(o,p,k,['bet','keep','other','gone'].includes(id)?'pass':'in')})}
    if(/^(ex|tr)[01]$/.test(a))return done((o,p)=>{const x=I().subOf(o,p,tgt(p,k)),n=a[0]==='e'?'exit':'trade';x.ask=Object.assign({},x.ask,{[n]:a[2]==='1'?'yes':'no'});if(n==='exit'&&a[2]==='1'&&F[x.ask.f])x.wait=F[x.ask.f].fid});
    if(a.startsWith('al-')){const id=a.slice(3);if(id==='cut'){wi={k:'rt',v:''};return 'wv'}if(id==='laurel')return 'inv';const T2=id==='swap'?P.other(q,P.move(q)).find(x=>x.id==='swap'):null;
      return done((o,p)=>{if(id==='fit'||id==='skip'){p.fp.save=k;if(id==='skip')p.fp.q2='c'}
        if(id==='swap'){if(!T2)return false;tgt(p,k).rd='C';T2.two.forEach(x=>addT(o,p,x,'B'))}
        if(id==='money'||id==='gap')addT(o,p,k,'B');if(id==='camp')p.fp.camp=1;
        if(id==='stop'){p.fp.nosub=1;[...q.dreams,...q.regs].filter(x=>!q.sent[x]&&!q.res[x]).forEach(x=>{const t=tgt(p,x);if(t)t.rd='C'})}})}
    if(a==='sent'){done((o,p)=>{answer(o,p,k,'sent')});const n=cx().P.move(cx().q);return n.type==='submit'?(n.k==='saa'?'saa_sent':'sent_'+n.k):s}
    if(a==='won'||a==='lost'||a==='other')return changed((o,p)=>{setPrize(o,p,k,q.prize[k]===a?'':a)});
    if(a==='saa')return changed(o=>{setSaa(o,q.saa===k&&k!=='sent'?'sent':k)});
    if(a==='addr')return done((o,p)=>{addT(o,p,k,'B')});if(a==='up'&&F[k])return done((o,p)=>{addT(o,p,k,q.dreams.length<5?'A':'B')});
    if(a==='gen'||a==='stu')return done((o,p)=>{const t=tgt(p,k);t.sec=a==='gen'?F[k].gen:F[k].stuS});
    if(a==='rm')return done((o,p)=>{const t=tgt(p,k);p.t=p.t.filter(z=>z!==t)},'hold');
    if(/^pm\d$/.test(a))return done((o,p)=>{const v=P.canGet(k)[+a[2]],M=q.prem[k]||[];p.fp.prem=Object.assign({},p.fp.prem,{[k]:M.includes(v)?M.filter(x=>x!==v):[...M,v]})});
    if(/^q[123]$/.test(a))return done((o,p)=>{p.fp[a]=k});
    if(/^(up|dn)[dom]$/.test(a)){const g=a[2],x=q.goals.indexOf(g),y=x+(a[0]==='u'?-1:1);if(y<0||y>2)return '';return done((o,p)=>{const G=q.goals.slice();[G[x],G[y]]=[G[y],G[x]];p.extra=q.extra;p.goals=G})}
    if(a==='xg')return done((o,p)=>{p.goals=q.goals;p.extra=q.extra.filter(x=>x!==k)});
    return ''}
  function pickd(s,v){const {q,FEST:F}=cx(),i=s.indexOf('_'),a=i<0?s:s.slice(0,i),k=i<0?'':s.slice(i+1);
    if(s==='wk'){wi={k:v,v:''};return s}if(s==='wv'){wi={k:wi?wi.k:'in',v};return s}if(ro())return '';
    if(s==='rk'){rule.k=v;rule.v='';return s}if(s==='rt'){rule.t=v;return s}if(s==='rv'){rule.v=v;return s}
    const old=cx().P.clone(q),done=(f,r)=>{commit(f);return r===undefined?s:r};
    if(s==='hold')return done((o,p)=>{p.fp.hold=Math.max(0,Math.min(q.budget==null?1e6:q.budget,Math.round(+v||0)))});
    if(a==='pz'){done((o,p)=>{setPrize(o,p,k,v)});before=old;return s}
    if(a==='tg')return done((o,p)=>{tgt(p,k).tag=GAT[v]||''});
    if(!v)return '';
    if(s==='save')return done((o,p)=>{p.fp.save=v==='all'?'':v});
    if(s==='goal')return done((o,p)=>{p.goals=q.goals;p.extra=[...q.extra,v]});
    if(s==='q2d')return done((o,p)=>{p.fp.q2=v});if(a==='dl')return done((o,p)=>{tgt(p,k).dl=v});
    if(a==='add')return done((o,p)=>{addT(o,p,v,RD[k])});if(a==='mv')return done((o,p)=>{tgt(p,k).rd=RD[v]});
    if(s==='inv'){done((o,p)=>{const t=addT(o,p,v,'B'),f=F[v],x=subFor(o,p,t,f,1);x.kind='Invitation';x.ey=edition(f,'');x.st='Offer';delete x.ask;o.last={k:t.fid,s:'yes'}});before=old;return s}
    return ''}
  const safeDiff=(P,b,p)=>{try{return [...P.main(b),...(b.done||[])].every(k=>P.FEST[k])?P.diff(b,p):[]}catch(x){return []}};
  const here=()=>typeof GroveBoard!=='undefined'&&GroveBoard.tool&&GroveBoard.tool()==='fest'&&typeof page!=='undefined'&&page==='Plan';
  function redraw(f){render();if(f){const el=[...document.querySelectorAll('.fp [data-s]')].find(x=>x.dataset.s===f);if(el)el.focus({preventScroll:true})}}
  document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('.fp button[data-s]');if(!b||b.disabled||!here())return;const f=act(b.dataset.s);if(f)redraw(f)});
  document.addEventListener('change',ev=>{const x=ev.target;if(!x.dataset||!x.dataset.s||!x.closest('.fp')||!here())return;const f=pickd(x.dataset.s,x.value);if(f)redraw(f);else if(x.tagName==='SELECT')redraw()});
  document.addEventListener('toggle',ev=>{const d=ev.target;if(d.dataset&&d.dataset.f&&d.closest('.fq-scr'))open[d.dataset.f]=d.open},true);

  // ---------- the print: one page, for the plan that's open
  function pageHTML(){const {q:p,P}=cx();if(!P.main(p).length)return '';const m=P.move(p),N=P.nextTwo(p),A=altsOf(p,m);
    return `${moveH(p,m)}${A.length?`<div class="fq-pa"><b>Other Plays</b>${A.map(a=>`<p><strong>${e(a.h)}</strong><span>${e(a.play)}</span></p>`).join('')}</div>`:''}<h2 class="fq-h2">Where You Stand</h2>${standH(p)}${N.length?`<h2 class="fq-h2">${N.length>1?'The Next Two Answers':'The Last Answer'}</h2><div class="fq-two">${N.map(k=>lookH(p,k)).join('')}</div>`:''}`}
  function print(){clearC();const w0=wi;wi=null;let h='';try{h=pageHTML()}finally{wi=w0}if(!h)return '';const {q:p}=cx(),d={t:'Festival Path',r:`<b>${e(p.n)}</b>${p.save==='all'?'':`First Screening Saved for ${e(nm(p.save))}`}`,run:'Festival Path'};
    // measured before it goes out: a long name or a sixth line sets the whole page a little smaller, never onto a second one
    const box=document.createElement('div');box.style.cssText='position:absolute;left:-9999px;top:0;visibility:hidden';document.body.appendChild(box);let z=1;
    try{const b=GroveHouse.wrapPage(d,box,false,true,'fqp');const lim=b.c._lim-16;b.c.style.height='auto';b.c.insertAdjacentHTML('beforeend',`<div class="fqp-in">${h}</div>`);const g=b.c.lastElementChild;
      for(let i=0;i<14;i++){g.style.zoom=z;if(b.c.offsetHeight<=lim)break;z=Math.round((z-.02)*100)/100}}catch(x){}finally{box.remove()}
    return GroveHouse.wrap(d,`<div class="fqp-in" style="zoom:${z}">${h}</div>`,'fqp')}
