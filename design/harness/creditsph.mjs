// Credits on a phone (W=390 HH=844): tabs, section switcher, edits, flags, drag by touch handle, preview, Promised, Print.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);const M=()=>ev(()=>GroveCredits._model());
  await ev(()=>GroveShell.tool('credits'));await w(2000);
  ok('page tabs show',await page.locator('.cr-ptabs').isVisible());ok('section switcher shows',await page.locator('.cr-seg').isVisible());
  ok('no sideways scroll',await ev(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
  await shot('p1-crawl');
  for(let k=0;k<2;k++)for(const [s,l] of [['open','Opening'],['end','End cards'],['th','Thanks'],['crawl','Crawl']]){await page.locator(`.cr-seg button:text-is("${l}")`).click();await w(500);ok(`${l} #${k+1}`,await ev(s=>{const d=document.querySelector(`details.cr-g[data-sec="${s}"]`);return d&&d.classList.contains('cur')&&d.open&&getComputedStyle(d).display!=='none'},s))}
  await page.locator('.cr-seg button:text-is("End cards")').click();await w(500);await shot('p2-end');
  await page.locator('.cr-seg button:text-is("Crawl")').click();await w(500);
  for(const v of ['First AD','1st Assistant Director']){const i=page.locator('tr.cr-r input[aria-label="Role"]').nth(await ev(()=>[...document.querySelectorAll('tr.cr-r input[aria-label="Role"]')].findIndex(i=>/AD|Assistant Director/.test(i.value)&&/1st|First/.test(i.value))));await i.fill(v);await i.press('Tab');await w(700);ok('role on phone → '+v,(await M()).crawl.some(x=>x.r===v))}
  await page.locator('tr.cr-r:has(input[value="June"]) td.cr-e.bad').tap();await w(400);ok('tap edge shows why',await page.locator('.cr-why').count()===1);await page.locator('tr.cr-r:has(input[value="June"]) td.cr-e.bad').tap();await w(400);ok('tap again hides',await page.locator('.cr-why').count()===0);
  // drag by the handle (touch pointer)
  await page.locator('tr.cr-r:has(input[value="Walt"])').evaluate(e=>e.scrollIntoView({block:'center'}));await w(400);const a=await page.locator('tr.cr-r:has(input[value="Walt"]) .cr-h').boundingBox();const b=await page.locator('tr.cr-r:has(input[value="June"])').boundingBox();
  await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(a.x+a.width/2,a.y+a.height/2-8,{steps:3});await page.mouse.move(b.x+60,b.y+4,{steps:6});await page.mouse.up();await w(900);
  ok('drag on phone',JSON.stringify((await M()).crawl.slice(1,3).map(x=>x.r))==='["Walt","June"]');
  await page.locator('.cr-top button:text-is("Preview")').tap();await w(800);ok('preview on phone',await page.locator('#crPv').isVisible());await shot('p3-preview');await page.locator('#crPv button:text-is("Close")').tap();await w(400);
  for(let k=0;k<2;k++)for(const p of ['Promised','Sign-Off','Print','Credit List']){await page.locator(`.cr-ptabs button:text-is("${p}")`).tap();await w(700);ok(`tab ${p} #${k+1}`,await ev(p=>document.querySelector('.cr-top h1').textContent===p,p));ok(`${p} fits the width`,await ev(()=>document.documentElement.scrollWidth<=window.innerWidth+1))}
  await page.locator('.cr-ptabs button:text-is("Promised")').tap();await w(700);await shot('p4-promised');
  await page.locator('.cr-ptabs button:text-is("Print")').tap();await w(700);await shot('p5-print');
  ok('no page errors',!errs.length);
};
