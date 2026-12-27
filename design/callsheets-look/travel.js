// the day as the call sheet has it now, handed to the Travel plan: its calls, its times, who is on it
let S={d:0,P:{},cc:{},calls:{},notes:{},map:{},lunchLeg:{},bw:false};const view=()=>false,cl0=o=>JSON.parse(JSON.stringify(o));
const idOf=n=>Object.keys(PP).find(k=>PP[k].n===n);
const base=d=>+d===1?PLAN1:null;
const meets=(d,n)=>{const P=base(d),id=idOf(n);return !!(P&&id&&(P.own.in.some(g=>g.to==='meet'&&g.ppl.some(p=>p[0]===id))||P.veh.some(v=>(v.in||[]).some(s=>s.k==='meet')&&v.in.some(s=>(s.who||[]).includes(id)))))};
const call1=(d,n)=>+d===1?CALL1[idOf(n)]:undefined;
function out(P,ph,id){for(const v of P.veh)if(v[ph]){v[ph].forEach(s=>{if(s.who)s.who=s.who.filter(x=>x!==id)});if(v.driver!==id)for(let i=v[ph].length-2;i>0;i--){const s=v[ph][i];if(['pick','drop'].includes(s.k)&&!s.who.length){const nx=v[ph][i+1];nx.leg=[s.leg[0]==null||nx.leg[0]==null?null:s.leg[0]+nx.leg[0],nx.leg[1]];v[ph].splice(i,1)}}}for(const g of (P.own[ph]||[]))g.ppl=g.ppl.filter(p=>p[0]!==id)}
function set(M,bw){const d=+M.d,D=DAYS0[d]=DAYS0[d]||{};const mv=M.rows.find(r=>r.k==='MOVE');Object.assign(D,{date:M.D.date,short:D.short||M.D.date.split(', ')[1],onset:M.onset,wrap:M.estWrap,rel:M.rel,locs:M.D.locs.map(l=>l.n),move:mv?mv.start:null,cast:M.cast.map(c=>({name:c.name,call:c.call,rel:c.rel}))});
 S.d=d;S.bw=!!bw;S.notes=ROUTE_NOTES;S.calls={};S.rels={};const who=M.crew.filter(c=>!c.off).map(c=>[c,c.title]).concat(M.cast.map(c=>[c,'Cast · '+c.ch,1]),M.dps.map(c=>[c,'Featured Extra · '+c.role,1]));
 const ids=who.map(([c,r,cast])=>{let id=idOf(c.name);if(!id)PP[id='x'+Object.keys(PP).length]={n:c.name,r,home:'',cast};S.calls[id]=c.call;return id});DAYPP[d]=ids;
 const P=S.P[d]=base(d)?cl0(PLAN1):sampleDay(d);S.cc[d]=M.cc;
 if(M.meet)P.meet={name:M.meet.name,addr:M.meet.addr,home:M.meet.home,near:''};
 P.sets=D.locs.map(name=>({name}));if(!mv){P.moveAt=null;P.sets=P.sets.slice(0,1);P.own.mv=[];for(const v of P.veh){delete v.mv;(v.home||[]).forEach(s=>{if(s.set)s.set=1})}}else P.moveAt=mv.start;
 const inP=new Set(P.veh.flatMap(v=>(v.in||[]).flatMap(s=>s.who||[])).concat(P.own.in.flatMap(g=>g.ppl.map(p=>p[0]))));
 for(const id of inP)if(!ids.includes(id)&&!P.veh.some(v=>v.driver===id))['in','mv','home'].forEach(k=>out(P,k,id));
 who.forEach(([c],i)=>{const id=ids[i];if(M.meet&&c.rep==='meet'&&!meets(d,c.name)){out(P,'in',id);let g=P.own.in.find(x=>x.to==='meet');if(!g)P.own.in.push(g={id:'gm',mode:'Subway',to:'meet',ppl:[],after:[null,'Subway']});g.ppl.push([id,null])}else if(c.rep==='set'&&meets(d,c.name))out(P,'in',id)});
 return P}
const pid=(M,rc)=>idOf(rc.name)||'';
return {meets,call1,ride:(M,rc)=>{set(M);return rideIn(pid(M,rc))},drives:(M,rc)=>{const id=pid(M,rc);return !!(base(M.d)||{veh:[]}).veh.some(v=>v.driver===id&&v.in.some(s=>s.k==='meet'))},
 page:(M,rc,bw)=>{set(M,bw);const id=pid(M,rc),c=rc.ck?M.cast.find(x=>x.ck===rc.ck):rc.dp!=null?M.dps[rc.dp]:M.crew.find(x=>x.id===rc.id);if(c.wrapE)S.rels[id]=c.wrapE;return personHTML(id,{role:rc.dp!=null?'Featured Extra · '+M.dps[rc.dp].role:rc.ck?'Cast · '+chsOf(c).map(tcase).join(' / '):'Crew · '+rc.role,call:c.call??M.cc})}};
