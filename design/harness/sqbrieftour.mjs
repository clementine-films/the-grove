// the Producer's Brief: every page, tab and fold, measured; pictures beside the mock
import {fixture} from './fx4.mjs';
import {edge} from './fit390.mjs';
export default async(page,ok,shot,errs)=>{const F=!!process.env.NOFX;if(!F)await fixture(page);const w=ms=>page.waitForTimeout(ms);const js=(f,a)=>page.evaluate(f,a);const ph=+process.env.W<700;
 if(F){await js(()=>GroveShell.tool('budget'));await w(3500)}
 await js(()=>GroveShell.tool('hat','Producer’s Brief'));await w(2500);await js(()=>render());await w(500);
 const meas=async n=>{const r=await js(()=>{const W=document.documentElement.clientWidth;const bad=[];const m=document.getElementById('main');
  for(const x of m.querySelectorAll('*')){const c=getComputedStyle(x);if(x.closest('svg'))continue;const b=x.getBoundingClientRect();if(!b.width||!b.height)continue;let clip=false;for(let p=x.parentElement;p&&p!==m;p=p.parentElement){const pc=getComputedStyle(p);if(/auto|scroll|hidden/.test(pc.overflowX)&&p.scrollWidth>p.clientWidth+1&&!p.matches('.gq-stg,.gq-sbd,.gq-bfl'))clip=true}
   if(!clip&&b.right>W+1)bad.push('off '+x.className+'>'+Math.round(b.right));}
  for(const x of m.querySelectorAll('.gq-bfl,.gq-sbd,.gq-er,.gq-srw'))if(x.scrollWidth>x.clientWidth+1)bad.push('side '+x.className+' '+x.scrollWidth+'/'+x.clientWidth);
  for(const x of m.querySelectorAll('.gq-er>span,.gq-srw>span:not(.gq-mlc),.gq-lks label>span,.gq-ptabs button,.gq-tag,.gq-am'))if(x.scrollWidth>x.clientWidth+1&&getComputedStyle(x).overflowX!=='visible')bad.push('cut '+x.className+' '+x.textContent.slice(0,24)+' '+x.scrollWidth+'/'+x.clientWidth);
  const p=m.querySelector('.gq-ptabs');if(p&&p.scrollWidth>p.clientWidth+1)bad.push('tabs '+p.scrollWidth+'/'+p.clientWidth);
  return [...new Set(bad)].slice(0,8)});if(r.length)console.log('PAST',n,JSON.stringify(r));if(ph){const e=await edge(page);if(Object.keys(e.past).length||Object.keys(e.slide).length||Object.keys(e.small).length||e.wide)console.log('EDGE',n,JSON.stringify(e))}};
 const S=async n=>{await shot(n);await meas(n)};
 await S('01-scenes');await js(()=>GroveHat.wf(5));await w(300);await js(()=>GroveHat.wf(4));await w(300);await js(()=>GroveHat.wf(3));await w(500);await S('02-open');
 const sc=await js(()=>(document.querySelector('.hb-srow.amb')||document.querySelector('.hb-srow')||{dataset:{}}).dataset.sc);if(sc){await js(s=>GroveHat.sc(s),sc);await w(600);await S('03-scene');await js(()=>{const b=document.querySelector('.hb-pbody');b.scrollTop=9e3});await w(300);await S('04-scene-down');await js(()=>GroveHat.stab('script'));await w(400);await S('05-script');await js(()=>{GroveHat.stab('decide');GroveHat.sc(null)});await w(400)}
 await js(()=>GroveHat.tab('el'));await w(1500);await S('06-elements');
 await js(()=>GroveHat.trayT());await w(500);await S('07-tray');if(await js(()=>document.querySelectorAll('.hb-erow').length<6)){await js(()=>GroveHat.trayAdd());await w(1500)}else {await js(()=>GroveHat.trayT());await w(300)}
 for(const g of ['Fixed','Flex','Gives first'])await js(g=>{const x=document.querySelector(`.hb-grp[data-g="${g}"]:not(.op) .hb-gh`);x&&x.click()},g);await w(500);await S('08-groups');
 const ids=await js(()=>GroveHat.rec().el.filter(x=>x.ck).slice(0,1).concat(GroveHat.rec().el.filter(x=>x.home==='LOCATIONS').slice(0,1),GroveHat.rec().el.filter(x=>!x.ck&&!x.lk&&x.tier).slice(0,1)).map(x=>x.id));let k=0;
 for(const id of ids){k++;await js(id=>{GroveHat.open(null);GroveHat.ptab('decide');GroveHat.goEl(id)},id);await w(900);await S(`1${k}-decide`);if(k===1){for(const f of ['srv','dep','ln','fl','ev'])await js(f=>GroveHat.fd(f),f);await w(500);for(let i=1;i<4;i++){await js(i=>{const b=document.querySelector('.hb-pbody');b.scrollTop=i*(b.clientHeight-60)},i);await w(300);await S(`1${k}-decide-${i}`)}for(const f of ['srv','dep','ln','fl','ev'])await js(f=>GroveHat.fd(f),f)}
  for(const t of ['serves','depts','money','ref']){await js(t=>{GroveHat.ptab(t);document.querySelector('.hb-pbody').scrollTop=0},t);await w(700);await S(`1${k}-${t}`)}}
 await js(()=>{GroveHat.ptab('decide');GroveHat.open(null)});await w(400);await js(()=>GroveHat.prT());await w(400);await S('30-print');await js(()=>GroveHat.prT());ok('no page errors',!errs.length,errs.join(' | ').slice(0,400))};
