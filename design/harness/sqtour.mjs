// every screen of the Producer Hat; measures what runs past the edge and what a panel hides
import {fixture} from './fx4.mjs';
import {edge} from './fit390.mjs';
export default async(page,ok,shot,errs)=>{if(!process.env.NOFX)await fixture(page);if(process.env.NOFX){await page.evaluate(()=>GroveShell.tool('budget'));await page.waitForTimeout(3500);await page.evaluate(()=>GroveShell.tool('hat','The Squeeze'));await page.waitForTimeout(4000)}await page.evaluate(()=>render());const w=ms=>page.waitForTimeout(ms);const ph=+process.env.W<700;
const js=(f,a)=>page.evaluate(f,a);const clk=async s=>{const r=await js(s=>{const x=document.querySelector(s);if(x)x.click();return !!x},s);if(!r)console.log('none',s);await w(500);return r};
const meas=async n=>{const r=await js(()=>{const W=document.documentElement.clientWidth;const bad=[];const m=document.getElementById('main');
  for(const x of m.querySelectorAll('*')){const c=getComputedStyle(x);if(c.position==='absolute'&&c.opacity==='0')continue;const b=x.getBoundingClientRect();if(!b.width||!b.height)continue;let clip=false;for(let p=x.parentElement;p&&p!==m;p=p.parentElement){const pc=getComputedStyle(p);if(/auto|scroll|hidden/.test(pc.overflowX)&&p.scrollWidth>p.clientWidth+1&&!p.matches('.gq-stg,.gq-sbd,.gq-wcol'))clip=true}
    if(!clip&&b.right>W+1)bad.push(x.className+'>'+Math.round(b.right));
    if(!x.children.length&&x.scrollWidth>x.clientWidth+2&&c.display!=='inline'&&c.overflowX!=='visible'&&!/INPUT|SELECT/.test(x.tagName)&&x.clientWidth>0)bad.push('cut '+x.className+' '+x.textContent.slice(0,20))}
  for(const x of m.querySelectorAll('.gq-wcol,.gq-sbd,.gq-stm'))if(x.scrollWidth>x.clientWidth+1)bad.push('side '+x.className+' '+x.scrollWidth+'/'+x.clientWidth);
  return bad.slice(0,6)});if(r.length)console.log('PAST',n,JSON.stringify(r));};
let last='';const S=async n=>{await shot(n);await meas(n);{const e=await edge(page);if(Object.keys(e.past).length||Object.keys(e.slide).length||Object.keys(e.small).length||e.wide)console.log('EDGE',n,JSON.stringify(e))}const c=await js(()=>{const C=GroveHat._p18().cont;return JSON.stringify(C&&[C.free,C.left,C.floor,C.tot])});if(c!==last)console.log('CONT',n,last=c)};
const T=async p=>{await js(p=>GroveShell.tool('hat',p),p);await w(900)};
await S('01-decide');
if(ph){await clk('.gq-mrs');await S('01b-reserves');await clk('.gq-mrs');await js(()=>document.getElementById('main').scrollTo(0,900));await w(300);await S('01c-down')}
await clk('.zdc');await S('02-open');for(const t of ['checks','money','ref']){if(await clk(`.gq-ptabs [data-k="${t}"]`))await S('03-'+t)}
await clk('.gq-ptabs [data-k="decide"]');await js(()=>{const b=document.querySelector('.gq-sbd');b.scrollTop=99999});await w(200);await S('02b-open-end');
if(ph)await clk('.zbk');
const own=await js(()=>{const A=[...document.querySelectorAll('.zdc')];const L=A.find(x=>x.querySelector('.zav-joint,.zav-their'))||A.find(x=>/^len/.test(x.dataset.id))||A[0];return L&&L.dataset.id});
if(own){await clk(`.zdc[data-id="${own}"]`);await S('04-joint');await clk('[data-a="psz"]');await S('05-snooze');await clk('[data-a="snzx"]');await clk('[data-a="fp"]');await S('06-full');await clk('[data-a="fpv"][data-v="shared"]');await S('07-shared');await clk('[data-a="fpv"][data-v="page"]');await clk('[data-a="fpback"]')}
if(ph)await clk('.zbk');
if(ph)await clk('.gq-mrs');
for(const r of ['cap','cont','slack','bk']){await clk(`.zrv[data-id="${r}"]`);await S('08-r-'+r);if(ph)await clk('.zback,.zbk')}
await clk('[data-a="add"]');await S('09-add');await clk('[data-a="addx"]');
await clk('.ztabs [data-k="s"]');await S('10-status');await clk('.zcell.risk,.zcell.block');await S('11-cell');await clk('[data-a="pclose"]');await clk('[data-a="gm"][data-k="ms"]');await S('12-ms');await clk('.zcell.open,.zcell.risk');await S('12b-ms-cell');await clk('[data-a="pclose"]');await clk('[data-a="gm"][data-k="days"]');
for(const t of ['risks','plans','rev','loose','gaps','due'])if(await clk('#zt-'+t))await S('13-'+t);
await clk('#zt-grid');await clk('.ztabs [data-k="d"]');
await T('Scenarios');await S('20-scenarios');await T('Decision Log');await S('21-log');if(await clk('[data-a="openl"],.zle [data-a],.zlist [data-a="open"]'))await S('21b-log-open');
await T('The Squeeze Report');await w(1200);await S('22-report');await T('Decision Brief');await w(1000);await S('23-dbrief');
await T('The Squeeze');if(await clk('.sqz [data-a="aw"],.sqz [data-a="awgo"],[data-a^="aw"]'))await S('24-aw');
}
