export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const id=await ev(()=>GroveData.create({title:'Blank test'}));await ev(id=>GroveShell.open(id),id);await page.waitForFunction(()=>GroveShell.handle(),null,{timeout:30000});await w(2500);
  await ev(()=>GroveShell.tool('sb'));await w(2000);
  for(const p of ['Moodboard','Storyboard','Animatic','Key Frames','Print','Moodboard']){await ev(p=>go(p),p);await w(1000);ok('blank '+p,await ev(p=>page===p&&!!document.querySelector('#main h1'),p));await shot('50-blank-'+p.replace(' ','_'))}
  const fc=page.waitForEvent('filechooser');await page.locator('.sb-drop0').click();await (await fc).setFiles('/home/claude/harness/assets/img1.png');
  await page.waitForFunction(()=>GroveBoard.handle().all('sbm').length===1,null,{timeout:20000});ok('moodboard upload on a blank production',true);
  await ev(()=>GroveShell.hub());await w(1500);ok('Storyboard on the Hub',await ev(()=>/Storyboard/.test(document.querySelector('.sp-map').textContent)));await shot('51-hub');
  await ev(()=>GroveShell.stage('dev'));await w(1500);ok('Storyboard tile in Development',await ev(()=>[...document.querySelectorAll('.sp-t,.sp-r')].some(t=>/Storyboard/.test(t.textContent))));await shot('52-dev');
  await ev(()=>GroveShell.stage('pre'));await w(1500);ok('Storyboard tile in Pre-Production',await ev(()=>[...document.querySelectorAll('.sp-t,.sp-r')].some(t=>/Storyboard/.test(t.textContent))));await shot('53-pre');
  console.log('PAGE ERRORS:',errs.length?errs.slice(0,8).join('\n'):'none');
};
