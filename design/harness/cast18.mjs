// Dec 18: cast typed by number, before and after Cast IDs are reordered. STEPS=./cast18.mjs node jb.mjs out
export default async function(page,ok,shot,errs){const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a),K=k=>page.keyboard.press(k),T=t=>page.keyboard.type(t);
 await ev(()=>GroveShell.tool('seq','Shot List'));await w(900);await ev(()=>{S['6'].cast=[1,2,3];render();GroveShots.wake()});await w(300);
 const nums=()=>ev(()=>castNos(SEQ.shots.smp6A.cast).join()),go=async()=>{await ev(()=>GroveShots.at('smp6A','act'));await K('Tab')};
 const type=async(t,want,n)=>{await go();await T(t);await K('Tab');await w(80);const g=await nums();ok(`${n}: "${t}" -> ${g}`,g===want)};
 const all=async n=>{await type('2','2',n);await type('1 2 3','1,2,3',n);await type('3','3',n);await type('1, 2, 3','1,2,3',n);await type('1 3','1,3',n);await type('1','1',n);await type('2 3','2,3',n)};
 await all('as made');
 await ev(()=>{castMove('3',1);render();GroveShots.wake()});await w(500);console.log('reordered',await ev(()=>JSON.stringify(castKs().map(k=>[k,castNo(k)]))));await all('reordered');
 await ev(()=>{S['6'].cast=[1,2];render();GroveShots.wake()});await w(300);const in6=await ev(()=>castNos(S['6'].cast).join());const out=await ev(()=>String(castNo('3')));await go();await T(in6.split(',')[0]);await K('Tab');await w(80);await go();await T('1 2 3');await K('Tab');await w(80);console.log('in scene',in6,'not in scene',out,'typed 1 2 3 ->',await nums(),'| says:',await ev(()=>document.getElementById('toast').textContent));ok('the ones in the scene are kept',await nums()===in6);
 ok('and says who was left out',await ev(()=>/isn’t in Sc 6/.test(document.getElementById('toast').textContent)));
 ok('no errors',!errs.length)}
